import Loader from "./Loader";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import React, { useState } from "react";
import { Box, Button } from "@mui/material";
import CustomSnackbar from "./CustomSnackbar";
import { CreateLeadsSchema } from "@/utils/schemas";
import CustomDropdown from "./Fields/CustomDropdown";
import CustomCheckbox from "./Fields/CustomCheckbox";
import { formatPhoneNumber, mapAgentsToDropdownOptions } from "@/utils/functions";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import { CreateLeadsType, REQUEST_TYPES } from "@/utils/types";
import CustomLabelTextField from "./Fields/CustomLabelTextField";
import { CREATE_LEAD_ROUTE, LEAD_VENDORS_OPTIONS, US_STATE_OPTIONS } from "@/utils/constants";
import CustomCalendarField from "./Fields/CustomCalendarField";
import { LocalizationProvider } from "@mui/x-date-pickers-pro";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import CustomFieldsManager from "./CustomFieldsManager";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { addLead } from "@/redux/reducer/leads";
import { useDispositionTags } from "@/hooks/useDispositionTags";
import { useEffect } from "react";

interface CreateLeadFormProps {
  setOpen: (open: boolean) => void;
  onLeadCreated: () => void;
}

const CreateLeadForm = ({ setOpen, onLeadCreated }: CreateLeadFormProps) => {
  const dispatch = useAppDispatch();
  const UPDATED_LEAD_VENDORS_OPTIONS = LEAD_VENDORS_OPTIONS.slice(1);
  const UPDATED_US_STATE_OPTIONS = US_STATE_OPTIONS.slice(1);

  const agents = useAppSelector((state) => state.aiAgentsReducer.agents);
  const dispositionTags = useAppSelector((state) => state.dispositionTagsReducer.dispositionTags);
  const { fetchDispositionTags } = useDispositionTags();
  const agentDropdownOptions = mapAgentsToDropdownOptions(agents || []);
  
  const dispositionTagsOptions = dispositionTags.map(tag => ({
    label: tag.name,
    value: tag.id
  }));

  const UPDATED_INCLUDED_TAGS_OPTIONS = [
    { label: "None", value: "" },
    ...dispositionTagsOptions
  ];

  const methods = useForm({
    resolver: yupResolver(CreateLeadsSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      leadVendor: UPDATED_LEAD_VENDORS_OPTIONS[0].value,
      phoneNumber: "",
      fullName: "",
      agentId: "",
      email: "",
      street: "",
      city: "",
      state: UPDATED_US_STATE_OPTIONS[0].value,
      zip: "",
      birthday: "",
      customFields: {},
      dispositionTags: "",
      sendTextImmediately: false,
      sendInitialEmail: false,
      excludeFromSmsDrips: false,
      excludeFromEmailDrips: false
    }
  });

  const { control, handleSubmit, reset, setValue, formState } = methods;

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success"
  });

  const { triggerPostRequest, loading } = useCall<{
    message: string;
    token: string;
  }>(CREATE_LEAD_ROUTE, REQUEST_TYPES.POST);

  useEffect(() => {
    if (dispositionTags.length === 0) {
      fetchDispositionTags();
    }
  }, [fetchDispositionTags, dispositionTags.length]);

  const onSubmit: SubmitHandler<CreateLeadsType> = async (data: CreateLeadsType) => {
    try {
      const response = await triggerPostRequest({
        vendor: data.leadVendor,
        phone: `+1 ${data.phoneNumber}`,
        agentId: data.assistant,
        fullName: data.fullName,
        email: data.email,
        street: data.street,
        city: data.city,
        state: data.state,
        zip: data.zip,
        country: "US",
        customFields: data.customFields,
        birthday: data.birthday,
        dispositionTags: data.dispositionTags ? [data.dispositionTags] : [],
        sendTextImmediately: data.sendTextImmediately,
        sendInitialTextTiming: "immediately",
        sendInitialEmail: data.sendInitialEmail,
        excludeFromSmsDrips: data.excludeFromSmsDrips,
        excludeFromEmailDrips: data.excludeFromEmailDrips
      });
      if (response) {
        // Add the new lead to Redux store
        const newLead = {
          id: response.data?.id || Date.now().toString(),
          fullName: data.fullName,
          email: data.email,
          phoneNumber: `+1 ${data.phoneNumber}`,
          street: data.street,
          city: data.city,
          state: data.state,
          zip: data.zip,
          vendor: data.leadVendor,
          agentId: data.assistant,
          dispositionTags: data.dispositionTags,
          customFields: data.customFields,
          birthday: data.birthday,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        dispatch(addLead(newLead));

        setSnackbar({
          open: true,
          message: "Lead created successfully!",
          severity: "success"
        });
        reset({
          leadVendor: UPDATED_LEAD_VENDORS_OPTIONS[0].value,
          phoneNumber: "",
          agentId: "",
          fullName: "",
          email: "",
          street: "",
          city: "",
          state: UPDATED_US_STATE_OPTIONS[0].value,
          zip: "",
          birthday: "",
          customFields: {},
          dispositionTags: UPDATED_INCLUDED_TAGS_OPTIONS[0].value,
          sendTextImmediately: false,
          sendInitialEmail: false,
          excludeFromSmsDrips: false,
          excludeFromEmailDrips: false
        });

        setOpen(false);
        onLeadCreated();
      } else {
        setSnackbar({
          open: true,
          message: "Lead creation failed. Please try again.",
          severity: "error"
        });
      }
    } catch (error) {
      console.error(error);
      setSnackbar({
        open: true,
        message: "Lead creation failed. Please try again.",
        severity: "error"
      });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {loading && <Loader />}
          <Box sx={{ display: "flex", gap: 2, padding: "20px 10px" }}>
            <Box sx={{ flex: "0 0 40%", display: "flex", flexDirection: "column", gap: 2 }}>
              <CustomDropdown name="leadVendor" control={control} options={UPDATED_LEAD_VENDORS_OPTIONS} label="Lead Vendor" />
              <CustomLabelTextField
                placeholder="(555) 555-5555"
                control={control}
                name="phoneNumber"
                label="Phone Number"
                onChangeEvent={(e) => {
                  const cleanedPhone = e.target.value.replace(/\D/g, "");
                  if (cleanedPhone.length <= 10) {
                    const formattedPhoneNumber = formatPhoneNumber(cleanedPhone);
                    setValue("phoneNumber", formattedPhoneNumber, { shouldValidate: true, shouldDirty: true });
                  }
                }}
              />
              <CustomLabelTextField
                placeholder="John Doe"
                control={control}
                name="fullName"
                label="Full Name"
                onChangeEvent={(e) => {
                  const cleanedName = e.target.value.replace(/\d/g, "");
                  setValue("fullName", cleanedName, { shouldValidate: true, shouldDirty: true });
                }}
              />
              <CustomLabelTextField placeholder="johndoe@example.com" control={control} name="email" label="Email" />
              <CustomLabelTextField placeholder="123 Main St" control={control} name="street" label="Street Address" />

              <Box sx={{ display: "flex", gap: 2 }}>
                <CustomLabelTextField placeholder="Los Angeles" control={control} name="city" label="City" />
                <CustomDropdown name="state" control={control} options={UPDATED_US_STATE_OPTIONS} label="State" />
              </Box>

              <Box sx={{ display: "flex", gap: 2 }}>
                <CustomLabelTextField
                  placeholder="12345"
                  control={control}
                  name="zip"
                  label="Zip Code"
                  onChangeEvent={(e) => {
                    const cleanedZip = e.target.value.replace(/\D/g, "");
                    if (cleanedZip.length <= 5) {
                      setValue("zip", cleanedZip, { shouldValidate: true, shouldDirty: true });
                    }
                  }}
                />
                <CustomCalendarField name="birthday" control={control} label="Birthday" placeholder="MM/DD/YYYY" disableFuture />
              </Box>
            </Box>

            <Box sx={{ flex: "0 0 60%", display: "flex", flexDirection: "column", gap: 2, justifyContent: "space-between" }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <CustomDropdown name="assistant" control={control} options={agentDropdownOptions} label="AI Assistant" emptyText="Create new to enable AI calling" />
                <CustomDropdown name="dispositionTags" control={control} options={UPDATED_INCLUDED_TAGS_OPTIONS} label="Disposition Tags" />
                <CustomFieldsManager />
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <CustomCheckbox
                  control={control}
                  name="sendTextImmediately"
                  label={
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                      Send an initial text message
                      <CustomDropdown
                        name="sendInitialTextTiming"
                        control={control}
                        options={[
                          { label: "Immediately", value: "immediately" },
                          { label: "After 5 minutes", value: "5min" },
                          { label: "After 1 hour", value: "1hr" }
                        ]}
                        showBorder={false}
                        compactMode
                      />
                      after this Lead is created.
                    </Box>
                  }
                />
                <CustomCheckbox control={control} name="sendInitialEmail" label="Send this lead my initial preset Email" />
                <CustomCheckbox control={control} name="excludeFromSmsDrips" label="Exclude lead from SMS Drips" />
                <CustomCheckbox control={control} name="excludeFromEmailDrips" label="Exclude lead from Email Drips" />
              </Box>
              <Button
                variant="outlined"
                sx={{
                  alignSelf: "flex-end",
                  "&.MuiButton-root": { fontSize: "16px", height: "30px", width: "fit-content" },
                  "&.Mui-disabled": {
                    opacity: 0.6,
                    color: colors.White,
                    borderColor: colors.White,
                    backgroundColor: "rgba(255,255,255,0.10)",
                    cursor: "not-allowed"
                  }
                }}
                disabled={!formState.isValid || loading}
                type="submit"
              >
                Create Lead
              </Button>
            </Box>
          </Box>
          <CustomSnackbar
            open={snackbar.open}
            onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
            message={snackbar.message}
            severity={snackbar.severity}
          />
        </form>
      </FormProvider>
    </LocalizationProvider>
  );
};
export default CreateLeadForm;
