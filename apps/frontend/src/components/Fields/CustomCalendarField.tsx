/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { Controller, Control } from "react-hook-form";
import { DatePicker, DateRangePicker, DateRange } from "@mui/x-date-pickers-pro";
import dayjs, { Dayjs } from "dayjs";
import InputLabel from "@mui/material/InputLabel";
import Box from "@mui/material/Box";

type CustomCalendarFieldProps = {
  name: string;
  control: Control<any>;
  label?: string;
  placeholder?: string;
  disableFuture?: boolean;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  mode?: "single" | "range";
  fromLabel?: string;
  toLabel?: string;
};

const calendarPopoverSx = {
  background: "linear-gradient(135deg, #3f51b5 0%, #9c27b0 100%)",
  color: "#fff",
  "& .MuiPickersCalendarHeader-label": {
    color: "#fff"
  },
  "& .MuiPickersDay-root": {
    color: "#fff"
  },
  "& .MuiPickersDay-root.Mui-selected": {
    backgroundColor: "#ff4081",
    color: "#fff"
  },
  "& .MuiPickersYear-root, & .MuiPickersMonth-root": {
    color: "#fff"
  },
  "& .MuiPickersMonth-root.Mui-selected, & .MuiPickersYear-root.Mui-selected": {
    backgroundColor: "#ff4081",
    color: "#fff"
  }
};

const CustomCalendarField: React.FC<CustomCalendarFieldProps> = ({
  name,
  control,
  label = "",
  placeholder = "",
  disableFuture = false,
  minDate,
  maxDate,
  mode = "single",
  fromLabel = "From",
  toLabel = "To"
}) => {
  if (mode === "range") {
    return (
      <Box>
        {label && (
          <InputLabel
            sx={{
              color: "#fff",
              fontWeight: 500,
              fontSize: "16px",
              marginBottom: "4px",
              marginLeft: "4px"
            }}
          >
            {label}
          </InputLabel>
        )}
        <Controller
          name={name}
          control={control}
          render={({ field, fieldState }) => (
            <DateRangePicker
              localeText={{ start: fromLabel, end: toLabel }}
              value={
                field.value && Array.isArray(field.value) ? [field.value[0] ? dayjs(field.value[0]) : null, field.value[1] ? dayjs(field.value[1]) : null] : [null, null]
              }
              onChange={(dateArr: DateRange<Dayjs>) =>
                field.onChange([dateArr[0] ? dayjs(dateArr[0]).format("YYYY-MM-DD") : "", dateArr[1] ? dayjs(dateArr[1]).format("YYYY-MM-DD") : ""])
              }
              disableFuture={disableFuture}
              minDate={minDate}
              maxDate={maxDate}
              slotProps={{
                textField: {
                  error: !!fieldState.error,
                  helperText: fieldState.error?.message,
                  placeholder,
                  sx: {
                    width: "100%",
                    background: "transparent",
                    borderRadius: 1,
                    height: "32px",
                    minHeight: "32px",
                    maxHeight: "32px",
                    "& .MuiInputBase-root": {
                      height: "32px",
                      minHeight: "32px",
                      maxHeight: "32px",
                      padding: 0,
                      "& input": {
                        color: "#fff",
                        height: "32px",
                        minHeight: "32px",
                        maxHeight: "32px",
                        padding: "0 12px"
                      }
                    },
                    "& .MuiInputAdornment-root svg": {
                      color: "#fff"
                    }
                  }
                },
                popper: {
                  sx: {
                    "& .MuiPaper-root": calendarPopoverSx
                  }
                }
              }}
            />
          )}
        />
      </Box>
    );
  }

  return (
    <Box>
      {label && (
        <InputLabel
          sx={{
            color: "#fff",
            fontWeight: 500,
            fontSize: "16px",
            marginBottom: "4px",
            marginLeft: "4px"
          }}
        >
          {label}
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <DatePicker
            value={field.value ? dayjs(field.value) : null}
            onChange={(date: Dayjs | null) => field.onChange(date ? date.format("YYYY-MM-DD") : "")}
            disableFuture={disableFuture}
            minDate={minDate}
            maxDate={maxDate}
            slotProps={{
              textField: {
                error: !!fieldState.error,
                helperText: fieldState.error?.message,
                placeholder,
                sx: {
                  width: "100%",
                  background: "transparent",
                  borderRadius: "8px",
                  height: "35px !important",
                  minHeight: "35px",
                  maxHeight: "35px",
                  border: "1px solid #AEB0F1",
                  "& .MuiInputBase-root": {
                    height: "35px",
                    minHeight: "35px",
                    maxHeight: "35px",
                    padding: 0,
                    "& input": {
                      color: "#fff",
                      height: "35px",
                      minHeight: "35px",
                      maxHeight: "35px",
                      padding: "0 12px"
                    }
                  },
                  "& .MuiInputAdornment-root svg": {
                    color: "#fff"
                  },
                  "& .MuiPickersSectionList-root": {
                    padding: "6px 0px"
                  }
                }
              },
              popper: {
                sx: {
                  "& .MuiPaper-root": calendarPopoverSx
                }
              }
            }}
            openTo="day"
            views={["year", "month", "day"]}
          />
        )}
      />
    </Box>
  );
};

export default CustomCalendarField;
