
import React from 'react';
import { WarningIcon, InfoIcon } from './IconComponents';

interface AlertProps {
  type: 'warning' | 'info';
  title: string;
  message: string;
  className?: string;
}

const alertConfig = {
  warning: {
    icon: WarningIcon,
    bgColor: 'bg-red-900/50',
    borderColor: 'border-red-500/50',
    iconColor: 'text-red-400',
    titleColor: 'text-red-300',
  },
  info: {
    icon: InfoIcon,
    bgColor: 'bg-blue-900/50',
    borderColor: 'border-blue-500/50',
    iconColor: 'text-blue-400',
    titleColor: 'text-blue-300',
  },
};

const Alert: React.FC<AlertProps> = ({ type, title, message, className = '' }) => {
  const config = alertConfig[type];
  const Icon = config.icon;

  return (
    <div className={`p-4 border rounded-lg ${config.bgColor} ${config.borderColor} ${className}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={`h-5 w-5 ${config.iconColor}`} aria-hidden="true" />
        </div>
        <div className="ml-3">
          <h3 className={`text-sm font-medium ${config.titleColor}`}>{title}</h3>
          <div className="mt-2 text-sm text-gray-300">
            <p>{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Alert;
