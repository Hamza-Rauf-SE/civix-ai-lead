/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Controller } from 'react-hook-form';
import { Slider, Typography, Box, FormControl, FormLabel, SliderProps } from '@mui/material';
import colors from '@/styles/Colors';

interface CustomSliderProps {
  name: string;
  control: any;
  label: string; 
  minLabel: string; 
  maxLabel: string; 
  sliderProps?: SliderProps; 
}

const CustomSlider: React.FC<CustomSliderProps> = ({ name, control, label, minLabel, maxLabel, sliderProps }) => {
  return (
    <FormControl fullWidth>
      <FormLabel component="legend" sx={{ mb: 1, fontWeight: 'medium' ,color:colors.White}}>
        {label}
      </FormLabel>
      <Controller
        control={control}
        name={name}
        defaultValue={sliderProps?.defaultValue || 0}
        render={({ field }) => (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingX: 1 }}>
            <Slider
              {...field}
              onChange={(_, value) => field.onChange(value)} 
              aria-labelledby={name}
              {...sliderProps} 
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Typography variant="body2" >
                {minLabel}
              </Typography>
              <Typography variant="body2">
                {maxLabel}
              </Typography>
            </Box>
          </Box>
        )}
      />
    </FormControl>
  );
};

export default CustomSlider;