import Loader from "./Loader";
import { FC, useState } from "react";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import useMedia from "@/hooks/useMedia";
import { useRouter } from "next/navigation";
import { REQUEST_TYPES } from "@/utils/types";
import CustomSnackbar from "./CustomSnackbar";
import HomeIcon from "@mui/icons-material/Home";
import { BillingInfoSchema } from "@/utils/schemas";
import { yupResolver } from "@hookform/resolvers/yup";
import { BillingInfoType, User } from "@/utils/types";
import { Box, Button, IconButton } from "@mui/material";
import { SubmitHandler, useForm } from "react-hook-form";
import CustomLabelTextField from "./Fields/CustomLabelTextField";
import { InitialUserValues, REGISTER_ROUTE } from "@/utils/constants";

interface BillingInfoProps {
  onBack: () => void;
  userData: User;
  setUserData: (data: BillingInfoType) => void;
}

const BillingInfo: FC<BillingInfoProps> = ({ onBack, userData, setUserData }) => {
  const router = useRouter();
  const { isScreen_567 } = useMedia();

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success"
  });

  const {
    reset,
    control,
    handleSubmit,
    formState: { isValid }
  } = useForm({
    resolver: yupResolver(BillingInfoSchema),
    defaultValues: {
      city: userData.city || "",
      state: userData.state || "",
      zipCode: userData.zipCode || "",
      address: userData.address || "",
      addressLine1: userData.addressLine1 || ""
    }
  });

  const { triggerPostRequest, loading } = useCall<{
    message: string;
    token: string;
  }>(REGISTER_ROUTE, REQUEST_TYPES.POST);

  const onSubmit: SubmitHandler<BillingInfoType> = async (data: BillingInfoType) => {
    const updatedData = { ...userData, ...data };
    setUserData(updatedData);

    try {
      const response = await triggerPostRequest({
        ...updatedData,
        userRole: "User"
      });

      if (response) {
        setSnackbar({
          open: true,
          message: "Registration successful!",
          severity: "success"
        });
        setUserData(InitialUserValues);
        reset(InitialUserValues);
        router.push("/login");
      } else {
        setSnackbar({
          open: true,
          message: "Registration failed. Please try again.",
          severity: "error"
        });
      }
    } catch (error) {
      console.error(error);
      setSnackbar({
        open: true,
        message: "Registration failed. Please try again.",
        severity: "error"
      });
    }
  };

  return (
    <Box
      sx={{
        padding: isScreen_567 ? "0px" : "20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}
    >
      {loading && <Loader />}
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
        <HomeIcon
          sx={{
            fontSize: 50,
            color: colors.CongressionalNavy,
            ":hover": {
              color: colors.White
            }
          }}
        />
      </IconButton>
      <form style={{ width: "100%" }} onSubmit={handleSubmit(onSubmit)}>
        <Box>
          <CustomLabelTextField placeholder="Address" control={control} name={`address`} label="Address" />
          <CustomLabelTextField placeholder="Address Line 2" control={control} name={`addressLine1`} label="Address Line 2" notRequired />
          <CustomLabelTextField placeholder="City" control={control} name={`city`} label="City" />
          <CustomLabelTextField placeholder="State" control={control} name={`state`} label="State" />
          <CustomLabelTextField placeholder="Zipcode" control={control} name={`zipCode`} label="Zipcode" />
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: "12px",
            mt: 2,
            flexDirection: isScreen_567 ? "column" : "row"
          }}
        >
          <Button variant="outlined" color="secondary" fullWidth onClick={onBack}>
            Back
          </Button>
          <Button
            color="secondary"
            type="submit"
            disabled={!isValid}
            fullWidth
            sx={{
              background: colors.CongressionalNavy,
              color: colors.White,
              ":disabled": {
                background: colors.Mischka,
                color: colors.White,
                opacity: "0.5"
              }
            }}
            variant="outlined"
          >
            Signup
          </Button>
        </Box>
      </form>
      <CustomSnackbar open={snackbar.open} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} message={snackbar.message} severity={snackbar.severity} />
    </Box>
  );
};

export default BillingInfo;
