import React, { useState } from "react";
import { Button, Menu, MenuItem } from "@mui/material";
import colors from "@/styles/Colors";
import DownIcon from "@mui/icons-material/KeyboardArrowDownSharp";

type RangeKey = "today" | "week" | "month";

interface DateRangeSelectorProps {
  selectedRange: string;
  onRangeChange: (range: RangeKey) => void;
}

const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({ selectedRange, onRangeChange }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [open, setOpen] = useState(false);

  const ranges = [
    {
      id: "today" as RangeKey,
      label: "TODAY"
    },
    {
      id: "week" as RangeKey,
      label: "PAST WEEK"
    },
    {
      id: "month" as RangeKey,
      label: "PAST MONTH"
    }
  ];

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setAnchorEl(null);
  };

  const handleSelect = (rangeId: RangeKey) => {
    onRangeChange(rangeId);
    handleClose();
  };

  const selectedLabel = ranges.find((range) => range.id === selectedRange)?.label || ranges[0].label;

  return (
    <>
      <Button
        sx={{
          color: colors.White,
          backgroundColor: "transparent",
          border: `1px solid ${colors.Charcoal}`,
          borderRadius: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
          "&.MuiButton-root": { fontSize: "16px", fontWeight: "600", height: "30px" }
        }}
        onClick={handleClick}
      >
        {selectedLabel}
        <DownIcon className="ml-2 h-4 w-4 text-gray-400" />
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            background: colors.RichBlack,
            color: colors.White,
            border: `1px solid ${colors.Charcoal}`,
            width: 173
          }
        }}
      >
        {ranges.map((range) => (
          <MenuItem
            key={range.id}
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
            onClick={() => handleSelect(range.id)}
          >
            {range.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default DateRangeSelector;
