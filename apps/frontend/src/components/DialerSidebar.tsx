"use client";
import React, { ReactNode, useEffect, useMemo, useState } from "react";
import { Drawer, Tabs, Tab, Box, Button, IconButton, Typography } from "@mui/material";
import {
  Phone as PhoneIcon,
  Sms as SmsIcon,
  Voicemail as VoicemailIcon,
  ChevronRight as ChevronRightIcon,
  Warning as WarningIcon,
  Error as CircularWarningIcon
} from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import colors from "@/styles/Colors";
import CustomLabelTextField from "./Fields/CustomLabelTextField";
import CustomDropdown from "./Fields/CustomDropdown";
import CustomRadioSwitch from "./Fields/CustomRadioSwitch";
import { DialingSchema } from "@/utils/schemas";
import { CALLER_ID_OPTIONS } from "@/utils/constants";
import useTwilio from "@/hooks/useTwilio";
import IncomingCall from "./IncomingCall";
import { formatPhoneNumberForDialer, normalizePhoneNumber } from "@/utils/functions";
import { useAppSelector } from "@/redux/hooks";
import CallerUI from "./CallerUI";

const dialPadKeys = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["*", "0", "#"]
];

interface DialerSidebarProps {
  open: boolean;
  onClose: () => void;
  phoneNumber?: string;
}
type DropdownOption = { label: string | ReactNode; value: string };
const DialerSidebar: React.FC<DialerSidebarProps> = ({ open, onClose, phoneNumber }) => {
  const user = useAppSelector((state) => state.authReducer.user);
  const phoneNumbers = useAppSelector((state) => state.twilioSubaccountReducer.subaccount?.phoneNumbers);
  const userName = `${user?.firstName} ${user?.lastName}`;

  const callerIdOptions: DropdownOption[] = useMemo(() => {
    const allowed = phoneNumbers?.filter((n) => (n.status === "default" || n.status === "active") && n.phoneNumber) ?? [];
    allowed?.sort((a, b) => (a.status === "default" ? -1 : b.status === "default" ? 1 : 0));

    return allowed?.map((n) => ({
      label:
        n.status === "default" ? (
          <Box sx={{ display: "flex", justifyContent: "space-between", flex: 1 }}>
            <span>{formatPhoneNumberForDialer(n.phoneNumber)}</span>
            <b>Default</b>
          </Box>
        ) : (
          formatPhoneNumberForDialer(n.phoneNumber)
        ),
      value: n.phoneNumber
    }));
  }, [phoneNumbers]);

  const [tab, setTab] = useState(0);
  const [phone, setPhone] = useState(phoneNumber);

  const { control, setValue, watch } = useForm({
    resolver: yupResolver(DialingSchema),
    defaultValues: {
      phoneNumber: "",
      callerID: callerIdOptions?.[0]?.value || "Smart Caller ID",
      recordCall: false
    },
    mode: "onChange",
    reValidateMode: "onChange"
  });
  const watchedValues = watch();
  const { callerID } = watchedValues;
  const mockUser = {
    email: user?.email,
    friendlyName: userName
  };

  const { initialized, inCall, incomingCall, callStatus, isMuted, formattedDuration, number, makeCall, endCall, acceptCall, rejectCall, toggleMute } =
    useTwilio(mockUser);

  const isActiveCall = inCall || callStatus === "connected" || callStatus === "accepted";

  const handleCall = async () => {
    if (!phone) return;
    const normalized = normalizePhoneNumber(phone);
    makeCall(normalized, callerID);
  };

  const handleDialPad = (char: string) => {
    const updated = phone + char;
    setPhone(updated);
    setValue("phoneNumber", updated, { shouldValidate: true, shouldDirty: true });
  };

  useEffect(() => {
    if (phoneNumber) {
      const cleanNumber = phoneNumber.replace(/^\+/, "").replace(/\D/g, "");
      const formatted = formatPhoneNumberForDialer(cleanNumber);
      setPhone(formatted);
      setValue("phoneNumber", formatted, { shouldValidate: true, shouldDirty: true });
    }
  }, [phoneNumber, setValue]);

  return (
    <>
      <Drawer anchor="right" open={open || incomingCall || isActiveCall} onClose={onClose} variant="persistent" sx={{ "& .MuiDrawer-paper": { overflow: "visible" } }}>
        <Box
          sx={{
            width: 320,
            minHeight: "100vh",
            background: "linear-gradient(135deg, #1A1146, #1D1A36, #25185D)",
            display: "flex",
            flexDirection: "column"
          }}
        >
          <Tabs
            value={tab}
            onChange={(_, newTab) => setTab(newTab)}
            variant="fullWidth"
            sx={{
              py: 1,
              "& .MuiTab-root": { color: "#999", fontWeight: 600 },
              "& .Mui-selected": { color: "#fff" },
              "& .MuiTabs-indicator": { backgroundColor: "#fff" }
            }}
          >
            <Tab icon={<PhoneIcon />} label="Phone" />
            <Tab icon={<SmsIcon />} label="Text" />
            <Tab icon={<VoicemailIcon />} label="Voicemails" />
          </Tabs>

          {tab === 0 && (
            <Box
              sx={{
                flexGrow: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                px: 2,
                py: 2
              }}
            >
              {incomingCall ? (
                <IncomingCall phoneNumber={number} onAccept={acceptCall} onReject={rejectCall} />
              ) : isActiveCall ? (
                <CallerUI
                  isMuted={isMuted}
                  callerID={callerID}
                  callerNumber={number || phone || ""}
                  formattedDuration={formattedDuration}
                  onEndCall={endCall}
                  toggleMute={toggleMute}
                />
              ) : (
                <>
                  <CustomLabelTextField
                    control={control}
                    name="phoneNumber"
                    placeholder="Phone number"
                    showClearCharButton
                    onChangeEvent={(e) => {
                      const input = e.target.value;
                      const formatted = formatPhoneNumberForDialer(input);
                      setPhone(formatted);
                      setValue("phoneNumber", formatted, { shouldValidate: true, shouldDirty: true });
                    }}
                  />
                  <CustomDropdown control={control} name="callerID" label="Caller ID" options={callerIdOptions || CALLER_ID_OPTIONS} maxHeight="300px" />
                  <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CircularWarningIcon sx={{ color: colors.MajorelleBlue, fontSize: 20 }} />
                      <Typography>Call Recording</Typography>
                    </Box>
                    <CustomRadioSwitch control={control} name="recordCall" minWidth="fit-content" />
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, width: "100%" }}>
                    <WarningIcon sx={{ color: colors.MajorelleBlue, fontSize: 20 }} />
                    <Typography fontSize={11}>Call recording is turned off for all calls</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, width: "100%" }}>
                    <CircularWarningIcon sx={{ color: colors.MajorelleBlue, fontSize: 20 }} />
                    <Typography>Agent Coaching</Typography>
                  </Box>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {dialPadKeys.map((row, idx) => (
                      <Box key={idx} sx={{ display: "flex", gap: 1 }}>
                        {row.map((key) => (
                          <Button
                            key={key}
                            variant="contained"
                            onClick={() => handleDialPad(key)}
                            sx={{
                              minWidth: 0,
                              width: 90,
                              height: 48,
                              fontSize: 20,
                              fontWeight: 700,
                              backgroundColor: colors.MajorelleBlue,
                              color: colors.White,
                              "&:hover": { backgroundColor: colors.MajorelleBlue }
                            }}
                          >
                            {key}
                          </Button>
                        ))}
                      </Box>
                    ))}
                  </Box>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<PhoneIcon />}
                    disabled={!phone || !initialized}
                    onClick={handleCall}
                    sx={{
                      mt: 2,
                      backgroundColor: "#16a34a",
                      color: colors.White,
                      fontWeight: 600,
                      fontSize: 18,
                      "&:hover": {
                        backgroundColor: "#16a34a"
                      },
                      "&.Mui-disabled": {
                        backgroundColor: "rgba(255,255,255,0.5)",
                        color: colors.White,
                        cursor: "not-allowed"
                      }
                    }}
                  >
                    Call
                  </Button>
                </>
              )}
            </Box>
          )}

          {tab === 1 && (
            <Box sx={{ mt: 4, textAlign: "center", color: "#bbb" }}>
              <SmsIcon sx={{ fontSize: 48 }} />
              <Typography mt={1}>Text tab content coming soon...</Typography>
            </Box>
          )}

          {tab === 2 && (
            <Box sx={{ mt: 4, textAlign: "center", color: "#bbb" }}>
              <VoicemailIcon sx={{ fontSize: 48 }} />
              <Typography mt={1}>Voicemails tab content coming soon...</Typography>
            </Box>
          )}

          <IconButton
            onClick={onClose}
            sx={{
              position: "absolute",
              left: -60,
              top: "50%",
              transform: "translateY(-50%)",
              background: colors.MajorelleBlue,
              color: colors.White,
              boxShadow: 2,
              "&:hover": {
                backgroundColor: colors.MajorelleBlue,
                boxShadow: 3
              }
            }}
          >
            <ChevronRightIcon fontSize="large" />
          </IconButton>
        </Box>
      </Drawer>
    </>
  );
};

export default DialerSidebar;
