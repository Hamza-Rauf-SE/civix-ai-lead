import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import colors from "@/styles/Colors";
import { PHONE_STATUS_LEGEND, PHONE_NUMBERS_INFO_TEXT, PHONE_NUMBERS_PAGE_TITLE, PHONE_STATUS_LEGEND_TITLE } from "@/utils/constants";
import PhoneTable from "@/components/Table/PhoneTable/Table";

const MyPhoneNumbers = () => {
  return (
    <Paper
      square={false}
      elevation={2}
      sx={{
        background: "transparent",
        color: colors.White,
        padding: "32px 24px 24px"
      }}
    >
      <Typography fontWeight={600} fontSize={22}>
        {PHONE_NUMBERS_PAGE_TITLE}
      </Typography>

      <Box sx={{ mt: 3 }}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 600,
            mb: 1,
            fontSize: "16px"
          }}
        >
          {PHONE_STATUS_LEGEND_TITLE}
        </Typography>

        <Box
          component="ul"
          sx={{
            pl: 3,
            m: 0,
            listStyle: "none"
          }}
        >
          {PHONE_STATUS_LEGEND.map((item, index) => (
            <Box
              key={index}
              component="li"
              sx={{
                display: "flex",
                alignItems: "flex-start",
                mb: 1.5,
                pl: 0
              }}
            >
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  backgroundColor: colors.White,
                  borderRadius: "50%",
                  mt: 1,
                  mr: 2,
                  flexShrink: 0
                }}
              />
              <Typography sx={{ fontSize: "14px", lineHeight: 1.5 }}>
                <strong>{item.title}</strong> - {item.description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          mb: 4,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100%"
        }}
      >
        <Box sx={{ maxWidth: "70%" }}>
          <Typography
            fontWeight={700}
            sx={{
              color: colors.AreBlue,
              fontSize: "14px",
              textAlign: "center"
            }}
          >
            {PHONE_NUMBERS_INFO_TEXT}
          </Typography>
        </Box>
      </Box>

      <PhoneTable />
    </Paper>
  );
};

export default MyPhoneNumbers;
