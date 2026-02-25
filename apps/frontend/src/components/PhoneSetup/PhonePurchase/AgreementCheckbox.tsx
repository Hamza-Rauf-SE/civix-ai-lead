/* eslint-disable @typescript-eslint/no-explicit-any */
import CustomCheckbox from "@/components/Fields/CustomCheckbox";
import colors from "@/styles/Colors";
import { Box, Typography, Link } from "@mui/material";

interface AgreementCheckboxProps {
  control: any;
  amount: string;
  name: string;
}

const AgreementCheckbox = ({ control, amount, name }: AgreementCheckboxProps) => (
  <Box sx={{ mt: 3 }}>
    <CustomCheckbox
      name={name}
      control={control}
      label={
        <Typography sx={{ color: "white", fontSize: 14 }}>
          {`I agree to the `}
          <Link sx={{ color: colors.AreBlue, textDecoration: "underline" }}>
            Terms & Conditions
          </Link>
          {` and agree for my account balance to be charged `}
          <b>${amount}</b>
          {` when I click the "Purchase" button, renewable automatically every 30 days.`}
        </Typography>
      }
    />
  </Box>
);

export default AgreementCheckbox;
