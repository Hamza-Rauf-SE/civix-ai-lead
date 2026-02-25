/* eslint-disable @typescript-eslint/no-explicit-any */
import colors from "@/styles/Colors";
import { Box, Typography } from "@mui/material";
import React from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

type ChartType = "bar" | "pie";
interface ComparisonChartProps {
  data: Array<{
    name: string;
    value: number;
  }>;
  dataKey: string;
  barColor: string[];
  title: string;
  chartType?: ChartType;
  valueFormatter?: (value: number) => string;
}
const ComparisonChart: React.FC<ComparisonChartProps> = ({ data, dataKey, barColor, title, chartType = "bar", valueFormatter = (value) => value.toLocaleString() }) => {
  const CustomTooltip = ({ active, payload }: { active?: any; payload?: any }) => {
    if (active && payload && payload.length) {
      const { name, "AI Assistant": ai, Human: human } = payload[0].payload;

      if (ai !== undefined && human !== undefined) {
        return (
          <Box sx={{ background: colors.RichBlack, p: 2, border: `1px solid ${colors.Ceramics}`, borderRadius: 3 }}>
            <Typography sx={{ fontSize: "12px", fontWeight: "500" }}>{name}</Typography>
            <Typography sx={{ fontSize: "12px", color: colors.Mischka }}>
              {title}:{" "}
              <span style={{ fontWeight: 600 }}>
                {valueFormatter(ai)} (AI) / {valueFormatter(human)} (Human)
              </span>
            </Typography>
          </Box>
        );
      } else {
        return (
          <Box sx={{ background: colors.RichBlack, p: 2, border: `1px solid ${colors.Ceramics}`, borderRadius: 3 }}>
            <Typography sx={{ fontSize: "12px", fontWeight: "500" }}>{name}</Typography>
            <Typography sx={{ fontSize: "12px", color: colors.Mischka }}>
              {title}: <span style={{ fontWeight: 600 }}>{valueFormatter(payload[0].value)}</span>
            </Typography>
          </Box>
        );
      }
    }
    return null;
  };

  const processedData =
    chartType === "bar"
      ? [
          {
            name: "Comparison",
            "AI Assistant": data.find((item) => item.name === "AI Assistant")?.value || 0,
            Human: data.find((item) => item.name === "Human")?.value || 0
          }
        ]
      : data;

  const renderChart = () => {
    switch (chartType) {
      case "bar":
        return (
          <BarChart
            data={processedData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5
            }}
          >
            <CartesianGrid strokeDasharray="5 5" vertical={false} stroke={colors.Mischka} />
            <XAxis dataKey="name" stroke={colors.Mischka} />
            <YAxis tickFormatter={valueFormatter} stroke={colors.Mischka} />
            <Tooltip cursor={{ fill: "transparent" }} content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="AI Assistant" name="AI Assistant" fill={colors.MajorelleBlue} radius={[4, 4, 0, 0]} barSize={40} />
            <Bar dataKey="Human" name="Human" fill={colors.Success} radius={[4, 4, 0, 0]} barSize={40} />
          </BarChart>
        );

      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill={colors.MajorelleBlue}
              dataKey={dataKey}
              nameKey="name"
              label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={barColor[index % barColor.length]} />
              ))}
            </Pie>
            <Tooltip formatter={valueFormatter} content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{
                color: "#FFFFFF"
              }}
            />
          </PieChart>
        );
      default:
        return null;
    }
  };
  return (
    <Box
      sx={{
        height: 300,
        width: "100%",
        color: "white"
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        {renderChart() || <></>}
      </ResponsiveContainer>
    </Box>
  );
};

export default ComparisonChart;
