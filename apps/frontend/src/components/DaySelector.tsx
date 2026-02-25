import React, { useState } from 'react';
import {
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { DAYS_OF_WEEK } from '@/utils/constants';
import colors from '@/styles/Colors';



export const DaySelector = ({ onDayChange }: { onDayChange: (day: string | null) => void }) => {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const handleDayChange = (
    event: React.MouseEvent<HTMLElement>,
    newDay: string | null
  ) => {
    setSelectedDay(newDay);
    onDayChange(newDay); 
  };

  return (
    <Stack spacing={1} alignItems="center">
      <Stack direction="row" spacing={2.2}>
        {DAYS_OF_WEEK.map((day) => (
          <Typography
            key={day.label}
            sx={{
              width: 30,
              textAlign: 'center',
              color: colors.Mischka,
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            }}
          >
            {day.label}
          </Typography>
        ))}
      </Stack>

      <ToggleButtonGroup
        value={selectedDay}
        exclusive
        onChange={handleDayChange}
        aria-label="day selector"
        sx={{
          gap: '18px',
          '&.MuiToggleButtonGroup-root': {
            borderRadius: 0,
          },
        }}
      >
        {DAYS_OF_WEEK.map((day) => (
          <ToggleButton
            key={day.key}
            value={day.value}
            aria-label={day.label}
            sx={{
              width: 30,
              height: 30,
              color: colors.Ceramics,
              backgroundColor: 'transparent',
              border: `1px solid ${colors.Mischka} !important`,
              borderRadius: '8px !important',
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500,
              '&.Mui-selected': {
                color: colors.White,
                backgroundColor: colors.PurpleHeart, 
                '&:hover': {
                  backgroundColor: colors.PurpleEmperor,
                },
              },
              '&:not(.Mui-selected):hover': {
                backgroundColor: colors.PurpleEmperor,
              },
            }}
          >
            {day.key === 'thursday' ? 'T' : day.value}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Stack>
  );
};


export default DaySelector;