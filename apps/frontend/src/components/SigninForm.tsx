"use client";
import axios from "axios";
import Loader from "./Loader";
import colors from "@/styles/Colors";
import useCall from "@/hooks/useCall";
import useMedia from "@/hooks/useMedia";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import CustomSnackbar from "./CustomSnackbar";
import { useAppDispatch } from "@/redux/hooks";
import LockIcon from "@mui/icons-material/Lock";
import { LOGIN_ROUTE, GET_LEAD_ROUTE } from "@/utils/constants";
import { LoginInfoSchema } from "@/utils/schemas";
import PasswordField from "./Fields/PasswordField";
import { yupResolver } from "@hookform/resolvers/yup";
import { SubmitHandler, useForm } from "react-hook-form";
import { LoginInfoType, REQUEST_TYPES } from "@/utils/types";
import CustomLabelTextField from "./Fields/CustomLabelTextField";
import { Box, Button, IconButton, Typography } from "@mui/material";
import { setSubAccount } from "@/redux/reducer/twilioSubaccountSlice";
import { setUser, setAccessToken, setRefreshToken } from "@/redux/reducer/authSlice";
import { phoneNumberMapper, leadsMapper } from "@/utils/functions";
import { setAgents } from "@/redux/reducer/aiAgents";
import { setLeads } from "@/redux/reducer/leads";

const SigninForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isScreen_567 } = useMedia();

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver(LoginInfoSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info" | "warning";
  }>({
    open: false,
    message: "",
    severity: "success"
  });

  const { triggerPostRequest, loading } = useCall<{
    message: string;
    token: string;
  }>(LOGIN_ROUTE, REQUEST_TYPES.POST);

  const onSubmit: SubmitHandler<LoginInfoType> = async (data: LoginInfoType) => {
    try {
      const response = await triggerPostRequest({
        email: data.email,
        password: data.password
      });
      if (response) {
        dispatch(setAccessToken(response?.data?.session?.accessToken?.token));
        dispatch(setRefreshToken(response?.data?.session?.refreshToken?.token));
        dispatch(setUser(response?.data?.user));
        const subaccount = response?.data?.user?.twilioSubaccount;

        const mappedSubaccount = subaccount
          ? {
              ...subaccount,
              phoneNumbers: phoneNumberMapper(subaccount.phoneNumbers)
            }
          : null;
        dispatch(setSubAccount(mappedSubaccount));
        dispatch(setAgents(response?.data?.user?.vapiAgents));

        // Fetch and set leads in Redux
        try {
          const leadsResponse = await axios.get(`${GET_LEAD_ROUTE}?pageNo=1&pageSize=100`, {
            headers: {
              Authorization: `Bearer ${response?.data?.session?.accessToken?.token}`
            }
          });
          if (leadsResponse.data?.data?.leads) {
            const mappedLeads = leadsMapper(leadsResponse.data.data.leads);
            dispatch(setLeads(mappedLeads));
          }
        } catch (error) {
          console.error("Failed to fetch leads:", error);
        }

        await axios.post(
          "/api/set-cookie",
          {
            accessToken: response?.data?.session?.accessToken?.token,
            refreshToken: response?.data?.session?.refreshToken?.token
          },
          {
            withCredentials: true
          }
        );
        router.push("/dashboard");

        setSnackbar({
          open: true,
          message: "Login successful!",
          severity: "success"
        });
        reset({
          email: "",
          password: ""
        });
      } else {
        setSnackbar({
          open: true,
          message: "Login failed. Please try again.",
          severity: "error"
        });
      }
    } catch (error) {
      console.error(error);
      setSnackbar({
        open: true,
        message: "Login failed. Please try again.",
        severity: "error"
      });
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        height: "auto",
        minHeight: "100vh",
        padding: "18px"
      }}
    >
      {loading && <Loader />}
      <Box
        sx={{
          flex: 1,
          maxWidth: "500px",
          margin: "auto"
        }}
      >
        <Box
          sx={{
            padding: isScreen_567 ? "0px" : "20px",
            alignItems: "center",
            display: "flex",
            flexDirection: "column"
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: colors.ForgottenPurple,
              textAlign: "center",
              marginBottom: "16px"
            }}
          >
            Welcome Back! 👋
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: colors.White,
              fontSize: "16px",
              textAlign: "center",
              marginBottom: "12px",
              maxWidth: "350px"
            }}
          >
            You’re just one step away from getting back to what matters most.
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: colors.White,
              fontSize: "14px",
              textAlign: "center",
              marginBottom: "24px"
            }}
          >
            Don’t have an account yet?
            <span
              onClick={() => router.push("/signup")}
              style={{
                color: colors.ForgottenPurple,
                cursor: "pointer",
                marginLeft: "6px",
                fontWeight: 600
              }}
            >
              Sign up now!
            </span>
          </Typography>

          <Box
            sx={{
              padding: "32px 16px",
              paddingTop: 3,
              borderRadius: "16px",
              marginTop: "32px",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              background: colors.RichBlack,
              boxShadow: " 0px 1px 3px 0px rgba(10, 13, 18, 0.10), 0px 1px 2px -1px rgba(10, 13, 18, 0.10)"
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
              <LockIcon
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
              <CustomLabelTextField placeholder="Email" control={control} name={`email`} label="Email" />
              <PasswordField control={control} name={`password`} label="Password" placeholder="Password" />

              <Box
                sx={{
                  display: "flex",
                  gap: "12px",
                  mt: 2,
                  flexDirection: isScreen_567 ? "column" : "row"
                }}
              >
                <Button
                  color="secondary"
                  type="submit"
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
                  Login
                </Button>
              </Box>
            </form>
          </Box>
          <Box sx={{ textAlign: "center", marginTop: "16px" }}>
            <Typography variant="body2" sx={{ color: colors.White }}>
              Forgot your password?
              <span
                onClick={() => router.push("/reset-password")}
                style={{
                  color: colors.ForgottenPurple,
                  cursor: "pointer",
                  marginLeft: "6px",
                  fontWeight: 600
                }}
              >
                Reset it now!
              </span>
            </Typography>
          </Box>
        </Box>
      </Box>
      <CustomSnackbar open={snackbar.open} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} message={snackbar.message} severity={snackbar.severity} />
    </Box>
  );
};

export default SigninForm;
