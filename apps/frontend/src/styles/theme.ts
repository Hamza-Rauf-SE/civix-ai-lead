"use client";
import { jakartaSans } from "@/utils/constants";
import { createTheme, ThemeOptions } from "@mui/material/styles";
import mediaQuery from "css-mediaquery";
import colors from "./Colors";

declare module "@mui/material/styles" {
  interface BreakpointOverrides {
    sm: true;
    screen_406: true;
    screen_654: true;
    md: true;
    xmd: true;
    lmd: true;
    lg: true;
    xlg: true;
    xl: true;
    xsm: true;
    ssm: true;
    xxl: true;
    "2xl": true;
    screen_567: true;
    screen_1380: true;
    screen_1920: true;
  }
}

const customBreakpoints = {
  values: {
    xs: 0,
    sm: 507,
    md: 768,
    xsm: 368,
    ssm: 450,
    xmd: 930,
    lmd: 820,
    lg: 1080,
    xl: 1250,
    xxl: 1300,
    xlg: 1200,
    "2xl": 1450,
    screen_406: 406,
    screen_567: 567,
    screen_654: 654,
    screen_1380: 1380,
    screen_1920: 1920,
  },
};

interface CustomTypographyVariants {
  headingM: React.CSSProperties;
  headingS: React.CSSProperties;
  headingXS: React.CSSProperties;
  labelXL: React.CSSProperties;
  labelL: React.CSSProperties;
  labelM: React.CSSProperties;
  labelS: React.CSSProperties;
  labelXS: React.CSSProperties;
  errorBodyXS: React.CSSProperties;
  bodyS: React.CSSProperties;
  success: React.CSSProperties;
  failure: React.CSSProperties;
  warning: React.CSSProperties;
  info: React.CSSProperties;
  labelSB: React.CSSProperties;
}

declare module "@mui/material/styles" {
  interface CommonColors {
    ObsidianShard: string;
    CongressionalNavy: string;
    ParakeetBlue: string;
    PurpleEmperor: string;
    ForgottenPurple: string;
    Ceramics: string;
    Solitude: string;
    Mischka: string;
    PaleCyan: string;
    RichBlack: string;
    CarolinaBlue: string;
    PurpleHeart: string;
    Success: string;
    Error: string;
    Info: string;
    Warning: string;
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyVariants extends CustomTypographyVariants {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyVariantsOptions extends CustomTypographyVariants {}
}
declare module "@mui/material/Button" {
  interface ButtonPropsVariantOverrides {
    login: true;
    outlined: true;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    displayXL: true;
    displayL: true;
    displayM: true;
    displayS: true;
    headingXL: true;
    headingL: true;
    headingM: true;
    headingS: true;
    headingXS: true;
    errorBodyXS: true;
    labelSB: true;
    bodyS: true;
    labelXL: true;
    labelL: true;
    labelM: true;
    labelS: true;
    labelXS: true;
    success: true;
    failure: true;
    warning: true;
    info: true;
  }
}

const typographyOptions = {
  fontFamily: jakartaSans.style.fontFamily,
  headingM: {
    fontSize: "40px",
    fontWeight: 700,
    lineHeight: "120%",
  },
  labelSB: {
    fontFamily: jakartaSans.style.fontFamily,
    fontSize: "14px",
    fontWeight: 700,
    lineHeight: "142.857%",
  },
  headingS: {
    fontSize: "32px",
    fontWeight: 700,
    lineHeight: "125%",
  },
  headingXS: {
    fontSize: "24px",
    fontWeight: 700,
    lineHeight: "133.333%",
  },
  labelXL: {
    fontSize: "20px",
    fontWeight: 700,
    lineHeight: "140%",
  },
  bodyS: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "150%",
  },
  labelL: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "155.556%",
  },
  labelM: {
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "150%",
  },
  labelS: {
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "142.857%",
  },
  labelXS: {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "133%",
  },
  success: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "133%",
  },
  failure: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "133%",
  },
  warning: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "133%",
  },
  info: {
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "133%",
  },
  errorBodyXS: {
    fontSize: "11px",
    fontWeight: 400,
    lineHeight: "150%",
    marginBottom: "4px",
    minHeight: "12px",
    marginLeft: "12px",
  },
};

declare module "@mui/material/TextField" {
  interface TextFieldPropsVariantOverrides {
    primary: true;
  }
}

declare module "@mui/material/Switch" {
  interface SwitchPropsVariantOverrides {
    error: true;
  }
  interface SwitchProps {
    variant?: "error";
  }
}

const themeOptions: ThemeOptions = {
  typography: typographyOptions,
  palette: {
    background: {
      default: "transparent",
    },
    primary: {
      main: colors.White,
    },
    secondary: {
      main: colors.Black,
    },
    text: {
      primary: colors.White,
    },
    common: {
      ObsidianShard: colors.ObsidianShard,
      CongressionalNavy: colors.CongressionalNavy,
      ParakeetBlue: colors.ParakeetBlue,
      PurpleEmperor: colors.PurpleEmperor,
      ForgottenPurple: colors.ForgottenPurple,
      Ceramics: colors.Ceramics,
      Solitude: colors.Solitude,
      Mischka: colors.Mischka,
      PaleCyan: colors.PaleCyan,
      RichBlack: colors.RichBlack,
      CarolinaBlue: colors.CarolinaBlue,
      PurpleHeart: colors.PurpleHeart,
      Success: colors.Success,
      Error: colors.Error,
      Info: colors.Info,
      Warning: colors.Warning,
    },
  },
  breakpoints: customBreakpoints,
  components: {
    MuiButton: {
      variants: [
        {
          props: { variant: "login" },
          style: {
            color: colors.White,
            textAlign: "center",
            fontFamily: jakartaSans.style.fontFamily,
            fontSize: 18,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: "177.778% ",
            textTransform: "capitalize",
            opacity: 0.9,
            height: "100%",
            width: "100%",
            maxHeight: "48px",
            maxWidth: "426px",
            aspectRatio: 409 / 64,
            borderRadius: "12px",
            background: colors.PurpleEmperor,
            ":hover": {
              transition: "background 5s ease-in",
              opacity: 1,
            },
          },
        },
        {
          props: { variant: "outlined" },
          style: {
            color: colors.White,
            textAlign: "center",
            fontFamily: jakartaSans.style.fontFamily,
            fontSize: 18,
            fontStyle: "normal",
            fontWeight: 500,
            lineHeight: "177.778% ",
            textTransform: "capitalize",
            opacity: 1,
            height: "100%",
            width: "100%",
            maxHeight: "48px",
            maxWidth: "426px",
            aspectRatio: 409 / 64,
            background: "transparent",
            border: `1px solid ${colors.CarolinaBlue}`,
            ":hover": {
              transition: "background 5s ease-in",
              opacity: 1,
              border: `1px solid ${colors.PurpleEmperor}`,
            },
          },
        },
      ],
      styleOverrides: {
        root: ({ ownerState }) => ({
          // backgroundColor: colors.BondiBlue,
          // color: colors.White,
          height: "40px",
          maxWidth: "374px",
          minWidth: "173px",
          "&:hover": {
            // backgroundColor: colors.SeaGreen,
          },
          ...(ownerState.size === "large" && {
            fontFamily: jakartaSans.style.fontFamily,
            fontSize: "18px",
            fontWeight: 800,
            lineHeight: "155.556%",
          }),
          ...(ownerState.size === "medium" && {
            fontFamily: jakartaSans.style.fontFamily,
            fontSize: "16px",
            fontWeight: 800,
            lineHeight: "150%",
          }),
          ...(ownerState.size === "small" && {
            fontFamily: jakartaSans.style.fontFamily,
            fontSize: "13px",
            fontWeight: 800,
            lineHeight: "184.615%",
            letterSpacing: "1.885px",
          }),
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontFamily: jakartaSans.style.fontFamily,
          fontSize: "13px",
          fontWeight: 400,
          lineHeight: "20px",
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          padding: "0px",
          "& fieldset": { border: "none" },
          border: `1px solid ${colors.ObsidianShard}`,
          borderRadius: "8px",
          "&:-webkit-autofill": {
            WebkitBoxShadow: "0 0 0 1000px white inset", // Ensures autofill does not apply a background color
            WebkitTextFillColor: colors.White, // Ensures the text color stays white in autofill mode
          },
          "& input::placeholder": {
            color: colors.White,
            opacity: 0.5,
            fontSize: "14px",
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        colorPrimary: {
          color: colors.CongressionalNavy,
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          color: colors.White,
          fontWeight: 500,
          fontSize: "14px",
          lineHeight: "182%",
          "& :-webkit-autofill": {
            "-webkit-box-shadow": `0 0 0 100px ${colors.White} inset`,
            "-webkit-text-fill-color": colors.Black,
          },
          "& .muiautocomplete-option": {
            padding: 0,
          },
          "&:focus": {
            border: "none",
            outline: "none",
            boxShadow: "none",
            borderRadius: "0px",
            MozBoxShadow: "none",
            WebkitBoxShadow: "none",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          border: `2px solid ${colors.White}`,
          "& .MuiInputBase-input": {
            padding: "6px 12px",
          },
          "& .MuiFormLabel-root": {
            display: "none !important",
          },
          "& .MuiInputLabel-root ": {
            display: "none !important",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.White,
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.White,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: colors.White,
          fontWeight: 500,
        },
      },
    },
    MuiUseMediaQuery: {
      defaultProps: {
        ssrMatchMedia: (query) => ({
          matches: mediaQuery.match(query, {}),
        }),
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        root: {
          margin: "0px",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          fontFamily: jakartaSans.style.fontFamily,
        },
      },

      variants: [
        {
          props: { variant: "standard" },
          style: {
            width: "100%",
            "& .MuiInputBase-root": {
              paddingLeft: "20px",
              paddingRight: "20px",
              borderRadius: "12px",
              border: `1px solid ${colors.ObsidianShard}`,
              maxWidth: "492px",
              aspectRatio: 409 / 64,
              "&:hover": {
                border: `1px solid ${colors.ParakeetBlue}`,
              },
            },
          },
        },
        {
          props: { variant: "outlined" },
          style: {
            width: "100%",
            color: colors.White,
            "& .MuiInputBase-root": {
              borderRadius: "8px",
              border: `1px solid ${colors.CarolinaBlue}`,
              transition: "ease border",
              "&:hover": {
                borderRadius: "8px",
                border: `1px solid ${colors.PurpleEmperor}`,
              },
            },
            "& .MuiInputLabel-root": {
              color: colors.White,
            },
            "& .MuiInputBase-input::placeholder": {
              color: colors.White,
            },
            "& .MuiInputBase-input": {
              padding: "8px 12px",
              color: colors.White,
            },
          },
        },
      ],
    },
    MuiTabs: {
      variants: [
        {
          props: { variant: "standard" },
          style: {
            "& .MuiTabs-indicator": {
              display: "none",
            },
            "& .MuiTab-root": {
              height: "34px !important",
            },
            "& .Mui-selected": {
              backgroundColor: colors.ObsidianShard,
              height: "34px",
            },
            "& .MuiButtonBase-root": {
              borderRadius: "8px",
              color: colors.ParakeetBlue,
            },
            "& .MuiButtonBase-root ": {
              height: "34px",
              minHeight: "34px",
              fontSize: "14px",
              fontWeight: "600",
              textTransform: "capitalize",
            },
          },
        },
        {
          props: { variant: "scrollable" },
          style: {
            "& .MuiTabs-indicator": {
              display: "none",
            },
            "& .MuiTabs-flexContainer": {
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
            },
          },
        },
      ],
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: "0.75rem",
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          padding: "1.5rem 1.5rem 0px 1.5rem",
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: "0 1.5rem",
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: "0 1.5rem 1.5rem 1.5rem",
        },
      },
    },

    MuiSelect: {
      styleOverrides: {
        root: {
          padding: "0px",
          border: `1px solid ${colors.CarolinaBlue}`,
          color: colors.White,
          transition: "ease border",
          "&:hover": {
            borderRadius: "8px",
            border: `1px solid ${colors.PurpleEmperor}`,
          },
          "& .MuiFormLabel-root, & .MuiInputLabel-root": {
            display: "none !important",
          },
          "& .MuiFormControl-root": {
            margin: "0px",
          },
        },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: colors.Black,
          "&:hover": {
            backgroundColor: colors.Solitude,
            color: colors.ParakeetBlue,
          },
          "&.Mui-selected": {
            backgroundColor: colors.CongressionalNavy,
            color: colors.White,
            "&.Mui-focusVisible": {
              backgroundColor: colors.CongressionalNavy,
              color: colors.White,
            },
            "&:hover": {
              backgroundColor: colors.Solitude,
              color: colors.ParakeetBlue,
            },
          },
        },
      },
    },
    MuiStepper: {
      styleOverrides: {
        root: {
          fontFamily: jakartaSans.style.fontFamily,
        },
      },
    },
  },
};

const theme = createTheme(themeOptions);

export default theme;
