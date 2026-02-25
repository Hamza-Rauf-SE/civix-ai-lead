import { FC } from "react";
import colors from "@/styles/Colors";
import useMedia from "@/hooks/useMedia";
import { OrganizationInfoType, User } from "@/utils/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { Box, Button, IconButton } from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";
import { SubmitHandler, useForm } from "react-hook-form";
import { OrganizationInfoSchema } from "@/utils/schemas";
import CustomLabelTextField from "./Fields/CustomLabelTextField";

interface OrganizationInfoProps {
  onNext: () => void;
  onBack: () => void;
  userData: User;
  setUserData: (data: OrganizationInfoType) => void;
}

const OrganizationInfo: FC<OrganizationInfoProps> = ({
  onNext,
  onBack,
  userData,
  setUserData,
}) => {
  const { isScreen_567 } = useMedia();
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm({
    resolver: yupResolver(OrganizationInfoSchema),
    defaultValues: {
      companyName: userData.companyName || "",
      companyWebsite: userData.companyWebsite || "",
    },
  });

  const onSubmit: SubmitHandler<OrganizationInfoType> = (
    data: OrganizationInfoType
  ) => {
    setUserData({
      ...userData,
      ...data,
    });
    onNext();
  };

  return (
    <Box
      sx={{
        padding: isScreen_567 ? "0px" : "20px",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
      }}>
      <IconButton
        sx={{
          mb: 2,
          background: colors.Solitude,
          padding: "22px",
          ":hover": {
            background: colors.PurpleHeart,
          },
        }}>
        <BusinessIcon
          sx={{
            fontSize: 50,
            color: colors.CongressionalNavy,
            ":hover": {
              color: colors.White,
            },
          }}
        />
      </IconButton>
      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ width: "100%" }}>
        <CustomLabelTextField
          placeholder="Company Name"
          control={control}
          name={`companyName`}
          label="Company Name"
        />
        <CustomLabelTextField
          placeholder="Company Website"
          control={control}
          name={`companyWebsite`}
          label="Company Website"
          notRequired
        />

        <Box
          sx={{
            display: "flex",
            gap: "12px",
            mt: 2,
            flexDirection: isScreen_567 ? "column" : "row",
          }}>
          <Button
            variant="outlined"
            color="secondary"
            fullWidth
            onClick={onBack}>
            Back
          </Button>
          <Button
            color="secondary"
            type="submit"
            fullWidth
            disabled={!isValid}
            sx={{
              background: colors.CongressionalNavy,
              color: colors.White,
              ":disabled": {
                background: colors.Mischka,
                color: colors.White,
                opacity: "0.5",
              },
            }}
            variant="outlined">
            Next
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default OrganizationInfo;
