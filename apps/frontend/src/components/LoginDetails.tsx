import { FC } from "react";
import colors from "@/styles/Colors";
import useMedia from "@/hooks/useMedia";
import LockIcon from "@mui/icons-material/Lock";
import { LoginInfoSchema } from "@/utils/schemas";
import PasswordField from "./Fields/PasswordField";
import { LoginInfoType, User } from "@/utils/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { Box, Button, IconButton } from "@mui/material";
import { SubmitHandler, useForm } from "react-hook-form";
import CustomLabelTextField from "./Fields/CustomLabelTextField";

interface LoginDetailsProps {
  onNext: () => void;
  onBack: () => void;
  userData: User;
  setUserData: (data: LoginInfoType) => void;
}

const LoginDetails: FC<LoginDetailsProps> = ({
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
    resolver: yupResolver(LoginInfoSchema),
    defaultValues: {
      email: userData.email || "",
      password: userData.password || "",
    },
  });

  const onSubmit: SubmitHandler<LoginInfoType> = (data: LoginInfoType) => {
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
        <LockIcon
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
          placeholder="Email"
          control={control}
          name={`email`}
          label="Email"
        />
        <PasswordField
          control={control}
          name={`password`}
          label="Password"
          placeholder="Password"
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

export default LoginDetails;
