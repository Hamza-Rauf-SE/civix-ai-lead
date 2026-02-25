import theme from "@/styles/theme";
import { useMediaQuery } from "@mui/material";

const useMedia = () => {
  const isSM = useMediaQuery(theme.breakpoints.down("sm"), {
    noSsr: true,
  });
  const isSSM = useMediaQuery(theme.breakpoints.down("ssm"), {
    noSsr: true,
  });
  const isXL = useMediaQuery(theme.breakpoints.down("xl"), {
    noSsr: true,
  });
  const isXSM = useMediaQuery(theme.breakpoints.down("xsm"), {
    noSsr: true,
  });
  const isLG = useMediaQuery(theme.breakpoints.down("lg"), {
    noSsr: true,
  });
  const isXLG = useMediaQuery(theme.breakpoints.down("xlg"), {
    noSsr: true,
  });
  const isXMD = useMediaQuery(theme.breakpoints.down("xmd"), {
    noSsr: true,
  });

  const isMD = useMediaQuery(theme.breakpoints.down("md"), {
    noSsr: true,
  });
  const isXXL = useMediaQuery(theme.breakpoints.down("xxl"), {
    noSsr: true,
  });

  const isScreen_567 = useMediaQuery(theme.breakpoints.down("screen_567"), {
    noSsr: true,
  });
  const isScreen_654 = useMediaQuery(theme.breakpoints.down("screen_654"), {
    noSsr: true,
  });

  const isLMD = useMediaQuery(theme.breakpoints.down("lmd"), {
    noSsr: true,
  });
  const is654 = useMediaQuery(theme.breakpoints.down("screen_654"), {
    noSsr: true,
  });
  const isScreen1380 = useMediaQuery(theme.breakpoints.down("screen_1380"), {
    noSsr: true,
  });

  return {
    isSM,
    isXL,
    isXSM,
    isLG,
    isXMD,
    isMD,
    is654,
    isXLG,
    isLMD,
    isXXL,
    isSSM,
    isScreen_654,
    isScreen_567,
    isScreen1380,
  };
};

export default useMedia;
