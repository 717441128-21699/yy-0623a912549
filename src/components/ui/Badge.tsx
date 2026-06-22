import React from 'react';
import { cn } from '@/utils';
import { duplicateTypeNames, duplicateTypeColors, channelNames, channelColors, statusNames } from '@/types';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'purple';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  size?: 'sm' | 'md';
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className, size = 'sm' }) => {
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-dark-500 text-dark-200 border-dark-400',
    primary: 'bg-primary-500/15 text-primary-400 border-primary-500/30',
    success: 'bg-success-500/15 text-success-500 border-success-500/30',
    warning: 'bg-warning-500/15 text-warning-500 border-warning-500/30',
    danger: 'bg-danger-500/15 text-danger-500 border-danger-500/30',
    purple: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  };
  
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };
  
  return (
    <span className={cn('inline-flex items-center font-medium border rounded-full', variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
};

interface DuplicateTypeBadgeProps {
  type: string;
  className?: string;
}

export const DuplicateTypeBadge: React.FC<DuplicateTypeBadgeProps> = ({ type, className }) => {
  const color = duplicateTypeColors[type as keyof typeof duplicateTypeColors] || '#86909C';
  const name = duplicateTypeNames[type as keyof typeof duplicateTypeNames] || type;
  
  return (
    <span 
      className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full', className)}
      style={{ backgroundColor: `${color}15`, color, border: `1px solid ${color}30` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
};

interface ChannelBadgeProps {
  channel: string;
  className?: string;
}

export const ChannelBadge: React.FC<ChannelBadgeProps> = ({ channel, className }) => {
  const color = channelColors[channel as keyof typeof channelColors] || '#86909C';
  const name = channelNames[channel as keyof typeof channelNames] || channel;
  
  return (
    <span 
      className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full', className)}
      style={{ backgroundColor: `${color}20`, color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const statusConfig: Record<string, { variant: BadgeVariant; label: string }> = {
    pending: { variant: 'warning', label: '待处理' },
    valid: { variant: 'success', label: '有效线索' },
    duplicate: { variant: 'danger', label: '重复线索' },
    merged: { variant: 'primary', label: '已合并' },
    rejected: { variant: 'default', label: '已驳回' },
    active: { variant: 'success', label: '正常' },
    transferred: { variant: 'primary', label: '已转移' },
    conflict: { variant: 'danger', label: '冲突' },
    resolved: { variant: 'success', label: '已处理' },
  };
  
  const config = statusConfig[status] || { variant: 'default', label: status };
  
  return <Badge variant={config.variant} className={className}>{config.label}</Badge>;
};

interface PriorityBadgeProps {
  priority: 'high' | 'medium' | 'low';
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
  const priorityConfig = {
    high: { variant: 'danger' as BadgeVariant, label: '高优先级' },
    medium: { variant: 'warning' as BadgeVariant, label: '中优先级' },
    low: { variant: 'default' as BadgeVariant, label: '低优先级' },
  };
  
  const config = priorityConfig[priority];
  
  return <Badge variant={config.variant} className={className}>{config.label}</Badge>;
};

export default Badge;
