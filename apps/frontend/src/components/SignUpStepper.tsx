"use client";
import { FC, useState } from "react";
import { useRouter } from "next/navigation";
import colors from "@/styles/Colors";
import BillingInfo from "./BillingInfo";
import PersonalInfo from "./PersonalInfo";
import LoginDetails from "./LoginDetails";
import OrganizationInfo from "./OrganizationInfo";
import { InitialUserValues, steps } from "@/utils/constants";
import { Box, Stepper, Step, StepLabel, Typography } from "@mui/material";
import { User, LoginInfoType, BillingInfoType, PersonalInfoType, OrganizationInfoType } from "@/utils/types";

const SignUpStepper: FC = () => {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);

  const [userData, setUserData] = useState<User>(InitialUserValues);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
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
      <Box
        sx={{
          flex: 1,
          maxWidth: "500px",
          margin: "auto"
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            fontSize: "24px",
            color: colors.PaleCyan,
            textAlign: "center",
            marginBottom: "16px"
          }}
        >
          Ready to transform your business?
        </Typography>
        <Typography
          variant="body1"
          sx={{
            textAlign: "center",
            color: colors.White,
            fontSize: "16px",
            marginBottom: "24px"
          }}
        >
          Take the first step now and experience the change. Start your free trial with no commitments!
        </Typography>
        <Stepper
          activeStep={activeStep}
          alternativeLabel
          sx={{
            "& .MuiStepLabel-label": {
              color: colors.CarolinaBlue,
              fontWeight: 500,

              "&.Mui-active": {
                color: colors.White,
                fontWeight: 600
              },
              "&.Mui-completed": {
                color: colors.PurpleEmperor,
                fontWeight: 500
              }
            },
            "& .MuiStepIcon-root": {
              color: colors.CarolinaBlue,

              "&.Mui-active": {
                color: colors.PurpleHeart
              },
              "&.Mui-completed": {
                color: colors.PurpleEmperor
              }
            },
            "& .MuiStepIcon-text": {
              fill: colors.White,
              fontWeight: 600
            }
          }}
        >
          {steps?.map((step, index) => (
            <Step key={index}>
              <StepLabel>
                <Box
                  sx={{
                    display: "flex",
                    textAlign: "center",
                    flexDirection: "column"
                  }}
                >
                  <Typography variant="labelS">{step?.number}</Typography>
                  <Typography variant="bodyS" lineHeight={"100%"}>
                    {step?.label}
                  </Typography>
                </Box>
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box
          sx={{
            padding: "32px 16px",
            paddingTop: 3,
            borderRadius: "16px",
            marginTop: "32px",
            background: colors.RichBlack,
            boxShadow: " 0px 1px 3px 0px rgba(10, 13, 18, 0.10), 0px 1px 2px -1px rgba(10, 13, 18, 0.10)"
          }}
        >
          {activeStep === 0 && (
            <PersonalInfo
              onNext={handleNext}
              setUserData={(data: PersonalInfoType) => {
                setUserData((prevData) => ({
                  ...prevData,
                  ...data
                }));
              }}
              userData={userData}
            />
          )}
          {activeStep === 1 && (
            <OrganizationInfo
              onNext={handleNext}
              onBack={handleBack}
              setUserData={(data: OrganizationInfoType) => {
                setUserData((prevData) => ({
                  ...prevData,
                  ...data
                }));
              }}
              userData={userData}
            />
          )}
          {activeStep === 2 && (
            <LoginDetails
              onNext={handleNext}
              onBack={handleBack}
              setUserData={(data: LoginInfoType) => {
                setUserData((prevData) => ({
                  ...prevData,
                  ...data
                }));
              }}
              userData={userData}
            />
          )}
          {activeStep === 3 && (
            <BillingInfo
              onBack={handleBack}
              setUserData={(data: BillingInfoType) => {
                setUserData((prevData) => ({
                  ...prevData,
                  ...data
                }));
              }}
              userData={userData}
            />
          )}
        </Box>
        <Box sx={{ textAlign: "center", marginTop: "16px" }}>
          <Typography variant="body2" sx={{ color: colors.White }}>
            Already have an account?{" "}
            <span
              onClick={() => router.push("/login")}
              style={{
                color: colors.ForgottenPurple,
                cursor: "pointer",
                marginLeft: "6px",
                fontWeight: 600
              }}
            >
              Log in now!
            </span>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default SignUpStepper;
