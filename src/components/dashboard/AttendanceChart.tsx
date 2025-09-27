import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Card } from '../ui/Card';

const mockData = [
  { date: '2024-01-15', present: 85, absent: 15 },
  { date: '2024-01-16', present: 92, absent: 8 },
  { date: '2024-01-17', present: 88, absent: 12 },
  { date: '2024-01-18', present: 94, absent: 6 },
  { date: '2024-01-19', present: 90, absent: 10 },
  { date: '2024-01-22', present: 87, absent: 13 },
  { date: '2024-01-23', present: 93, absent: 7 }
];

export const AttendanceChart: React.FC = () => {
  return (
    <Card className="p-6">
      <h3 className="text-xl font-semibold text-white mb-6">Attendance Trends</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mockData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              stroke="#9CA3AF"
              tick={{ fill: '#9CA3AF' }}
            />
            <YAxis 
              stroke="#9CA3AF"
              tick={{ fill: '#9CA3AF' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#F9FAFB'
              }}
            />
            <Line
              type="monotone"
              dataKey="present"
              stroke="#8B5CF6"
              strokeWidth={3}
              dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="absent"
              stroke="#EF4444"
              strokeWidth={2}
              dot={{ fill: '#EF4444', strokeWidth: 2, r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};