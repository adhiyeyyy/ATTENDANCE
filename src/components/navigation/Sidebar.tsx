import React from 'react';
import { motion } from 'framer-motion';
import { 
  Home, 
  Users, 
  Calendar, 
  BarChart3, 
  Settings,
  UserCheck,
  Camera,
  Shield
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navigation = [
  { id: 'dashboard', name: 'Dashboard', icon: Home },
  { id: 'attendance', name: 'Mark Attendance', icon: UserCheck },
  { id: 'sessions', name: 'Sessions', icon: Calendar },
  { id: 'students', name: 'Students', icon: Users },
  { id: 'analytics', name: 'Analytics', icon: BarChart3 },
  { id: 'face-setup', name: 'Face Setup', icon: Camera },
  { id: 'settings', name: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-64 bg-gray-900/50 backdrop-blur-sm border-r border-gray-800 h-full"
    >
      <div className="p-6">
        <nav className="space-y-2">
          {navigation.map((item, index) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => onTabChange(item.id)}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left
                  transition-all duration-200 group
                  ${isActive 
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-600/30' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'group-hover:text-white'}`} />
                <span className="font-medium">{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-auto w-2 h-2 bg-purple-400 rounded-full"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Security Badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-4 bg-green-600/10 border border-green-600/20 rounded-lg"
        >
          <div className="flex items-center space-x-2 text-green-400 mb-2">
            <Shield className="w-4 h-4" />
            <span className="text-sm font-medium">Security Status</span>
          </div>
          <p className="text-xs text-green-300">
            All data encrypted and GDPR compliant
          </p>
        </motion.div>
      </div>
    </motion.aside>
  );
};