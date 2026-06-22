import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  Scale,
  Layers,
  UserCheck,
  GitBranch,
  Users,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/utils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: number;
}

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarCollapsed, toggleSidebar, getPendingDuplicateCount, getUnreadWarningCount } = useAppStore();
  
  const pendingCount = getPendingDuplicateCount();
  const warningCount = getUnreadWarningCount();
  
  const navItems: NavItem[] = [
    { id: 'dashboard', label: '工作台', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'lead-import', label: '线索导入', icon: Upload, path: '/lead-import' },
    { id: 'dedupe-rules', label: '判重规则', icon: Scale, path: '/dedupe-rules' },
    { id: 'duplicate-pool', label: '疑似重复池', icon: Layers, path: '/duplicate-pool', badge: pendingCount },
    { id: 'manual-verify', label: '人工确认', icon: UserCheck, path: '/manual-verify' },
    { id: 'channel-attribution', label: '渠道归因', icon: GitBranch, path: '/channel-attribution' },
    { id: 'assignment-records', label: '分配记录', icon: Users, path: '/assignment-records', badge: warningCount },
    { id: 'reports', label: '数据报表', icon: BarChart3, path: '/reports' },
  ];
  
  const currentPath = location.pathname;
  
  return (
    <aside
      className={cn(
        'h-screen bg-dark-700 border-r border-dark-500 flex flex-col transition-all duration-300 flex-shrink-0',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="h-16 flex items-center justify-center border-b border-dark-500 px-4">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">线索判重</h1>
              <p className="text-dark-300 text-xs">Dedupe Workbench</p>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
        )}
      </div>
      
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path || currentPath.startsWith(item.path + '/');
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => navigate(item.path)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                    isActive
                      ? 'bg-primary-500/20 text-primary-400 shadow-glow-primary/20'
                      : 'text-dark-200 hover:bg-dark-600 hover:text-white'
                  )}
                >
                  <Icon className={cn('w-5 h-5 flex-shrink-0', isActive ? 'text-primary-400' : 'text-dark-300 group-hover:text-white')} />
                  {!sidebarCollapsed && (
                    <>
                      <span className="text-sm font-medium flex-1 text-left">{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-danger-500 text-white">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {sidebarCollapsed && item.badge && item.badge > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-danger-500" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-3 border-t border-dark-500">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-dark-300 hover:bg-dark-600 hover:text-white transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm">收起菜单</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
