import React from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Camera, 
  QrCode, 
  Smartphone 
} from 'lucide-react';
import { Card } from '../ui/Card';

const mockActivities = [
  {
    id: '1',
    user: 'John Doe',
    action: 'marked attendance',
    method: 'facial',
    time: '2 minutes ago',
    status: 'present'
  },
  {
    id: '2',
    user: 'Jane Smith',
    action: 'marked attendance',
    method: 'qr',
    time: '5 minutes ago',
    status: 'present'
  },
  {
    id: '3',
    user: 'Mike Johnson',
    action: 'marked attendance',
    method: 'manual',
    time: '8 minutes ago',
    status: 'late'
  },
  {
    id: '4',
    user: 'Sarah Wilson',
    action: 'attendance reminder sent',
    method: 'email',
    time: '15 minutes ago',
    status: 'absent'
  }
];

const getMethodIcon = (method: string) => {
  switch (method) {
    case 'facial':
      return <Camera className="w-4 h-4" />;
    case 'qr':
      return <QrCode className="w-4 h-4" />;
    case 'manual':
      return <Smartphone className="w-4 h-4" />;
    default:
      return <Clock className="w-4 h-4" />;
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'present':
      return <CheckCircle className="w-4 h-4 text-green-400" />;
    case 'late':
      return <Clock className="w-4 h-4 text-yellow-400" />;
    case 'absent':
      return <XCircle className="w-4 h-4 text-red-400" />;
    default:
      return <Clock className="w-4 h-4 text-gray-400" />;
  }
};

export const RecentActivity: React.FC = () => {
  return (
    <Card className="p-6">
      <h3 className="text-xl font-semibold text-white mb-6">Recent Activity</h3>
      <div className="space-y-4">
        {mockActivities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center space-x-4 p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-600/20 rounded-lg">
                {getMethodIcon(activity.method)}
              </div>
              {getStatusIcon(activity.status)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">
                {activity.user}
              </p>
              <p className="text-gray-400 text-sm">
                {activity.action}
              </p>
            </div>
            <div className="text-gray-500 text-sm">
              {activity.time}
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
};