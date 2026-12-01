import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { useTheme } from "@mui/material";
import PropTypes from "prop-types";

export const OrderChart = ({ data }) => {
  const theme = useTheme();

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart
        data={data}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorOrder" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor={theme.palette.primary.main}
              stopOpacity={0.1}
            />
            <stop
              offset="95%"
              stopColor={theme.palette.primary.main}
              stopOpacity={0}
            />
          </linearGradient>
          <linearGradient id="colorCompleteOrder" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor={theme.palette.secondary.main}
              stopOpacity={0.1}
            />
            <stop
              offset="95%"
              stopColor={theme.palette.secondary.main}
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
        <XAxis
          dataKey="name"
          stroke={theme.palette.text.secondary}
          fontSize={12}
          tickLine={false}
          axisLine={{ stroke: theme.palette.divider }}
        />
        <YAxis
          stroke={theme.palette.text.secondary}
          fontSize={12}
          tickLine={false}
          axisLine={{ stroke: theme.palette.divider }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 8
          }}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="Order"
          name="Order"
          stroke={theme.palette.primary.main}
          fill="url(#colorOrder)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="CompleteOrder"
          name="CompleteOrder"
          stroke={theme.palette.secondary.main}
          fill="url(#colorCompleteOrder)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

OrderChart.propTypes = {
  data: PropTypes.array.isRequired
};
