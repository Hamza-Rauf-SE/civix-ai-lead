/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { Controller } from "react-hook-form";
import { Box, Select, MenuItem, Typography, FormControl, FormHelperText } from "@mui/material";
import Chip from "../Chip";
import colors from "@/styles/Colors";
import { Option } from "@/utils/types";

interface CustomMultiSelectDropdownProps {
  label?: string;
  control: any;
  name: string;
  options: Option[];
  notRequired?: boolean;
  placeholder?: string;
}

const CustomMultiSelectDropdown: React.FC<CustomMultiSelectDropdownProps> = ({ label, control, name, options, notRequired, placeholder = "Select options..." }) => {
  const [open, setOpen] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const selected = Array.isArray(value) ? value : [];

        return (
          <Box width="100%" sx={{ display: "flex", flexDirection: "column", gap: "6px" }} id={name}>
            <Box minWidth="158px" gap="7px" sx={{ display: "flex", justifyContent: "space-between" }} alignItems="center">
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
            <FormControl fullWidth variant="outlined" error={!!error}>
              <Select
                multiple
                value={selected}
                onChange={(event) => {
                  onChange(event.target.value);
                  setOpen(false);
                }}
                variant="outlined"
                open={open}
                onOpen={() => setOpen(true)}
                onClose={() => setOpen(false)}
                displayEmpty
                MenuProps={{
                  PaperProps: {
                    sx: {
                      background: colors.RichBlack,
                      color: colors.White,
                      borderRadius: "16px",
                      boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.4)"
                    },
                    onMouseLeave: () => setOpen(false)
                  }
                }}
                sx={{
                  padding: "0",
                  ".MuiSelect-icon": { color: colors.White },
                  "& .MuiSelect-select": {
                    minHeight: "auto"
                  }
                }}
                renderValue={(selected) => {
                  if (!selected || selected.length === 0) {
                    return (
                      <Typography
                        sx={{
                          color: colors.Mischka,
                          fontSize: "14px"
                        }}
                      >
                        {placeholder}
                      </Typography>
                    );
                  }

                  return (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: "5px" }} onClick={(e) => e.stopPropagation()} data-chip-container="true">
                      {selected.map((val: string) => {
                        const selectedOption = options.find((option) => option.value === val);
                        return (
                          <Chip
                            key={val}
                            backgroundColor={colors.MajorelleBlue}
                            label={selectedOption?.label || ""}
                            showDeleteIcon={true}
                            onDelete={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              e.preventDefault();
                              const newValue = selected.filter((item: string) => item !== val);
                              onChange(newValue);
                            }}
                          />
                        );
                      })}
                    </Box>
                  );
                }}
              >
                {options.length === selected.length ? (
                  <MenuItem disabled>
                    <Typography sx={{ color: colors.Mischka, fontStyle: "italic" }}>No more options available</Typography>
                  </MenuItem>
                ) : (
                  options
                    .filter((option) => !selected.includes(option.value))
                    .map((option) => (
                      <MenuItem
                        key={option.value}
                        value={option.value}
                        sx={{
                          color: colors.White,
                          "&:hover": {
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
        );
      }}
    />
  );
};

export default CustomMultiSelectDropdown;
