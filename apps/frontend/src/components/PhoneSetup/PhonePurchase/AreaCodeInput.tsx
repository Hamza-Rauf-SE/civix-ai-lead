/* eslint-disable @typescript-eslint/no-explicit-any */
import CustomLabelTextField from "@/components/Fields/CustomLabelTextField";
import { Box } from "@mui/material";

interface AreaCodeInputProps {
  control: any;
}

const AreaCodeInput = ({ control }: AreaCodeInputProps) => {
  return (
    <Box sx={{ mt: 2 }}>
      <CustomLabelTextField control={control} name="areaCode" placeholder="Area Code" type="number" maxLength={3} />
    </Box>
  );
};

export default AreaCodeInput;
