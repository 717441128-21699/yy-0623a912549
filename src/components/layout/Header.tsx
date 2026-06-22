import React from 'react';
import { Bell, Search, Eye, EyeOff, User, Settings } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/utils';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { showDesensitized, toggleDesensitized, getUnreadWarningCount } = useAppStore();
  const unreadCount = getUnreadWarningCount();
  
  return (
    <header className="h-16 bg-dark-700/80 backdrop-blur-sm border-b border-dark-500 flex items-center justify-between px-6 flex-shrink-0">
      <div>
        <h2 className="text-white font-semibold text-lg">{title}</h2>
        {subtitle && <p className="text-dark-300 text-sm mt-0.5">{subtitle}</p>}
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300" />
          <input
            type="text"
            placeholder="搜索线索..."
            className="w-64 h-9 pl-10 pr-4 bg-dark-600 border border-dark-500 rounded-lg text-sm text-white placeholder-dark-300 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30 transition-all"
          />
        </div>
        
        <button
          onClick={toggleDesensitized}
          className={cn(
            'flex items-center gap-2 px-3 h-9 rounded-lg text-sm transition-all',
            showDesensitized
              ? 'bg-warning-500/10 text-warning-500 border border-warning-500/30'
              : 'bg-dark-600 text-dark-200 border border-dark-500 hover:border-dark-400'
          )}
          title={showDesensitized ? '脱敏模式' : '明文模式'}
        >
          {showDesensitized ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span className="hidden sm:inline">{showDesensitized ? '脱敏中' : '已明文'}</span>
        </button>
        
        <button className="relative p-2 rounded-lg bg-dark-600 text-dark-200 hover:bg-dark-500 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-medium rounded-full bg-danger-500 text-white">
              {unreadCount}
            </span>
          )}
        </button>
        
        <div className="h-6 w-px bg-dark-500" />
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-white text-sm font-medium">管理员</p>
            <p className="text-dark-300 text-xs">admin@hospital.com</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
