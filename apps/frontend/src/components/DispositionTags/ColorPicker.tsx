import React from "react";
import { Box, Typography, Tooltip } from "@mui/material";
import { Check } from "@mui/icons-material";
import colors from "@/styles/Colors";

interface ColorPickerProps {
  label?: string;
  selectedColor?: string;
  onColorSelect: (color: string) => void;
  notRequired?: boolean;
}

const BASIC_COLORS = [
  { color: "#FF0000", name: "Red" },
  { color: "#00FF00", name: "Green" },
  { color: "#0000FF", name: "Blue" },
  { color: "#FFFF00", name: "Yellow" },
  { color: "#FF00FF", name: "Magenta" },
  { color: "#00FFFF", name: "Cyan" },
  { color: "#FFA500", name: "Orange" },
  { color: "#800080", name: "Purple" },
  { color: "#008000", name: "Dark Green" },
  { color: "#000080", name: "Navy" },
  { color: "#800000", name: "Maroon" },
  { color: "#808080", name: "Gray" },
  { color: "#000000", name: "Black" },
  { color: "#FFFFFF", name: "White" },
  { color: "#FFC0CB", name: "Pink" },
  { color: "#A52A2A", name: "Brown" }
];

const ColorPicker: React.FC<ColorPickerProps> = ({ 
  label, 
  selectedColor, 
  onColorSelect, 
  notRequired = false 
}) => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between" }} alignItems="center">
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 600,
            textAlign: "left",
            color: colors.White
          }}
        >
          {label}
        </Typography>
        {notRequired && (
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 500, 
              color: colors.Mischka,
              fontSize: "12px",
              fontStyle: "italic"
            }}
          >
            Optional
          </Typography>
        )}
      </Box>
      
      <Box 
        sx={{ 
          display: "flex", 
          flexWrap: "wrap",
          gap: "6px",
          padding: "8px",
          border: `2px solid ${colors.Charcoal}`,
          borderRadius: "16px",
          backgroundColor: "rgba(255, 255, 255, 0.02)",
          backdropFilter: "blur(10px)",
          boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.1)",
          width: "100%"
        }}
      >
        {BASIC_COLORS.map((colorObj) => {
          const isSelected = selectedColor === colorObj.color;
          return (
            <Tooltip key={colorObj.color} title={colorObj.name} arrow>
              <Box
                onClick={() => onColorSelect(colorObj.color)}
                sx={{
                  width: "24px",
                  height: "24px",
                  flex: "0 0 auto",
                  backgroundColor: colorObj.color,
                  border: isSelected 
                    ? `2px solid ${colors.White}` 
                    : `1px solid ${colors.Charcoal}`,
                  borderRadius: "6px",
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  position: "relative",
                  boxShadow: isSelected 
                    ? `0 0 15px ${colorObj.color}40, 0 2px 8px rgba(0, 0, 0, 0.3)`
                    : "0 1px 4px rgba(0, 0, 0, 0.2)",
                  "&:hover": {
                    transform: "scale(1.1) translateY(-1px)",
                    border: `2px solid ${colors.MajorelleBlue}`,
                    boxShadow: `0 0 20px ${colorObj.color}60, 0 4px 12px rgba(0, 0, 0, 0.4)`,
                  },
                  "&:active": {
                    transform: "scale(1.05)",
                  }
                }}
              >
                {isSelected && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      color: colorObj.color === "#FFFFFF" ? colors.Black : colors.White,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Check sx={{ fontSize: "16px", fontWeight: "bold" }} />
                  </Box>
                )}
              </Box>
            </Tooltip>
          );
        })}
      </Box>
      
      {selectedColor && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "12px 16px",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            borderRadius: "12px",
            border: `1px solid ${colors.Charcoal}`,
          }}
        >
          <Box
            sx={{
              width: "24px",
              height: "24px",
              backgroundColor: selectedColor,
              borderRadius: "6px",
              border: `2px solid ${colors.White}`,
              boxShadow: `0 0 10px ${selectedColor}40`
            }}
          />
          <Typography
            sx={{
              color: colors.White,
              fontSize: "14px",
              fontWeight: 500
            }}
          >
            Selected: {selectedColor}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ColorPicker;
