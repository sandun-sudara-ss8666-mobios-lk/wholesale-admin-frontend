import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader } from '@mui/material';
import { useTheme } from '@mui/material';
import PropTypes from 'prop-types';

const UserOverviewChart = ({ totalVendors, totalUsers }) => {
  const vendorsCount = Number(totalVendors);
  const usersCount = Number(totalUsers);
  const theme = useTheme();
  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main
  ];
  
  const data = [
    { name: "Customer", value: usersCount },
    { name: "Vendor", value: vendorsCount },
  ];

  return (
    <Card sx={{ maxWidth: 400, margin: 'auto' }}>
      <CardHeader title="User Overview" />
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={60}
              fill="#8884d8"
              paddingAngle={5}
              label
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
UserOverviewChart.propTypes = {
  totalVendors: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  totalUsers: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default UserOverviewChart;

