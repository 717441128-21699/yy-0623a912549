import React, { useState } from 'react';
import { UserCheck, Check, X, Merge, AlertTriangle, ChevronLeft, ChevronRight, Phone, MapPin, Calendar, User, Briefcase, DollarSign, MessageSquare } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { DuplicateTypeBadge, ChannelBadge, StatusBadge, PriorityBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { maskPhone, maskWechat, formatDateTime, cn } from '@/utils';

const ManualVerify: React.FC = () => {
  const { duplicateGroups, showDesensitized, resolveDuplicateGroup } = useAppStore();
  const pendingGroups = duplicateGroups.filter(g => g.status === 'pending');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mergeRemark, setMergeRemark] = useState('');
  const [selectedPrimary, setSelectedPrimary] = useState<string>('');
  
  const currentGroup = pendingGroups[currentIndex];
  
  const handleResolve = (resolution: string) => {
    if (!currentGroup) return;
    
    const primaryId = resolution === 'merge' || resolution === 'keep_latest'
      ? (selectedPrimary || currentGroup.leads[0]?.id)
      : currentGroup.leads[0]?.id;
    
    resolveDuplicateGroup(currentGroup.id, resolution, primaryId);
    
    if (currentIndex < pendingGroups.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
    setMergeRemark('');
    setSelectedPrimary('');
  };
  
  if (pendingGroups.length === 0) {
    return (
      <div className="p-6 animate-fade-in">
        <Card>
          <Card.Body className="py-16 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success-500/10 flex items-center justify-center">
              <Check className="w-10 h-10 text-success-500" />
            </div>
            <h3 className="text-white text-xl font-bold mb-2">全部处理完成</h3>
            <p className="text-dark-300 mb-6">所有待确认的重复线索都已处理完毕</p>
            <Button variant="secondary">返回重复池</Button>
          </Card.Body>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">人工确认</h3>
                <p className="text-dark-300 text-xs mt-1">
                  第 {currentIndex + 1} / {pendingGroups.length} 条待确认
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<ChevronLeft className="w-4 h-4" />}
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(currentIndex - 1)}
              >
                上一条
              </Button>
              <Button
                size="sm"
                icon={<ChevronRight className="w-4 h-4" />}
                disabled={currentIndex === pendingGroups.length - 1}
                onClick={() => setCurrentIndex(currentIndex + 1)}
              >
                下一条
              </Button>
            </div>
          </div>
        </Card.Header>
      </Card>
      
      {currentGroup && (
        <>
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <DuplicateTypeBadge type={currentGroup.duplicateType} />
                  <PriorityBadge priority={currentGroup.priority} />
                  <span className="text-dark-400 text-sm">
                    相似度 <span className="text-white font-medium">{currentGroup.similarityScore}%</span>
                  </span>
                </div>
                <span className="text-dark-400 text-sm">
                  发现时间：{formatDateTime(currentGroup.createTime)}
                </span>
              </div>
            </Card.Header>
            
            <Card.Body>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentGroup.leads.map((lead, index) => (
                  <div
                    key={lead.id}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-all cursor-pointer',
                      selectedPrimary === lead.id
                        ? 'border-primary-500 bg-primary-500/10'
                        : 'border-dark-500 bg-dark-600/30 hover:border-dark-400'
                    )}
                    onClick={() => setSelectedPrimary(lead.id)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <ChannelBadge channel={lead.channel} />
                      {selectedPrimary === lead.id && (
                        <Badge variant="primary">设为主线索</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="text-white font-medium">{lead.name}</h4>
                        <p className="text-dark-400 text-sm">
                          {showDesensitized ? maskPhone(lead.phone) : lead.phone}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <MessageSquare className="w-4 h-4 text-dark-400" />
                        <span className="text-dark-300">微信：</span>
                        <span className="text-dark-200">
                          {lead.wechatId ? (showDesensitized ? maskWechat(lead.wechatId) : lead.wechatId) : '-'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-dark-400" />
                        <span className="text-dark-300">城市：</span>
                        <span className="text-dark-200">{lead.city}</span>
                      </div>
                      <div className="flex items-start gap-2 text-sm">
                        <Briefcase className="w-4 h-4 text-dark-400 mt-0.5" />
                        <span className="text-dark-300">项目：</span>
                        <span className="text-dark-200">{lead.projectIntent.join('、')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-dark-400" />
                        <span className="text-dark-300">提交：</span>
                        <span className="text-dark-200">{formatDateTime(lead.createTime)}</span>
                      </div>
                      {lead.assignee && (
                        <div className="flex items-center gap-2 text-sm">
                          <User className="w-4 h-4 text-dark-400" />
                          <span className="text-dark-300">跟进人：</span>
                          <span className="text-dark-200">{lead.assignee}</span>
                        </div>
                      )}
                    </div>
                    
                    {lead.isOldCustomer && (
                      <div className="mt-3 pt-3 border-t border-dark-500">
                        <Badge variant="warning">老客户</Badge>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <Card.Header>
                <h3 className="text-white font-semibold">合并备注</h3>
                <p className="text-dark-300 text-xs mt-1">记录合并原因和相关说明</p>
              </Card.Header>
              <Card.Body>
                <textarea
                  value={mergeRemark}
                  onChange={(e) => setMergeRemark(e.target.value)}
                  placeholder="请输入合并备注说明..."
                  className="w-full h-32 p-3 bg-dark-600 border border-dark-500 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500 resize-none"
                />
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">渠道归属提示</h3>
                <p className="text-dark-300 text-xs mt-1">系统建议的渠道归属</p>
              </Card.Header>
              <Card.Body>
                <div className="space-y-4">
                  <div className="p-3 rounded-lg bg-warning-500/10 border border-warning-500/20">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-warning-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-warning-500 text-sm font-medium">跨渠道留资</p>
                        <p className="text-dark-300 text-xs mt-1">
                          该用户在 {currentGroup.leads.length} 个渠道留下信息
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-dark-400 text-xs mb-2">首次来源</p>
                    <ChannelBadge channel={currentGroup.leads[0]?.channel || 'other'} />
                  </div>
                  
                  <div>
                    <p className="text-dark-400 text-xs mb-2">最近来源</p>
                    <ChannelBadge 
                      channel={currentGroup.leads[currentGroup.leads.length - 1]?.channel || 'other'} 
                    />
                  </div>
                  
                  <div className="p-3 rounded-lg bg-dark-600/50">
                    <p className="text-dark-300 text-xs">
                      <span className="text-primary-400 font-medium">建议：</span>
                      以首次接触渠道为归因渠道，后续渠道作为辅助触达记录
                    </p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
          
          <Card>
            <Card.Body>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="success"
                  size="lg"
                  icon={<Check className="w-5 h-5" />}
                  onClick={() => handleResolve('keep_latest')}
                >
                  保留最新
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  icon={<Merge className="w-5 h-5" />}
                  onClick={() => handleResolve('merge')}
                  disabled={!selectedPrimary}
                >
                  合并线索
                </Button>
                <Button
                  variant="danger"
                  size="lg"
                  icon={<X className="w-5 h-5" />}
                  onClick={() => handleResolve('reject_all')}
                >
                  全部驳回
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setCurrentIndex(currentIndex + 1)}
                  disabled={currentIndex === pendingGroups.length - 1}
                >
                  跳过
                </Button>
              </div>
              
              {!selectedPrimary && (
                <p className="text-center text-dark-400 text-sm mt-4">
                  点击线索卡片选择主线索后可进行合并操作
                </p>
              )}
            </Card.Body>
          </Card>
        </>
      )}
    </div>
  );
};

export default ManualVerify;
