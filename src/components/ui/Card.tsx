import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  hover = false 
}) => {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -2 } : undefined}
      className={`
        bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl 
        shadow-lg hover:shadow-purple-500/10 transition-all duration-200
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
};