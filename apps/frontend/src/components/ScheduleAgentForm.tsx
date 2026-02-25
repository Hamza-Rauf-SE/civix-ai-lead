import colors from "@/styles/Colors";
import dayjs from "dayjs";
import CustomDropdown from "./Fields/CustomDropdown";
import CustomSnackbar from "./CustomSnackbar";
import { yupResolver } from "@hookform/resolvers/yup";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { ScheduleAgentSchema } from "@/utils/schemas";
import { LocalizationProvider } from "@mui/x-date-pickers-pro";
import { Box, Button, Typography } from "@mui/material";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import CustomCalendarField from "./Fields/CustomCalendarField";
import { PERIOD_OPTIONS, UPDATE_LEAD_ROUTE } from "@/utils/constants";
import { TIME_OPTIONS, transformToFields, transformToScheduleTime } from "@/utils/functions";
import useCall from "@/hooks/useCall";
import { REQUEST_TYPES } from "@/utils/types";
import Loader from "./Loader";

type FormValues = {
  time: string;
  period: "AM" | "PM";
  scheduleDate: string;
};

interface Props {
  leadId: string;
  scheduledTime: string;
  onClose: Dispatch<SetStateAction<boolean>>;
  refetch: () => void;
}

const ScheduleAgentForm = ({ leadId, scheduledTime, onClose, refetch }: Props) => {
  const { triggerPostRequest: triggerUpdateLead, loading: updating } = useCall(UPDATE_LEAD_ROUTE, REQUEST_TYPES.PUT);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({ open: false, message: "", severity: "success" });

  const methods = useForm<FormValues>({
    resolver: yupResolver(ScheduleAgentSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      time: TIME_OPTIONS[0].value,
      period: "AM",
      scheduleDate: dayjs().add(1, "day").format("YYYY-MM-DD")
    }
  });

  const { control, handleSubmit, formState } = methods;

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const { scheduleDate, time, period } = data;

    const scheduleTime = transformToScheduleTime(scheduleDate, time, period);

    const response = await triggerUpdateLead({
      id: leadId,
      scheduleTime
    });

    if (response.status === 200) {
      setSnackbar({
        open: true,
        severity: "success",
        message: `Scheduled for ${dayjs(scheduleTime).format("YYYY-MM-DD HH:mm")} successfully.`
      });

      setTimeout(() => {
        onClose(false);
      }, 600);
      refetch();
    } else {
      const serverMsg = (response?.data && (response.data.message || response.data.error)) || "Failed to save schedule.";
      setSnackbar({
        open: true,
        severity: "error",
        message: serverMsg
      });
    }
  };

  useEffect(() => {
    if (scheduledTime) {
      const { time, period, scheduleDate } = transformToFields(scheduledTime);
      methods.reset({
        time,
        period,
        scheduleDate
      });
    }
  }, [scheduledTime, methods]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <FormProvider {...methods}>
        {updating && <Loader />}
        <form onSubmit={handleSubmit(onSubmit)}>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexDirection: "column"
            }}
          >
            <Box sx={{ display: "flex", gap: 4, padding: "20px 10px", flexDirection: "column" }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Call Schedule
                </Typography>
                <CustomDropdown name="time" control={control} options={TIME_OPTIONS} label="Time" />
                <CustomDropdown name="period" control={control} options={PERIOD_OPTIONS} label="AM / PM" />

                <CustomCalendarField name="scheduleDate" control={control} label="Select Date" minDate={dayjs().add(1, "day")} />
              </Box>
              <Button
                variant="contained"
                sx={{
                  color: colors.White,
                  backgroundColor: colors.MajorelleBlue,
                  "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
                }}
                disabled={!formState.isValid}
                type="submit"
              >
                Save Settings
              </Button>
            </Box>
            <CustomSnackbar
              open={snackbar.open}
              onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
              message={snackbar.message}
              severity={snackbar.severity}
            />
          </Box>
        </form>
      </FormProvider>
    </LocalizationProvider>
  );
};

export default ScheduleAgentForm;
