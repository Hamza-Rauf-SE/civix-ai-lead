/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Controller } from "react-hook-form";
import { Box, Select, MenuItem, Typography, FormControl, FormHelperText } from "@mui/material";
import colors from "@/styles/Colors";
import { Option } from "@/utils/types";

interface CustomDropdownProps {
  label?: string;
  control: any;
  name: string;
  options: Option[];
  notRequired?: boolean;
  showBorder?: boolean;
  compactMode?: boolean;
  maxHeight?: string;
  emptyText?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  label,
  control,
  name,
  options,
  notRequired,
  showBorder = true,
  compactMode,
  maxHeight,
  emptyText = "No options available"
}) => {
  return (
    <Box sx={{ width: compactMode ? "160px" : "100%", borderBottom: compactMode ? "1px solid white" : "none" }}>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <Box width="100%" sx={{ display: "flex", flexDirection: "column", gap: "6px" }} id={name}>
            <Box gap="7px" sx={{ display: "flex", justifyContent: "space-between" }} alignItems="center">
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 500,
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
            <FormControl
              fullWidth
              variant="standard"
              error={!!error}
              sx={{
                borderRadius: "4px",
                backgroundColor: "transparent"
              }}
            >
              <Select
                value={value || ""}
                variant="outlined"
                onChange={onChange}
                displayEmpty
                renderValue={(selected) => {
                  if (options.length === 0) {
                    return (
                      <Typography
                        sx={{
                          color: colors.Mischka,
                          fontStyle: "italic",
                          opacity: 0.7
                        }}
                      >
                        No options available
                      </Typography>
                    );
                  }

                  if (!selected || selected === "") {
                    return (
                      <Typography
                        sx={{
                          color: colors.Mischka,
                          opacity: 0.7
                        }}
                      >
                        Select an option
                      </Typography>
                    );
                  }

                  const selectedOption = options.find((option) => option.value === selected);
                  return selectedOption?.label || selected;
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      background: colors.RichBlack,
                      color: colors.White,
                      borderRadius: "16px",
                      boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.4)",
                      maxHeight: maxHeight
                    }
                  }
                }}
                sx={{
                  padding: "0",
                  border: showBorder ? "1px solid #fff" : "none",
                  "&:hover": {
                    border: compactMode ? "none" : "1px solid #6634b9"
                  },
                  ".MuiSelect-icon": { color: colors.White },
                  "& .MuiSelect-select": {
                    color: colors.White
                  }
                }}
              >
                {options.length === 0 ? (
                  <MenuItem
                    disabled
                    value=""
                    sx={{
                      color: colors.Mischka,
                      fontStyle: "italic",
                      "&.Mui-disabled": {
                        opacity: 0.7
                      }
                    }}
                  >
                    {emptyText}
                  </MenuItem>
                ) : (
                  options.map((option) => (
                    <MenuItem
                      key={option.value}
                      value={option.value}
                      sx={{
                        color: colors.White,
                        "&:hover": {
                          background: colors.Black,
                          color: colors.White
                        },
                        "&.Mui-selected": {
                          backgroundColor: colors.Black,
                          color: colors.White
                        },
                        "&.Mui-selected:hover": {
                          background: colors.Black,
                          color: colors.White
                        }
                      }}
                    >
                      {option.label}
                    </MenuItem>
                  ))
                )}
              </Select>
              {error && <FormHelperText>{error.message}</FormHelperText>}
            </FormControl>
          </Box>
        )}
      />
    </Box>
  );
};

export default CustomDropdown;
