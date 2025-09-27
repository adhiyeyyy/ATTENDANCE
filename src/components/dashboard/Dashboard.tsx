import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  Calendar,
  BarChart3 
} from 'lucide-react';
import { StatsCard } from './StatsCard';
import { AttendanceChart } from './AttendanceChart';
import { RecentActivity } from './RecentActivity';

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">
          Welcome back! Here's your attendance overview.
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatsCard
          title="Total Students"
          value="124"
          change={12}
          icon={Users}
          color="purple"
        />
        <StatsCard
          title="Present Today"
          value="98"
          change={5}
          icon={UserCheck}
          color="green"
        />
        <StatsCard
          title="Absent Today"
          value="26"
          change={-15}
          icon={UserX}
          color="red"
        />
        <StatsCard
          title="Average Rate"
          value="89%"
          change={3}
          icon={BarChart3}
          color="blue"
        />
      </motion.div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AttendanceChart />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <RecentActivity />
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-600/30 rounded-xl p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Today's Session
            </h3>
            <p className="text-gray-400">
              Computer Science 101 - Room 204
            </p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-300">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>9:00 AM - 11:00 AM</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>January 25, 2024</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 font-medium">Live Session</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};