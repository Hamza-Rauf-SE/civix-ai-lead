import { Box, Typography } from "@mui/material";
import ComparisonChart from "../ComparisonChart/ComparisonChart";
import colors from "@/styles/Colors";

interface Props {
  title: string;
  chartType: "bar" | "pie";
  chartTitle: string;
  currentData: {
    aiValue: number;
    humanValue: number;
  };
}

const VisualizationCard = ({ currentData, title, chartType, chartTitle }: Props) => {
  return (
    <Box sx={{ backgroundColor: colors.RichBlack, borderRadius: 3, border: `1px solid ${colors.Charcoal}`, p: 2, flex: 1 }}>
      <Typography sx={{ fontSize: "18px", fontWeight: "500", color: "white", mb: 4 }}>{title}</Typography>
      <ComparisonChart
        data={[
          {
            name: "AI Assistant",
            value: currentData?.aiValue
          },
          {
            name: "Human",
            value: currentData?.humanValue
          }
        ]}
        dataKey="value"
        barColor={[colors.MajorelleBlue, colors.Success]}
        title={chartTitle}
        chartType={chartType}
      />
    </Box>
  );
};
export default VisualizationCard;
