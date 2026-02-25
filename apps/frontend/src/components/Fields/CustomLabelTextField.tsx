/* eslint-disable @typescript-eslint/no-explicit-any */
import colors from "@/styles/Colors";
import { useEffect, useRef } from "react";
import { Controller } from "react-hook-form";
import PortalErrorMsg from "../PortalErrorMsg";
import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, InputAdornment, TextField, Typography } from "@mui/material";

interface CustomLabelTextFieldProps {
  label?: string;
  control: any;
  name: string;
  placeholder: string;
  isPersonal?: boolean;
  type?: string;
  maxLength?: number;
  notRequired?: boolean;
  onChangeEvent?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showClearCharButton?: boolean;
}

const CustomLabelTextField = ({
  name,
  label,
  control,
  placeholder,
  type,
  maxLength,
  onChangeEvent,
  notRequired = false,
  showClearCharButton = false
}: CustomLabelTextFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const inputElement = inputRef.current;
    if (inputElement && type === "number") {
      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
      };
      inputElement.addEventListener("wheel", handleWheel);
      return () => {
        inputElement.removeEventListener("wheel", handleWheel);
      };
    }
  }, [type]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    // Apply maxLength constraint
    if (maxLength && inputValue.length > maxLength) {
      inputValue = inputValue.slice(0, maxLength);
      // Update the input element value directly
      e.target.value = inputValue;
    }

    // Create a new event object with the potentially modified value
    const modifiedEvent = {
      ...e,
      target: {
        ...e.target,
        value: inputValue
      }
    } as React.ChangeEvent<HTMLInputElement>;

    return modifiedEvent;
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Box
          gap="6px"
          width="100%"
          sx={{
            display: "flex",
            flexDirection: "column"
          }}
          id={name}
        >
          <Box minWidth="158px" gap="7px" sx={{ display: "flex", justifyContent: "space-between" }} alignItems="center">
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 500,
                lineHeight: "20px",
                textAlign: "left"
              }}
              color={colors.White}
            >
              {label}
            </Typography>
            {notRequired && (
              <Typography variant="labelSB" fontWeight="500" color={colors.Mischka}>
                {"*optional"}
              </Typography>
            )}
          </Box>

          <TextField
            placeholder={placeholder}
            value={value}
            type={type || "text"}
            inputRef={inputRef}
            onKeyDown={(e) => {
              if (type === "number" && ["e", "E", "+", "-", "."].includes(e.key)) {
                e.preventDefault();
              }
            }}
            onChange={(e: any) => {
              const modifiedEvent = handleInputChange(e);
              if (onChangeEvent) {
                onChangeEvent(modifiedEvent);
              } else {
                onChange(modifiedEvent.target.value);
              }
            }}
            sx={{
              "& input[type=number]": {
                MozAppearance: "textfield"
              },
              "& input[type=number]::-webkit-outer-spin-button": {
                WebkitAppearance: "none",
                margin: 0
              },
              "& input[type=number]::-webkit-inner-spin-button": {
                WebkitAppearance: "none",
                margin: 0
              }
            }}
            slotProps={{
              htmlInput: {
                maxLength: maxLength
              },
              input: {
                endAdornment:
                  showClearCharButton && value?.length > 0 ? (
                    <InputAdornment position="end">
                      <IconButton
                        sx={{ color: colors.White }}
                        onClick={() => {
                          const newVal = value.slice(0, -1);
                          if (onChangeEvent) {
                            onChangeEvent({ target: { value: newVal } } as any);
                          } else {
                            onChange(newVal);
                          }
                        }}
                        size="small"
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null
              }
            }}
          />
          <PortalErrorMsg error={error?.message} />
        </Box>
      )}
    />
  );
};

export default CustomLabelTextField;
