import { TWILIO_VOIP_TOKEN_ROUTE } from "@/utils/constants";
import { formatDuration } from "@/utils/functions";
import { Activity, CallStatus, REQUEST_TYPES } from "@/utils/types";
import { Call, Device } from "@twilio/voice-sdk";
import { useEffect, useRef, useState } from "react";
import useCall from "./useCall";

export default function useTwilio({ email, friendlyName }: { email: string; friendlyName: string }) {
  const { triggerPostRequest } = useCall(TWILIO_VOIP_TOKEN_ROUTE, REQUEST_TYPES.GET);
  const [initialized, setInitialized] = useState(false);
  const device = useRef<Device | null>(null);
  const call = useRef<Call | null>(null);
  const agentActivities = useRef<Activity[] | null>(null);
  const checkEmail = useRef<string | null>(null);

  const [number, setNumber] = useState("");
  const [incomingCall, setIncomingCall] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [callDuration, setCallDuration] = useState(0);
  const [activityName, setActivityName] = useState<string>("Available");
  const [isMuted, setIsMuted] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = () => {
    setCallDuration(0);
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const setupCallEventHandlers = (callInstance: Call) => {
    callInstance.on("ringing", () => {
      setCallStatus("ringing");
      setInCall(false);
    });

    callInstance.on("accept", () => {
      setCallStatus("accepted");
      setInCall(true);
      setIncomingCall(false);
      startTimer();
    });

    callInstance.on("connect", () => {
      setCallStatus("connected");
      setInCall(true);
      setIncomingCall(false);
      startTimer();
    });

    callInstance.on("disconnect", () => {
      setCallStatus("disconnected");
      setInCall(false);
      setIncomingCall(false);
      setNumber("");
      stopTimer();
      setIsMuted(false);

      setTimeout(() => {
        setCallStatus("idle");
        setCallDuration(0);
      }, 2000);
    });

    callInstance.on("cancel", () => {
      setCallStatus("cancelled");
      setIncomingCall(false);
      setInCall(false);
      setNumber("");
      stopTimer();

      setTimeout(() => {
        setCallStatus("idle");
      }, 2000);
    });

    callInstance.on("reject", () => {
      setCallStatus("cancelled");
      setIncomingCall(false);
      setInCall(false);
      setNumber("");
      stopTimer();

      setTimeout(() => {
        setCallStatus("idle");
      }, 2000);
    });

    callInstance.on("error", () => {
      setCallStatus("failed");
      setInCall(false);
      setIncomingCall(false);
      stopTimer();

      setTimeout(() => {
        setCallStatus("idle");
      }, 3000);
    });
  };

  const initializeDeviceListeners = () => {
    if (!device.current) return;

    device.current.on("registered", () => {
      setCallStatus("idle");
    });

    device.current.on("error", () => {
      setCallStatus("failed");
    });

    device.current.on("incoming", (incomingCall: Call) => {
      setIncomingCall(true);
      setNumber(incomingCall.parameters.From);
      setCallStatus("ringing");

      call.current = incomingCall;
      setupCallEventHandlers(incomingCall);
    });
  };

  useEffect(() => {
    if (email && email !== checkEmail.current && !initialized) {
      checkEmail.current = email;

      const initializeCalls = async () => {
        try {
          const newDevice = await initializeDevice();
          device.current = newDevice;
          initializeDeviceListeners();
          setInitialized(true);
        } catch (error) {
          console.error("Initialization failed:", error);
        }
      };

      initializeCalls();
    }
  }, [initialized, email, friendlyName]);

  const makeCall = async (number: string, callerId?: string) => {
    if (!device.current) return;
    setCallStatus("connecting");
    setCallDuration(0);

    const params: Record<string, string> = { To: number };
    if (callerId) params.CallerId = callerId;

    try {
      const newCall = await device.current.connect({ params });
      call.current = newCall;
      setupCallEventHandlers(newCall);
    } catch (error) {
      console.error("Failed to make call:", error);
      setCallStatus("failed");
      setTimeout(() => setCallStatus("idle"), 3000);
    }
  };

  function rejectCall() {
    if (!call.current) return;
    call.current.reject();
  }

  function endCall() {
    if (!call.current) return;
    call.current.disconnect();
  }

  const acceptCall = async () => {
    if (call.current === null) return;
    call.current.accept();
  };

  const toggleMute = () => {
    if (!call.current) return;
    const newMuteState = !isMuted;
    call.current.mute(newMuteState);
    setIsMuted(newMuteState);
  };

  const disconnectEverything = () => {
    stopTimer();
    device.current?.disconnectAll();
    device.current?.unregister();
    device.current?.destroy();
  };

  async function initializeDevice() {
    try {
      const res = await triggerPostRequest();
      const token = res?.data?.token;
      if (!token) throw new Error("Missing token");

      const device = new Device(token, {
        logLevel: 1,
        codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU]
      });

      await device.register();
      return device;
    } catch (error) {
      console.error("❌ Device initialization failed:", error);
      throw error;
    }
  }

  return {
    activityName,
    agentActivities: agentActivities.current,
    initialized,
    inCall,
    isMuted,
    incomingCall,
    callStatus,
    callDuration,
    formattedDuration: formatDuration(callDuration),
    number,
    makeCall,
    setActivityName,
    setNumber,
    acceptCall,
    endCall,
    rejectCall,
    disconnectEverything,
    toggleMute
  };
}
