import colors from "@/styles/Colors";
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  progress: number;
  color: string;
}

const MetricCard = ({ title, subtitle, progress }: MetricCardProps) => (
  <Card
    sx={{
      backgroundColor: "#1a1b3e",
      color: "#fff",
      borderRadius: 3,
      minHeight: 159,
    }}
  >
    <CardContent sx={{ p: 3 }}>
      {/* <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
        {value}
      </Typography> */}
      <Typography variant="body2" sx={{ color: colors.White, mb: 2 }}>
        {title}
      </Typography>
      {progress && (
        <Box sx={{ mt: 2 }}>
          <Box sx={{ position: "relative", display: "inline-flex" }}>
            <CircularProgress
              variant="determinate"
              value={progress}
              size={60}
              thickness={4.3}
              sx={{
                borderRadius: 9999,
                "&.MuiCircularProgress-root": {
                  color: colors.RichBlack,
                  backgroundColor: "transparent",
                },
              }}
            />
            <Box
              sx={{
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                position: "absolute",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "transparent",
              }}
            >
              <Typography
                fontWeight={600}
                fontSize={15}
                variant="caption"
                component="div"
                sx={{ color: colors.ParakeetBlue }}
              >{`${Math.round(progress)}%`}</Typography>
            </Box>
          </Box>
        </Box>
      )}
      {subtitle && (
        <Typography variant="caption" sx={{ color: "#9CA3AF" }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

export default MetricCard;
