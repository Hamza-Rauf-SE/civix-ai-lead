import { Box, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { PHONE_NUMBERS_FAQ } from "@/utils/constants";
import colors from "@/styles/Colors";

const FAQSection = () => (
  <Box sx={{ flex: 1 }}>
    <Typography fontWeight={700} fontSize={18} sx={{ color: "green", mb: 2 }}>
      {PHONE_NUMBERS_FAQ.header.text}
    </Typography>

    <Box sx={{ mb: 3 }}>
      {PHONE_NUMBERS_FAQ.questions.map((question, index) => (
        <Box key={index} sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1.5 }}>
          <CheckIcon sx={{ color: "green", fontSize: 18, mt: 0.25, flexShrink: 0 }} />
          <Typography sx={{ color: "white", lineHeight: 1.5, fontSize: 14 }}>{question}</Typography>
        </Box>
      ))}
    </Box>

    <Typography
      fontWeight={700}
      sx={{
        color: colors.AreBlue,
        cursor: "pointer",
        textDecoration: "underline",
        fontSize: 14,
        "&:hover": {
          opacity: 0.8
        }
      }}
    >
      {PHONE_NUMBERS_FAQ.footer.text}
    </Typography>
  </Box>
);

export default FAQSection;
