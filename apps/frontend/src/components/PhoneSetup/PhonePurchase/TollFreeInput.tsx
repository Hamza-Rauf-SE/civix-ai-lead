/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Typography, Alert, Link } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import CustomLabelTextField from "@/components/Fields/CustomLabelTextField";
import colors from "@/styles/Colors";
import { FORM_CONTENT } from "@/utils/constants";

interface TollFreeInputProps {
  control: any;
}

const TollFreeInput = ({ control }: TollFreeInputProps) => {
  return (
    <Box sx={{ mt: 2 }}>
      <Alert
        icon={<InfoIcon sx={{ color: colors.AreBlue }} />}
        sx={{
          backgroundColor: "rgba(33, 150, 243, 0.2)",
          border: `1px solid ${colors.AreBlue}`,
          borderRadius: 1,
          mb: 3,
          "& .MuiAlert-message": {
            color: colors.White,
            fontSize: 14
          }
        }}
      >
        <Typography component="span" sx={{ fontWeight: 600 }}>
          {FORM_CONTENT.tollFreeWarning.title}
        </Typography>{" "}
        {FORM_CONTENT.tollFreeWarning.content.split("A2P 10DLC").map((part, index) =>
          index === 1 ? (
            <span key={index}>
              <Link sx={{ color: colors.AreBlue, textDecoration: "underline" }}>A2P 10DLC registration</Link>
              {part.split("A2P 10DLC")[0]}
              <Link sx={{ color: colors.AreBlue, textDecoration: "underline" }}>A2P 10DLC</Link>
              {part.split("A2P 10DLC")[1]}
            </span>
          ) : (
            part
          )
        )}
        <br />
        <br />
        <Typography sx={{ fontWeight: 600 }}>
          Please note that <span style={{ textDecoration: "underline" }}>only one</span> toll-free phone number can be used for sending text messages.
        </Typography>
      </Alert>
      <Typography sx={{ color: "white", mb: 2, fontSize: 14 }}>
        You can search by the first part of a toll-free number. Toll-free phone numbers can start with <b>800, 888, 877, 866, 855, 844 or 833</b>.
      </Typography>
      <CustomLabelTextField control={control} name="tollFreeNumber" placeholder="Toll-Free Number" notRequired={true} type="number" maxLength={3} />
      <Typography sx={{ color: "#999", fontSize: 12, mb: 3, mt: 1 }}>Optional. Leave blank to search for all available toll-free numbers.</Typography>
    </Box>
  );
};

export default TollFreeInput;
