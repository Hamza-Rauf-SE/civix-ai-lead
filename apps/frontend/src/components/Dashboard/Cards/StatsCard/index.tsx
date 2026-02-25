import { Card, CardContent, Typography, Box } from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  trend: string;
  subtitle?: string;
}

const StatsCard = ({
  title,
  value,
  change,
  trend,
  subtitle,
}: StatsCardProps) => (
  <Card
    sx={{
      backgroundColor: "#1a1b3e",
      color: "#fff",
      borderRadius: 3,
      minHeight: 120,
    }}>
    <CardContent sx={{ p: 3 }}>
      <Typography
        variant="h4"
        sx={{ fontWeight: "bold", mb: 1 }}>
        {value}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "#9CA3AF", mb: 1 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography
          variant="caption"
          sx={{ color: "#9CA3AF", mb: 1 }}>
          {subtitle}
        </Typography>
      )}
      <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
        {trend === "up" ? (
          <TrendingUp sx={{ color: "#10B981", fontSize: 16, mr: 0.5 }} />
        ) : (
          <TrendingDown sx={{ color: "#EF4444", fontSize: 16, mr: 0.5 }} />
        )}
        <Typography
          variant="caption"
          sx={{
            color: trend === "up" ? "#10B981" : "#EF4444",
            fontWeight: "bold",
          }}>
          {change}
        </Typography>
      </Box>
    </CardContent>
  </Card>
);

export default StatsCard;
