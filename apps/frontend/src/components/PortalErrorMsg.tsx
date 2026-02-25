"use client";
import { Box, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";

interface PortalErrorMsgProps {
  error?: string;
  centered?: boolean;
  customStyles?: React.CSSProperties;
}

const errorStyles = {
  color: "red",
  fontSize: "13px",
  fontWeight: "500",
  alignSelf: "flex-start",
  marginBottom: "4px",
  transition: "height 600ms ease-in-out",
};

const PortalErrorMsg = ({
  error,
  centered,
  customStyles,
}: PortalErrorMsgProps) => {
  const errorDivRef = useRef<HTMLDivElement>(null);
  const [ghost, setGhost] = useState(() => error);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (error) {
      setGhost(error);
    }
  }, [error]);

  useEffect(() => {
    if (errorDivRef.current) {
      if (error) {
        setHeight(errorDivRef.current.scrollHeight);
      } else {
        setHeight(0);
      }
    }
  }, [error, ghost]);

  return (
    <Box
      ref={errorDivRef}
      sx={{
        ...errorStyles,
        height: height,
        alignSelf: centered ? "center" : "flex-start",
        width: centered ? "100%" : "auto",
        textAlign: centered ? "center" : "left",
        ...customStyles,
      }}
      overflow={"hidden"}>
      <Typography variant="bodyS">{error || ghost}</Typography>
    </Box>
  );
};

export default PortalErrorMsg;
