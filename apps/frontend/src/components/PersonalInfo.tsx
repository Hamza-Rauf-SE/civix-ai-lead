import { FC } from "react";
import colors from "@/styles/Colors";
import useMedia from "@/hooks/useMedia";
import { PersonalInfoType, User } from "@/utils/types";
import { timezoneOptions } from "@/utils/constants";
import PersonIcon from "@mui/icons-material/Person";
import { personalInfoSchema } from "@/utils/schemas";
import CustomDropdown from "./Fields/CustomDropdown";
import { yupResolver } from "@hookform/resolvers/yup";
import { formatPhoneNumber } from "@/utils/functions";
import { Box, Button, IconButton } from "@mui/material";
import { SubmitHandler, useForm } from "react-hook-form";
import CustomLabelTextField from "./Fields/CustomLabelTextField";

interface PersonalInfoProps {
  onNext: () => void;
  userData: User;
  setUserData: (data: PersonalInfoType) => void;
}

const PersonalInfo: FC<PersonalInfoProps> = ({ onNext, userData, setUserData }) => {
  const { isScreen_567 } = useMedia();

  const { control, handleSubmit, setValue } = useForm({
    resolver: yupResolver(personalInfoSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      phoneNumber: userData.phoneNumber || "",
      username: userData.username || "",
      timezone: userData.timezone || timezoneOptions[0]?.value
    }
  });

  const onSubmit: SubmitHandler<PersonalInfoType> = (data: PersonalInfoType) => {
    setUserData({
      ...userData,
      ...data
    });
    onNext();
  };

  return (
    <Box
      sx={{
        padding: isScreen_567 ? "0px" : "20px",
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px"
      }}
    >
      <IconButton
        sx={{
          mb: 2,
          background: colors.Solitude,
          padding: "22px",
          ":hover": {
            background: colors.PurpleHeart
          }
        }}
      >
        <PersonIcon
          sx={{
            fontSize: 50,
            color: colors.CongressionalNavy,
            ":hover": {
              color: colors.White
            }
          }}
        />
      </IconButton>
      <form onSubmit={handleSubmit(onSubmit)} style={{ width: "100%" }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            width: "100%"
          }}
        >
          <CustomLabelTextField placeholder="John" control={control} name={`firstName`} label="First Name" />
          <CustomLabelTextField placeholder="Doe" control={control} name={`lastName`} label="Last Name" />
          <CustomLabelTextField placeholder="john doe" control={control} name={`username`} label="User Name" />
          <CustomLabelTextField
            placeholder="(555) 555-5555"
            control={control}
            name={`phoneNumber`}
            label="Phone Number"
            onChangeEvent={(e) => {
              const cleanedPhone = e.target.value.replace(/\D/g, "");
              if (cleanedPhone.length <= 10) {
                const formattedPhoneNumber = formatPhoneNumber(cleanedPhone);
                setValue("phoneNumber", formattedPhoneNumber, { shouldValidate: true, shouldDirty: true });
              }
            }}
          />
          <CustomDropdown label="Timezone" control={control} name="timezone" options={timezoneOptions} />
        </Box>

        <Button
          type="submit"
          variant="login"
          sx={{
            mt: 2,
            ":disabled": {
              background: colors.CarolinaBlue,
              color: colors.White,
              opacity: "0.5"
            }
          }}
          fullWidth
        >
          Next
        </Button>
      </form>
    </Box>
  );
};

export default PersonalInfo;
