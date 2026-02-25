import { Modal, Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import colors from "@/styles/Colors";

interface ModalTemplateProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  maxWidth?: string;
  children: React.ReactNode;
}

const ModalTemplate = ({ open, onClose, title, maxWidth, children, ...props }: ModalTemplateProps) => (
  <Modal open={open} onClose={onClose} {...props}>
    <Box
      sx={{
        width: 1200,
        background: "linear-gradient(135deg, #1A1146, #1D1A36, #25185D)",
        borderRadius: 2,
        boxShadow: 24,
        p: 3,
        position: "relative",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)", 
        maxWidth: maxWidth,
      }}
    >
      <IconButton onClick={onClose} sx={{ position: "absolute", top: 8, right: 8 }}>
        <CloseIcon sx={{color: colors.White}} />
      </IconButton>
      {title && (
        <Typography fontWeight={600} variant="h4" sx={{ pb: 2, borderBottom: `0.5px solid ${colors.Charcoal}` }}>
          {title}
        </Typography>
      )}
      {children}
    </Box>
  </Modal>
);
export default ModalTemplate;
