import React from 'react';
import { ConfidenceLevel } from '../types';
import { CheckCircle2, AlertTriangle, XCircle, UserCheck } from 'lucide-react';

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  isEdited?: boolean;
  isVerified?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  level,
  showIcon = true,
  size = 'md',
  isEdited = false,
  isVerified = false,
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-xs font-bold uppercase'
      : size === 'lg'
      ? 'px-3 py-1 text-sm font-bold uppercase'
      : 'px-2.5 py-0.5 text-xs font-bold uppercase';

  if (isEdited || isVerified) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded border bg-blue-100 text-blue-800 border-blue-300 font-bold ${sizeClasses} tracking-wider`}
        id="confidence-badge-verified"
        title="This value was manually reviewed and confirmed by human (Madam Lim)"
      >
        {showIcon && <UserCheck className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
        <span>Verified</span>
      </span>
    );
  }

  let styleClasses = '';
  let Icon = CheckCircle2;

  if (level === 'High') {
    styleClasses = 'bg-green-100 text-green-700 border-green-200';
    Icon = CheckCircle2;
  } else if (level === 'Medium') {
    styleClasses = 'bg-yellow-100 text-yellow-800 border-yellow-200';
    Icon = AlertTriangle;
  } else {
    // Low
    styleClasses = 'bg-red-100 text-red-700 border-red-200';
    Icon = XCircle;
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border ${styleClasses} ${sizeClasses} tracking-wider`}
      id={`confidence-badge-${level.toLowerCase()}`}
    >
      {showIcon && <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      <span>{level}</span>
    </span>
  );
};
