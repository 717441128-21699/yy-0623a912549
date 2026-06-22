import React, { useState } from 'react';
import { Settings, Sliders, Info, ToggleLeft, ToggleRight, Edit2, Save, X } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { DedupeRule } from '@/types';
import { cn } from '@/utils';

const DedupeRules: React.FC = () => {
  const { dedupeRules, updateDedupeRule } = useAppStore();
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<DedupeRule>>({});
  
  const handleToggle = (ruleId: string, enabled: boolean) => {
    updateDedupeRule(ruleId, { enabled: !enabled });
  };
  
  const startEdit = (rule: DedupeRule) => {
    setEditingRule(rule.id);
    setEditValues({ weight: rule.weight, threshold: rule.threshold });
  };
  
  const saveEdit = (ruleId: string) => {
    updateDedupeRule(ruleId, editValues);
    setEditingRule(null);
    setEditValues({});
  };
  
  const cancelEdit = () => {
    setEditingRule(null);
    setEditValues({});
  };
  
  const typeLabels: Record<string, { label: string; color: string }> = {
    exact: { label: '完全重复', color: 'danger' },
    phone_similar: { label: '手机号近似', color: 'warning' },
    multi_channel: { label: '同人多渠道', color: 'purple' },
    old_customer: { label: '老客再咨询', color: 'success' },
  };
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <Settings className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">判重规则配置</h3>
                <p className="text-dark-300 text-xs mt-1">配置线索重复判定规则与权重</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" icon={<Sliders className="w-4 h-4" />}>
              恢复默认
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 gap-4">
            {dedupeRules.map((rule) => {
              const typeInfo = typeLabels[rule.type];
              const isEditing = editingRule === rule.id;
              
              return (
                <div
                  key={rule.id}
                  className={cn(
                    'p-5 rounded-xl border transition-all',
                    rule.enabled 
                      ? 'bg-dark-600/30 border-dark-500 hover:border-dark-400' 
                      : 'bg-dark-700/50 border-dark-500/50 opacity-70'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center',
                        rule.enabled ? 'bg-primary-500/15' : 'bg-dark-600'
                      )}>
                        <Sliders className={cn('w-6 h-6', rule.enabled ? 'text-primary-400' : 'text-dark-400')} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="text-white font-medium">{rule.name}</h4>
                          <Badge variant={typeInfo.color as any}>{typeInfo.label}</Badge>
                        </div>
                        <p className="text-dark-300 text-sm mt-1.5">{rule.description}</p>
                        
                        <div className="flex items-center gap-8 mt-4">
                          <div>
                            <p className="text-dark-400 text-xs mb-1">权重占比</p>
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  value={editValues.weight || 0}
                                  onChange={(e) => setEditValues({ ...editValues, weight: Number(e.target.value) })}
                                  className="w-32"
                                />
                                <span className="text-white text-sm font-medium w-12">{editValues.weight}%</span>
                              </div>
                            ) : (
                              <p className="text-white font-medium">{rule.weight}%</p>
                            )}
                          </div>
                          
                          <div>
                            <p className="text-dark-400 text-xs mb-1">相似度阈值</p>
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={editValues.threshold || 0}
                                  onChange={(e) => setEditValues({ ...editValues, threshold: Number(e.target.value) })}
                                  className="w-20 h-8 px-2 bg-dark-700 border border-dark-500 rounded text-sm text-white focus:outline-none focus:border-primary-500"
                                />
                                <span className="text-dark-400 text-sm">%</span>
                              </div>
                            ) : (
                              <p className="text-white font-medium">{rule.threshold}%</p>
                            )}
                          </div>
                          
                          <div>
                            <p className="text-dark-400 text-xs mb-1">状态</p>
                            <Badge variant={rule.enabled ? 'success' : 'default'}>
                              {rule.enabled ? '已启用' : '已禁用'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => saveEdit(rule.id)}
                            className="p-2 rounded-lg bg-success-500/15 text-success-500 hover:bg-success-500/25 transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-2 rounded-lg bg-dark-600 text-dark-300 hover:bg-dark-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => startEdit(rule)}
                          className="p-2 rounded-lg bg-dark-600 text-dark-300 hover:bg-dark-500 hover:text-white transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleToggle(rule.id, rule.enabled)}
                        className="text-dark-300 hover:text-white transition-colors"
                      >
                        {rule.enabled ? (
                          <ToggleRight className="w-10 h-10 text-primary-500" />
                        ) : (
                          <ToggleLeft className="w-10 h-10 text-dark-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card.Body>
      </Card>
      
      <Card>
        <Card.Header>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning-500/15 flex items-center justify-center">
              <Info className="w-5 h-5 text-warning-500" />
            </div>
            <div>
              <h3 className="text-white font-semibold">评分标准说明</h3>
              <p className="text-dark-300 text-xs mt-1">了解系统如何计算线索相似度</p>
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: '手机号完全匹配', score: '+100分', desc: '两个线索手机号完全相同时' },
              { title: '手机号编辑距离', score: '每差一位-15分', desc: '手机号字符差异越多分数越低' },
              { title: '姓名匹配', score: '+20分', desc: '姓名完全一致时加分' },
              { title: '微信号匹配', score: '+25分', desc: '微信号完全一致时加分' },
              { title: '项目意向重合', score: '按比例加分', desc: '咨询项目重合度越高加分越多' },
              { title: '到院城市相同', score: '+10分', desc: '意向到院城市相同时加分' },
              { title: '跨渠道来源', score: '+15分', desc: '同人多渠道留资场景' },
              { title: '老客标识', score: '标记为老客', desc: '手机号存在历史库中' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-dark-600/30">
                <div className="w-8 h-8 rounded-lg bg-dark-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-dark-200 text-xs font-medium">{i + 1}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-medium">{item.title}</p>
                    <Badge variant="primary">{item.score}</Badge>
                  </div>
                  <p className="text-dark-400 text-xs mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 rounded-xl bg-primary-500/5 border border-primary-500/20">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-white text-sm font-medium">重复等级划分</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-danger-500" />
                    <span className="text-dark-200 text-sm">高风险 ≥ 90分</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-warning-500" />
                    <span className="text-dark-200 text-sm">中风险 70-89分</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-dark-400" />
                    <span className="text-dark-200 text-sm">低风险 ＜ 70分</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default DedupeRules;
