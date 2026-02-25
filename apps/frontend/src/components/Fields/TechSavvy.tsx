/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import colors from "@/styles/Colors";
import { marks } from "@/utils/constants";
import { Controller } from "react-hook-form";
import { Slider, Box, Typography } from "@mui/material";

interface TechSavvyProps {
  control: any;
  name: string;
}

const TechSavvy: React.FC<TechSavvyProps> = ({ control, name }) => {
  return (
    <Box>
      <Typography
        sx={{
          fontSize: "14px",
          fontWeight: 500,
          lineHeight: "20px",
          textAlign: "left",
        }}
        color={colors.White}>
        Tech Savvy:
      </Typography>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
        }}>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Slider
              {...field}
              value={field.value || 1}
              min={1}
              max={9}
              step={1}
              marks={marks}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) =>
                marks.find((mark) => mark.value === value)?.label
              }
              onChange={(_, newValue) => field.onChange(newValue)}
              sx={{
                color: colors.White,
                maxWidth: "90%",
                "& .MuiSlider-thumb": {
                  backgroundColor: colors.White,
                },
                "& .MuiSlider-rail": {
                  backgroundColor: colors.White,
                },
                "& .MuiSlider-track": {
                  backgroundColor: colors.White,
                },
                "& .MuiSlider-markLabel": {
                  color: colors.White,
                  fontSize: "12px",
                  fontWeight: 600,
                },
              }}
            />
          )}
        />
      </Box>
    </Box>
  );
};

export default TechSavvy;
