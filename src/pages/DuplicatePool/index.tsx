import React, { useState } from 'react';
import { Layers, Filter, Search, ChevronDown, Eye, Users, Clock, AlertCircle } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { DuplicateTypeBadge, ChannelBadge, PriorityBadge, StatusBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { maskPhone, formatDateTime, cn } from '@/utils';
import { DuplicateType, PriorityLevel } from '@/types';

const DuplicatePool: React.FC = () => {
  const { duplicateGroups, showDesensitized, setSelectedDuplicateGroup } = useAppStore();
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchText, setSearchText] = useState('');
  
  const filteredGroups = duplicateGroups.filter(group => {
    if (filterType !== 'all' && group.duplicateType !== filterType) return false;
    if (filterPriority !== 'all' && group.priority !== filterPriority) return false;
    if (filterStatus !== 'all' && group.status !== filterStatus) return false;
    if (searchText) {
      const search = searchText.toLowerCase();
      const matchPhone = group.leads.some(l => l.phone.includes(search));
      const matchName = group.leads.some(l => l.name.toLowerCase().includes(search));
      if (!matchPhone && !matchName) return false;
    }
    return true;
  });
  
  const typeFilters = [
    { value: 'all', label: '全部类型' },
    { value: 'exact', label: '完全重复' },
    { value: 'phone_similar', label: '手机号近似' },
    { value: 'multi_channel', label: '同人多渠道' },
    { value: 'old_customer', label: '老客再咨询' },
  ];
  
  const priorityFilters = [
    { value: 'all', label: '全部优先级' },
    { value: 'high', label: '高优先级' },
    { value: 'medium', label: '中优先级' },
    { value: 'low', label: '低优先级' },
  ];
  
  const stats = {
    total: duplicateGroups.length,
    pending: duplicateGroups.filter(g => g.status === 'pending').length,
    resolved: duplicateGroups.filter(g => g.status === 'resolved').length,
    highPriority: duplicateGroups.filter(g => g.priority === 'high' && g.status === 'pending').length,
  };
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-300 text-sm">重复组总数</p>
                <p className="text-white text-2xl font-bold mt-1">{stats.total}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <Layers className="w-5 h-5 text-primary-400" />
              </div>
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-300 text-sm">待处理</p>
                <p className="text-warning-500 text-2xl font-bold mt-1">{stats.pending}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-warning-500/15 flex items-center justify-center">
                <Clock className="w-5 h-5 text-warning-500" />
              </div>
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-300 text-sm">已处理</p>
                <p className="text-success-500 text-2xl font-bold mt-1">{stats.resolved}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-success-500/15 flex items-center justify-center">
                <CheckIcon className="w-5 h-5 text-success-500" />
              </div>
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-300 text-sm">高优先级</p>
                <p className="text-danger-500 text-2xl font-bold mt-1">{stats.highPriority}</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-danger-500/15 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-danger-500" />
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
      
      <Card>
        <Card.Header>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300" />
                <input
                  type="text"
                  placeholder="搜索手机号/姓名..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-64 h-9 pl-10 pr-4 bg-dark-600 border border-dark-500 rounded-lg text-sm text-white placeholder-dark-300 focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-dark-600 rounded-lg p-1">
                {typeFilters.map(f => (
                  <button
                    key={f.value}
                    onClick={() => setFilterType(f.value)}
                    className={cn(
                      'px-3 py-1.5 text-xs font-medium rounded-md transition-all',
                      filterType === f.value
                        ? 'bg-primary-500 text-white'
                        : 'text-dark-300 hover:text-white'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card.Header>
        
        <Card.Body className="p-0">
          <div className="divide-y divide-dark-500">
            {filteredGroups.map((group) => (
              <div 
                key={group.id} 
                className="p-5 hover:bg-dark-600/30 transition-colors cursor-pointer"
                onClick={() => setSelectedDuplicateGroup(group)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                      group.priority === 'high' ? 'bg-danger-500/15' :
                      group.priority === 'medium' ? 'bg-warning-500/15' : 'bg-dark-600'
                    )}>
                      <Users className={cn(
                        'w-6 h-6',
                        group.priority === 'high' ? 'text-danger-500' :
                        group.priority === 'medium' ? 'text-warning-500' : 'text-dark-300'
                      )} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h4 className="text-white font-medium">
                          {group.leads[0]?.name || '未知用户'}
                        </h4>
                        <DuplicateTypeBadge type={group.duplicateType} />
                        <PriorityBadge priority={group.priority} />
                        <StatusBadge status={group.status} />
                      </div>
                      
                      <p className="text-dark-400 text-sm mt-1.5">
                        {showDesensitized ? maskPhone(group.leads[0]?.phone || '') : group.leads[0]?.phone}
                        {' · '}
                        共 {group.leads.length} 条重复线索
                        {' · '}
                        相似度 {group.similarityScore}%
                      </p>
                      
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        {group.leads.map((lead, i) => (
                          <ChannelBadge key={i} channel={lead.channel} />
                        ))}
                      </div>
                      
                      {group.leads.length > 0 && (
                        <div className="mt-4 p-3 rounded-lg bg-dark-700/50">
                          <div className="text-xs text-dark-400 mb-2">线索对比</div>
                          <div className="grid gap-2">
                            {group.leads.slice(0, 3).map((lead, i) => (
                              <div key={i} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-3">
                                  <span className="text-dark-300">
                                    {showDesensitized ? maskPhone(lead.phone) : lead.phone}
                                  </span>
                                  <ChannelBadge channel={lead.channel} />
                                </div>
                                <span className="text-dark-400 text-xs">
                                  {formatDateTime(lead.createTime)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-dark-400 text-xs">发现时间</p>
                      <p className="text-dark-200 text-sm mt-0.5">
                        {formatDateTime(group.createTime)}
                      </p>
                    </div>
                    <button className="p-2 rounded-lg bg-dark-600 text-dark-300 hover:bg-dark-500 hover:text-white transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {filteredGroups.length === 0 && (
            <div className="py-12 text-center">
              <Layers className="w-12 h-12 text-dark-500 mx-auto mb-3" />
              <p className="text-dark-400">暂无符合条件的重复线索</p>
            </div>
          )}
        </Card.Body>
        
        <Card.Footer>
          <div className="flex items-center justify-between">
            <p className="text-dark-400 text-sm">
              共 {filteredGroups.length} 条记录
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm">上一页</Button>
              <Button variant="primary" size="sm">下一页</Button>
            </div>
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

function CheckIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

export default DuplicatePool;
