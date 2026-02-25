/* eslint-disable @typescript-eslint/no-explicit-any */
import colors from "@/styles/Colors";
import { Controller } from "react-hook-form";
import { Box, TextField, Typography } from "@mui/material";
import PortalErrorMsg from "../PortalErrorMsg";

interface CustomTextareaFieldProps {
  label?: string;
  control: any;
  name: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  disabled?: boolean;
  notRequired?: boolean;
  maxLength?: number;
  showCharCount?: boolean;
  onChangeEvent?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlurEvent?: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const CustomTextareaField = ({
  name,
  label,
  control,
  placeholder = "Enter additional notes here...",
  minRows = 3,
  disabled = false,
  notRequired = false,
  maxLength,
  showCharCount = true,
  onChangeEvent,
  onBlurEvent
}: CustomTextareaFieldProps) => {
  const clampValue = (val: string) => (typeof maxLength === "number" && maxLength > 0 ? val.slice(0, maxLength) : val);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value = "" }, fieldState: { error } }) => {
        const displayValue = (value ?? "").toString();
        const length = displayValue.length;
        const remaining = typeof maxLength === "number" ? Math.max(maxLength - length, 0) : undefined;

        const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
          const next = clampValue(e.target.value);
          const modifiedEvent = {
            ...e,
            target: { ...e.target, value: next }
          } as React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

          if (onChangeEvent) onChangeEvent(modifiedEvent);
          else onChange(next);
        };

        return (
          <Box gap="6px" width="100%" sx={{ display: "flex", flexDirection: "column" }} id={name}>
            <Box minWidth="158px" gap="7px" sx={{ display: "flex", justifyContent: "space-between" }} alignItems="center">
              <Typography sx={{ fontSize: "14px", fontWeight: 500, lineHeight: "20px", textAlign: "left" }} color={colors.White}>
                {label}
              </Typography>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {showCharCount && typeof maxLength === "number" && (
                  <Typography variant="labelSB" fontWeight={500} color={colors.Mischka}>
                    {remaining} left
                  </Typography>
                )}
                {notRequired && (
                  <Typography variant="labelSB" fontWeight={500} color={colors.Mischka}>
                    *optional
                  </Typography>
                )}
              </Box>
            </Box>
            <Box sx={{ position: "relative", width: "100%" }}>
              <TextField
                disabled={disabled}
                multiline
                minRows={minRows}
                value={displayValue}
                onChange={handleChange}
                onBlur={(e) => {
                  if (onBlurEvent) onBlurEvent(e);
                  onBlur();
                }}
                fullWidth
                variant="outlined"
                size="small"
                placeholder={placeholder}
                inputProps={{
                  maxLength
                }}
                sx={{
                  height: "100%",
                  overflow: "auto",
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px"
                  },
                  "& textarea": {
                    height: "100px",
                    resize: "vertical",
                    overflow: "auto",
                    "&.Mui-disabled": { WebkitTextFillColor: "white" }
                  },
                  "& .MuiInputBase-root": {
                    fontSize: 14,
                    "&.Mui-disabled": {
                      "&:hover": { borderColor: "#AEB0F1", borderRadius: 1 }
                    }
                  }
                }}
              />
            </Box>
            <PortalErrorMsg error={error?.message} />
          </Box>
        );
      }}
    />
  );
};

export default CustomTextareaField;
