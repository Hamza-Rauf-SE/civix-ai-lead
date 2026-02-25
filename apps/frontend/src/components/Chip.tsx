import colors from "@/styles/Colors";
import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, Chip as MUIChip } from "@mui/material";

interface ChipProps {
  label: string | React.ReactNode;
  infoIcon?: React.ReactNode;
  showDeleteIcon?: boolean;
  iconColor?: string;
  iconBackgroundColor?: string;
  onDelete?: (e: React.MouseEvent) => void;
  backgroundColor?: string;
  textColor?: string;
  showBorder?: boolean;
  borderColor?: string;
}

const Chip = ({
  label,
  infoIcon,
  showDeleteIcon,
  onDelete,
  backgroundColor = "transparent",
  textColor = colors.White,
  iconColor = colors.White,
  iconBackgroundColor = "transparent",
  showBorder = false,
  borderColor = colors.White
}: ChipProps) => {
  return (
    <MUIChip
      label={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {infoIcon && infoIcon}
          {label}
          {showDeleteIcon && (
            <IconButton
              size="small"
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onDelete?.(e);
              }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              sx={{ padding: 0 }}
            >
              <CloseIcon fontSize="small" sx={{ color: iconColor, background: iconBackgroundColor, borderRadius: "50%" }} />
            </IconButton>
          )}
        </Box>
      }
      sx={{
        border: showBorder ? "1px solid" : "none",
        borderColor: borderColor,
        background: backgroundColor,
        color: textColor,
        fontWeight: 600,
        fontSize: 13,
        width: "fit-content"
      }}
    />
  );
};

export default Chip;
