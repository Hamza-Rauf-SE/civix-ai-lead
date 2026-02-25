/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Button, Paper, Typography, IconButton, capitalize } from "@mui/material";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import colors from "@/styles/Colors";
import CustomDropdown from "@/components/Fields/CustomDropdown";
import CustomSlider from "@/components/Fields/CustomSlider";
import CustomLabelTextField from "@/components/Fields/CustomLabelTextField";
import CustomRadioSwitch from "@/components/Fields/CustomRadioSwitch";
import { AI_PROVIDERS, GENERAL_PROMPT, REGISTER_AGENT_ROUTE, SECURITY_PROMPT, UPDATE_AGENT_ROUTE, VOICE_PROVIDERS } from "@/utils/constants";
import { yupResolver } from "@hookform/resolvers/yup";
import { AssistantRegisterSchema } from "@/utils/schemas";
import { AgentAI, REQUEST_TYPES } from "@/utils/types";
import Loader from "@/components/Loader";
import CustomSnackbar from "@/components/CustomSnackbar";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useDispatch } from "react-redux";
import { addAgent, updateAgent } from "@/redux/reducer/aiAgents";
import useCall from "@/hooks/useCall";
import CustomTextareaField from "@/components/Fields/CustomTextareaField";

interface FormData {
  name: string;
  modalProvider: string;
  modal: string;
  prompt: string;
  voiceProvider: string;
  voice: string;
  firstMessage: string;
  isRecording: boolean;
  temperature: number;
}

type Mode = "create" | "update";

type Props = {
  mode: Mode;
  assistant?: AgentAI | null;
  collapsible?: boolean;
};

export interface AssistantFormRef {
  submitForm: () => Promise<void>;
}

const AssistantForm = forwardRef<AssistantFormRef, Props>(({ mode, assistant = null, collapsible }: Props, ref) => {
  const dispatch = useDispatch();
  const isCollapsible = useMemo(() => (typeof collapsible === "boolean" ? collapsible : mode === "create"), [mode, collapsible]);
  const [openForm, setOpenForm] = useState(!isCollapsible);
  const { loading: creating, triggerPostRequest: createAssistant } = useCall<{
    success: boolean;
    data: AgentAI;
  }>(REGISTER_AGENT_ROUTE, REQUEST_TYPES.POST);
  const { loading: updating, triggerPostRequest: updateAssistant } = useCall<{
    success: boolean;
    data: AgentAI;
  }>(UPDATE_AGENT_ROUTE, REQUEST_TYPES.PUT);
  const loading = creating || updating;
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success"
  });

  const [voiceModels, setVoiceModels] = useState<string[]>([]);
  const [modalModels, setModalModels] = useState<string[]>([]);

  const defaults: FormData =
    mode === "update" && assistant
      ? {
          name: assistant.name ?? "",
          modalProvider: assistant.modalProvider ?? AI_PROVIDERS[0]?.provider ?? "",
          modal: assistant.modal ?? "",
          voiceProvider: assistant.voiceProvider ?? VOICE_PROVIDERS[0]?.provider ?? "",
          voice: assistant.voice ?? "",
          isRecording: Boolean(assistant.isRecording),
          temperature: Math.round((assistant.temperature ?? 0.5) * 100),
          firstMessage: assistant.firstMessage ?? "",
          prompt: assistant.prompt ?? ""
        }
      : {
          name: "",
          modalProvider: AI_PROVIDERS[0]?.provider || "",
          modal: "",
          voiceProvider: VOICE_PROVIDERS[0]?.provider || "",
          voice: "",
          isRecording: false,
          temperature: 50,
          firstMessage: "",
          prompt: GENERAL_PROMPT
        };

  const { control, reset, handleSubmit, setValue, getValues } = useForm<FormData>({
    resolver: yupResolver(AssistantRegisterSchema),
    defaultValues: defaults
  });
  const modalProvider = useWatch({ control, name: "modalProvider" });
  const voiceProvider = useWatch({ control, name: "voiceProvider" });

  const voiceProviderOptions = VOICE_PROVIDERS.map((vp) => ({
    label: capitalize(vp.provider),
    value: vp.provider
  }));
  const modalProviderOptions = AI_PROVIDERS.map((mp: any) => ({
    label: capitalize(mp.provider),
    value: mp.provider
  }));

  const fetchVoiceModels = (provider: string) => {
    const selectedProvider = VOICE_PROVIDERS.find((vp) => vp.provider === provider);
    if (selectedProvider) {
      setVoiceModels(selectedProvider.voices);
      const current = getValues("voice");
      const voices = selectedProvider.voices || [];
      if (!current || !voices.includes(current)) {
        setValue("voice", voices[0] || "", { shouldValidate: true });
      }
    } else {
      setVoiceModels([]);
    }
  };

  const fetchModalModels = (provider: string) => {
    const selectedProvider = AI_PROVIDERS.find((mp: any) => mp.provider === provider);
    if (selectedProvider) {
      setModalModels(selectedProvider.models);
      const current = getValues("modal");
      const models = selectedProvider.models || [];
      if (!current || !models.includes(current)) {
        setValue("modal", models[0] || "", { shouldValidate: true });
      }
    } else {
      setModalModels([]);
    }
  };

  const onSubmit = async (data: FormData) => {
    const payload = {
      name: data.name,
      modalProvider: data.modalProvider,
      modal: data.modal,
      prompt: SECURITY_PROMPT + data.prompt,
      voiceProvider: data.voiceProvider,
      voice: data.voice,
      firstMessage: data.firstMessage,
      isRecording: data.isRecording,
      temperature: data.temperature / 100
    };

    if (mode === "create") {
      const response = await createAssistant(payload);
      if (response?.status === 201) {
        const saved = response.data;
        setSnackbar({
          open: true,
          message: "Agent created successfully!",
          severity: "success"
        });
        dispatch(addAgent(saved));
        reset(defaults);
        if (isCollapsible) setOpenForm(false);
      } else {
        setSnackbar({
          open: true,
          message: "Agent creation failed. Please try again.",
          severity: "error"
        });
      }
      return;
    }

    if (!assistant) {
      setSnackbar({
        open: true,
        message: "No assistant selected to update.",
        severity: "error"
      });
      return;
    }

    const response = await updateAssistant(payload);
    if (response?.status === 200) {
      const saved = response.data;
      setSnackbar({
        open: true,
        message: "Agent updated successfully!",
        severity: "success"
      });
      dispatch(updateAgent(saved));
    } else {
      setSnackbar({
        open: true,
        message: "Agent update failed. Please try again.",
        severity: "error"
      });
    }
  };

  useImperativeHandle(ref, () => ({
    submitForm: async () => {
      await handleSubmit(onSubmit)();
    }
  }));

  const handleClickInside = (e: React.MouseEvent) => e.stopPropagation();

  useEffect(() => {
    reset(defaults);
  }, [assistant?.id, mode]);
  useEffect(() => {
    if (voiceProvider) fetchVoiceModels(voiceProvider);
  }, [voiceProvider]);
  useEffect(() => {
    if (modalProvider) fetchModalModels(modalProvider);
  }, [modalProvider]);

  return (
    <>
      <CustomSnackbar open={snackbar.open} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} message={snackbar.message} severity={snackbar.severity} />
      <Paper
        square={false}
        elevation={2}
        sx={{
          background: "transparent",
          color: colors.White,
          padding: mode === "create" ? "32px 24px 24px" : "0 24px",
          boxShadow: isCollapsible && openForm ? 3 : 0
        }}
      >
        {loading && <Loader />}
        {mode === "create" && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Typography fontWeight={600} fontSize={22}>
              Register New AI Assistant
            </Typography>
            {isCollapsible && (
              <IconButton onClick={() => setOpenForm(!openForm)} sx={{ border: "1px solid rgba(255,255,255,0.23)" }}>
                {openForm ? <ExpandLessIcon sx={{ color: colors.White }} /> : <ExpandMoreIcon sx={{ color: colors.White }} />}
              </IconButton>
            )}
          </Box>
        )}
        {(!isCollapsible || openForm) && (
          <form onSubmit={handleSubmit(onSubmit)} onClick={handleClickInside}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  flex: 1
                }}
              >
                <Typography variant="h6">Assistant Name</Typography>
                <CustomLabelTextField control={control} name="name" placeholder="Enter Assistant Name" />
              </Box>
              <Box sx={{ display: "flex", flex: 1, gap: 2, flexWrap: "wrap" }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    flex: 1,
                    minWidth: 280
                  }}
                >
                  <Typography variant="h6">Model Settings</Typography>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px"
                    }}
                  >
                    <CustomDropdown name="modalProvider" control={control} options={modalProviderOptions} label="Provider" />
                    <CustomDropdown
                      name="modal"
                      control={control}
                      options={modalModels.map((m) => ({
                        label: capitalize(m),
                        value: m
                      }))}
                      label="Model"
                    />
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    flex: 1,
                    minWidth: 280
                  }}
                >
                  <Typography variant="h6">Voice Settings</Typography>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px"
                    }}
                  >
                    <CustomDropdown name="voiceProvider" control={control} options={voiceProviderOptions} label="Provider" />
                    <CustomDropdown
                      name="voice"
                      control={control}
                      options={voiceModels.map((v) => ({
                        label: capitalize(v),
                        value: v
                      }))}
                      label="Voice"
                    />
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    flex: 1,
                    minWidth: 280
                  }}
                >
                  <Typography variant="h6">Advanced Settings</Typography>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px"
                    }}
                  >
                    <CustomRadioSwitch name="isRecording" control={control} label="Record Audio" />
                    <CustomSlider
                      control={control}
                      name="temperature"
                      label="Temperature"
                      minLabel="Low"
                      maxLabel="High"
                      sliderProps={{
                        min: 0,
                        max: 100,
                        step: 1,
                        defaultValue: defaults.temperature
                      }}
                    />
                  </Box>
                </Box>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  flex: 1
                }}
              >
                <Typography variant="h6">First Message</Typography>
                <CustomLabelTextField control={control} name="firstMessage" placeholder="Enter First Message" />
              </Box>
              <Box sx={{ display: "flex", flex: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    flex: 1
                  }}
                >
                  <Typography variant="h6">System prompt</Typography>
                  <CustomTextareaField control={control} name="prompt" placeholder="Enter your prompt" />
                </Box>
              </Box>
              {mode === "create" && (
                <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{
                      backgroundColor: colors.MajorelleBlue,
                      color: "white",
                      fontWeight: 600,
                      px: 4,
                      py: 1,
                      "&:hover": { backgroundColor: colors.MajorelleBlue },
                      "&.Mui-disabled": {
                        opacity: 0.6,
                        color: "white",
                        borderColor: "white",
                        backgroundColor: "rgba(255,255,255,0.10)",
                        cursor: "not-allowed"
                      }
                    }}
                  >
                    Register
                  </Button>
                </Box>
              )}
            </Box>
          </form>
        )}
      </Paper>
    </>
  );
});

AssistantForm.displayName = "AssistantForm";

export default AssistantForm;
