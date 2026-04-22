import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const BookingHistoryChart = ({ data }) => (
  <div>
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis 
          dataKey="date" 
          axisLine={false} 
          tickLine={false}
        />
        <YAxis 
          axisLine={false} 
          tickLine={false}
          label={{ value: '₹ Amount', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip 
          contentStyle={{
            borderRadius: '12px',
            border: 'none',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
          }}
          formatter={(value) => `₹${value}`}
        />
        <Legend 
          wrapperStyle={{ paddingTop: '20px' }}
          iconType="line"
        />
        <Line 
          type="monotone" 
          dataKey="amount" 
          stroke="#3B82F6" 
          strokeWidth={2.5}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
          name="Gross Revenue"
        />
        <Line 
          type="monotone" 
          dataKey="refunds" 
          stroke="#EF4444" 
          strokeWidth={2.5}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
          name="Refunds"
        />
        <Line 
          type="monotone" 
          dataKey="netAmount" 
          stroke="#22C55E" 
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
          name="Net Revenue"
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export default BookingHistoryChart;
