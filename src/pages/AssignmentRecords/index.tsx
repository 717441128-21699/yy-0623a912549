import React, { useState } from 'react';
import { Users, AlertTriangle, Clock, CheckCircle, ArrowRightLeft, Search, Filter, Bell, X, UserPlus } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { maskPhone, formatDateTime, cn } from '@/utils';

const AssignmentRecords: React.FC = () => {
  const { assignmentRecords, warnings, showDesensitized, handleWarning, leads } = useAppStore();
  const [activeTab, setActiveTab] = useState<'records' | 'warnings'>('records');
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  const filteredRecords = assignmentRecords.filter(record => {
    if (filterStatus !== 'all' && record.status !== filterStatus) return false;
    if (searchText) {
      const search = searchText.toLowerCase();
      return record.leadName.toLowerCase().includes(search) || 
             record.assignee.toLowerCase().includes(search) ||
             record.leadPhone.includes(search);
    }
    return true;
  });
  
  const unhandledWarnings = warnings.filter(w => !w.handled);
  const allWarnings = warnings;
  
  const statusFilters = [
    { value: 'all', label: '全部状态' },
    { value: 'active', label: '正常跟进' },
    { value: 'transferred', label: '已转移' },
    { value: 'conflict', label: '有冲突' },
  ];
  
  const warningSeverityColors = {
    high: 'bg-danger-500/15 text-danger-500 border-danger-500/30',
    medium: 'bg-warning-500/15 text-warning-500 border-warning-500/30',
    low: 'bg-dark-500 text-dark-300 border-dark-400',
  };
  
  const warningTypeIcons = {
    duplicate_before_visit: AlertTriangle,
    assignee_conflict: Users,
    old_customer_return: Clock,
    multi_channel: ArrowRightLeft,
  };
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <Card>
        <Card.Body className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('records')}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                  activeTab === 'records'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-dark-300 hover:bg-dark-600 hover:text-white'
                )}
              >
                <Users className="w-4 h-4" />
                分配记录
              </button>
              <button
                onClick={() => setActiveTab('warnings')}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all relative',
                  activeTab === 'warnings'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-dark-300 hover:bg-dark-600 hover:text-white'
                )}
              >
                <Bell className="w-4 h-4" />
                预警中心
                {unhandledWarnings.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-medium rounded-full bg-danger-500 text-white">
                    {unhandledWarnings.length}
                  </span>
                )}
              </button>
            </div>
            
            {activeTab === 'records' && (
              <Button size="sm" icon={<UserPlus className="w-4 h-4" />}>
                批量分配
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>
      
      {activeTab === 'records' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <Card.Body>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-dark-300 text-sm">总分配数</p>
                    <p className="text-white text-2xl font-bold mt-1">{assignmentRecords.length}</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-primary-500/15 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-400" />
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-dark-300 text-sm">正常跟进</p>
                    <p className="text-success-500 text-2xl font-bold mt-1">
                      {assignmentRecords.filter(r => r.status === 'active').length}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-success-500/15 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-success-500" />
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-dark-300 text-sm">已转移</p>
                    <p className="text-warning-500 text-2xl font-bold mt-1">
                      {assignmentRecords.filter(r => r.status === 'transferred').length}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-warning-500/15 flex items-center justify-center">
                    <ArrowRightLeft className="w-5 h-5 text-warning-500" />
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-dark-300 text-sm">冲突待处理</p>
                    <p className="text-danger-500 text-2xl font-bold mt-1">
                      {assignmentRecords.filter(r => r.status === 'conflict').length}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-danger-500/15 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-danger-500" />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
          
          <Card>
            <Card.Header>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300" />
                  <input
                    type="text"
                    placeholder="搜索姓名/手机号/跟进人..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-64 h-9 pl-10 pr-4 bg-dark-600 border border-dark-500 rounded-lg text-sm text-white placeholder-dark-300 focus:outline-none focus:border-primary-500"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-dark-400" />
                  {statusFilters.map(f => (
                    <button
                      key={f.value}
                      onClick={() => setFilterStatus(f.value)}
                      className={cn(
                        'px-3 py-1.5 text-xs font-medium rounded-md transition-all',
                        filterStatus === f.value
                          ? 'bg-primary-500 text-white'
                          : 'text-dark-300 hover:text-white hover:bg-dark-600'
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </Card.Header>
            
            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-500 bg-dark-600/30">
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">客户信息</th>
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">跟进人</th>
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">分配时间</th>
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">分配人</th>
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">状态</th>
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">备注</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-500">
                    {filteredRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-dark-600/30 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                              <span className="text-white text-sm font-medium">
                                {record.leadName.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="text-white font-medium">{record.leadName}</p>
                              <p className="text-dark-400 text-sm">
                                {showDesensitized ? maskPhone(record.leadPhone) : record.leadPhone}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <p className="text-white text-sm">{record.assignee}</p>
                          {record.previousAssignee && (
                            <p className="text-dark-400 text-xs mt-0.5">
                              原：{record.previousAssignee}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-5">
                          <p className="text-dark-200 text-sm">{formatDateTime(record.assignTime)}</p>
                        </td>
                        <td className="py-4 px-5">
                          <p className="text-dark-200 text-sm">{record.assignBy}</p>
                        </td>
                        <td className="py-4 px-5">
                          <StatusBadge status={record.status} />
                        </td>
                        <td className="py-4 px-5">
                          <p className="text-dark-400 text-sm max-w-xs truncate">
                            {record.remark || '-'}
                          </p>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm">
                              转移
                            </Button>
                            <Button variant="secondary" size="sm">
                              详情
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
            
            <Card.Footer>
              <div className="flex items-center justify-between">
                <p className="text-dark-400 text-sm">
                  共 {filteredRecords.length} 条记录
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm">上一页</Button>
                  <Button variant="primary" size="sm">下一页</Button>
                </div>
              </div>
            </Card.Footer>
          </Card>
        </>
      )}
      
      {activeTab === 'warnings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">预警列表</h3>
                <p className="text-dark-300 text-xs mt-1">
                  {unhandledWarnings.length} 条待处理预警
                </p>
              </Card.Header>
              <Card.Body className="p-0">
                <div className="divide-y divide-dark-500">
                  {allWarnings.map((warning) => {
                    const Icon = warningTypeIcons[warning.type] || AlertTriangle;
                    
                    return (
                      <div key={warning.id} className="p-5 hover:bg-dark-600/30 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className={cn(
                              'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
                              warningSeverityColors[warning.severity]
                            )}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-3">
                                <h4 className="text-white font-medium">{warning.title}</h4>
                                <span className={cn(
                                  'px-2 py-0.5 text-xs font-medium rounded-full border',
                                  warningSeverityColors[warning.severity]
                                )}>
                                  {warning.severity === 'high' ? '高风险' : warning.severity === 'medium' ? '中风险' : '低风险'}
                                </span>
                                {warning.handled && (
                                  <Badge variant="success">已处理</Badge>
                                )}
                              </div>
                              <p className="text-dark-300 text-sm mt-1.5">{warning.description}</p>
                              <div className="flex items-center gap-4 mt-3">
                                <span className="text-dark-400 text-xs flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {formatDateTime(warning.createTime)}
                                </span>
                                <span className="text-dark-400 text-xs">
                                  涉及客户：{warning.leadName}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {!warning.handled ? (
                              <Button size="sm" onClick={() => handleWarning(warning.id)}>
                                标记已处理
                              </Button>
                            ) : (
                              <button
                                onClick={() => handleWarning(warning.id)}
                                className="p-2 rounded-lg text-dark-400 hover:text-white hover:bg-dark-600 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card.Body>
            </Card>
          </div>
          
          <div className="space-y-4">
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">预警类型分布</h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-4">
                  {[
                    { type: '到院前重复预警', count: 2, color: 'danger' },
                    { type: '跟进人冲突提醒', count: 1, color: 'warning' },
                    { type: '老客再次咨询', count: 3, color: 'primary' },
                    { type: '跨渠道归属提示', count: 5, color: 'success' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-dark-200 text-sm">{item.type}</span>
                      <Badge variant={item.color as any}>{item.count}条</Badge>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">快捷操作</h3>
              </Card.Header>
              <Card.Body className="space-y-3">
                <Button variant="secondary" className="w-full" icon={<CheckCircle className="w-4 h-4" />}>
                  全部标记已处理
                </Button>
                <Button variant="ghost" className="w-full" icon={<Bell className="w-4 h-4" />}>
                  预警设置
                </Button>
              </Card.Body>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentRecords;
