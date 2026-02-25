"use client";
import { Device, Call } from "@twilio/voice-sdk";
import { useEffect, useState } from "react";
import { TWILIO_SMS_ROUTE, TWILIO_VOIP_TOKEN_ROUTE } from "@/utils/constants";

export default function CallPage() {
    const [device, setDevice] = useState<Device | null>(null);
    const [to, setTo] = useState("");
    const [status, setStatus] = useState<"unregistered" | "ready" | "dialing" | "in-call" | "error">("unregistered");
    const [activeCall, setActiveCall] = useState<Call | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [smsTo, setSmsTo] = useState("");
    const [smsBody, setSmsBody] = useState("");
    const [smsStatus, setSmsStatus] = useState<"idle" | "sent" | "error" | null>(null);

    const sendSms = async () => {
        setSmsStatus(null);
        try {
            const res = await fetch(TWILIO_SMS_ROUTE, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ to: smsTo, body: smsBody }),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || "Failed to send SMS");
            }

            setSmsStatus("sent");
            setSmsBody("");
        } catch (err) {
            console.error(err);
            setSmsStatus("error");
        }
    };

    useEffect(() => {
        let mounted = true;

        const initializeDevice = async () => {
            try {
                // 1. Fetch the session cookies
                const cookieRes = await fetch("/api/get-cookie");
                if (!cookieRes.ok) {
                    throw new Error("Failed to fetch session cookies");
                }
                const { cookies: sessionCookies } = await cookieRes.json();
                const { accessToken } = sessionCookies;

                if (!accessToken) {
                    throw new Error("Access token not found in session");
                }

                // 2. Fetch the Twilio token using the access token
                const res = await fetch(TWILIO_VOIP_TOKEN_ROUTE, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });

                if (!res.ok) {
                    throw new Error("Failed to fetch token");
                }
                const { data } = await res.json();
                const token = data?.token;
                if (!token) throw new Error("No token in response");

                const d = new Device(token);

                // Attach event listeners
                d.on("registered", () => {
                    if (mounted) setStatus("ready");
                });

                d.on("unregistered", () => {
                    if (mounted) setStatus("unregistered");
                });

                d.on("error", (error: Error) => {
                    console.error("Twilio Device Error:", error);
                    if (mounted) {
                        setError(error.message || "An error occurred with the call");
                        setStatus("error");
                    }
                });

                d.on("connect", call => {
                    if (mounted) {
                        setActiveCall(call);
                        setStatus("in-call");

                        // Add call-specific event listeners
                        call.on("disconnect", () => {
                            if (mounted) {
                                setActiveCall(null);
                                setStatus("ready");
                            }
                        });

                        call.on("error", (error: Error) => {
                            console.error("Call Error:", error);
                            if (mounted) {
                                setError(error.message || "An error occurred during the call");
                                setStatus("error");
                            }
                        });
                    }
                });

                await d.register();
                if (mounted) setDevice(d);
            } catch (err) {
                console.error("Error initializing device:", err);
                if (mounted) {
                    setError("Failed to initialize the device");
                    setStatus("error");
                }
            }
        };

        initializeDevice();

        return () => {
            mounted = false;
            if (device) {
                device.destroy();
            }
        };
    }, []);

    const dial = async () => {
        if (!device || !to) return;

        try {
            setStatus("dialing");
            setError(null);

            const call = await device.connect({
                params: {
                    To: to,
                    CallerId: "+12515725067",
                },
            });
            setActiveCall(call);
        } catch (err) {
            console.error("Error making call:", err);
            setError("Failed to place the call");
            setStatus("ready");
        }
    };

    const hangup = async () => {
        try {
            if (activeCall) {
                await activeCall.disconnect();
            } else if (device) {
                await device.disconnectAll();
            }
            setActiveCall(null);
            setStatus("ready");
        } catch (err) {
            console.error("Error hanging up:", err);
            setError("Failed to hang up the call");
        }
    };

    return (
        <main className="p-6 space-y-3 max-w-sm">
            <div className="mt-8 space-y-2">
                <h2 className="font-semibold">Send SMS</h2>

                <input
                    className="border p-2 w-full"
                    placeholder="+923475626537"
                    value={smsTo}
                    onChange={e => setSmsTo(e.target.value)}
                />

                <textarea
                    className="border p-2 w-full h-24"
                    placeholder="Your message…"
                    value={smsBody}
                    onChange={e => setSmsBody(e.target.value)}
                />

                <button
                    className="bg-blue-600 text-white px-3 py-1 rounded disabled:bg-blue-300"
                    onClick={sendSms}
                    disabled={!smsTo || !smsBody}>
                    Send SMS
                </button>

                {smsStatus && <p>{smsStatus}</p>}
            </div>

            <div className="space-y-4">
                <h1 className="text-xl font-semibold">Make a Call</h1>

                <div className="space-y-2">
                    <input
                        className="border p-2 w-full"
                        placeholder="+15551234567"
                        value={to}
                        onChange={e => setTo(e.target.value)}
                        disabled={status === "dialing" || status === "in-call"}
                    />

                    <div className="flex gap-2">
                        <button
                            disabled={
                                !device ||
                                status === "unregistered" ||
                                status === "dialing" ||
                                status === "in-call" ||
                                !to
                            }
                            onClick={dial}
                            className="bg-blue-600 text-white px-3 py-1 rounded disabled:bg-blue-300">
                            {status === "dialing" ? "Dialing..." : "Call"}
                        </button>

                        <button
                            disabled={status !== "in-call" && status !== "dialing"}
                            onClick={hangup}
                            className="bg-red-600 text-white px-3 py-1 rounded disabled:bg-red-300">
                            Hang up
                        </button>
                    </div>
                </div>

                <div className="space-y-1">
                    <p className="text-sm">
                        Status: <span className="font-medium">{status}</span>
                    </p>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                </div>
            </div>
        </main>
    );
}
