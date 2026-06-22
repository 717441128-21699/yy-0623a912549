import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, X, Check, ChevronRight, AlertCircle, Eye, Download } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge, { ChannelBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { formatFileSize, maskPhone, cn, generateId } from '@/utils';
import { ChannelType, ImportFile, FieldMapping } from '@/types';
import * as XLSX from 'xlsx';

const LeadImport: React.FC = () => {
  const { importFiles, addImportFile, updateImportFile, showDesensitized, fieldMappings, setFieldMappings } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);
  const [currentStep, setCurrentStep] = useState<'upload' | 'mapping' | 'preview' | 'complete'>('upload');
  const [selectedChannel, setSelectedChannel] = useState<ChannelType>('douyin');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const channels: { value: ChannelType; label: string }[] = [
    { value: 'douyin', label: '抖音' },
    { value: 'kuaishou', label: '快手' },
    { value: 'xiaohongshu', label: '小红书' },
    { value: 'feed', label: '信息流' },
    { value: 'other', label: '其他' },
  ];
  
  const defaultMappings: FieldMapping[] = [
    { sourceField: '手机号', targetField: 'phone', required: true, detected: true },
    { sourceField: '姓名', targetField: 'name', required: true, detected: true },
    { sourceField: '微信号', targetField: 'wechatId', required: false, detected: true },
    { sourceField: '项目意向', targetField: 'projectIntent', required: false, detected: true },
    { sourceField: '到院城市', targetField: 'city', required: true, detected: true },
    { sourceField: '来源渠道', targetField: 'channel', required: false, detected: true },
    { sourceField: '提交时间', targetField: 'createTime', required: false, detected: true },
  ];
  
  const targetFields = [
    { value: 'phone', label: '手机号', required: true },
    { value: 'name', label: '姓名', required: true },
    { value: 'wechatId', label: '微信号', required: false },
    { value: 'projectIntent', label: '项目意向', required: false },
    { value: 'city', label: '到院城市', required: true },
    { value: 'channel', label: '来源渠道', required: false },
    { value: 'createTime', label: '提交时间', required: false },
    { value: 'age', label: '年龄', required: false },
    { value: 'gender', label: '性别', required: false },
    { value: 'expectedBudget', label: '预算', required: false },
  ];
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };
  
  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(f => 
      f.name.endsWith('.xlsx') || f.name.endsWith('.xls') || f.name.endsWith('.csv')
    );
    
    validFiles.forEach(file => {
      const importFile: ImportFile = {
        id: generateId(),
        name: file.name,
        size: file.size,
        channel: selectedChannel,
        status: 'parsing',
        progress: 0,
        rowCount: 0,
        uploadTime: new Date().toISOString(),
      };
      
      addImportFile(importFile);
      
      setTimeout(() => {
        updateImportFile(importFile.id, { progress: 50 });
      }, 500);
      
      setTimeout(() => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);
            
            updateImportFile(importFile.id, { 
              status: 'preview', 
              progress: 100,
              rowCount: jsonData.length,
            });
          } catch (err) {
            updateImportFile(importFile.id, { 
              status: 'error', 
              progress: 100,
              errorMessage: '文件解析失败',
            });
          }
        };
        reader.readAsArrayCommand(file);
      }, 1000);
    });
    
    if (validFiles.length > 0) {
      setFieldMappings(defaultMappings);
    }
  };
  
  const steps = [
    { key: 'upload', label: '上传文件', icon: Upload },
    { key: 'mapping', label: '字段映射', icon: FileSpreadsheet },
    { key: 'preview', label: '数据预览', icon: Eye },
    { key: 'complete', label: '完成导入', icon: Check },
  ];
  
  const sampleData = [
    { phone: '13800138000', name: '张女士', wechatId: 'wx_882341', projectIntent: '鼻综合,眼综合', city: '北京', channel: '抖音', createTime: '2024-01-15 10:30' },
    { phone: '13912345678', name: '李小姐', wechatId: 'wx_991234', projectIntent: '隆胸', city: '上海', channel: '抖音', createTime: '2024-01-15 11:20' },
    { phone: '18800008888', name: '王女士', wechatId: 'wx_776655', projectIntent: '吸脂,面部填充', city: '广州', channel: '抖音', createTime: '2024-01-15 14:05' },
    { phone: '17766667777', name: '刘小姐', wechatId: 'wx_334455', projectIntent: '热玛吉', city: '深圳', channel: '抖音', createTime: '2024-01-15 15:30' },
    { phone: '15012341234', name: '陈女士', wechatId: 'wx_112233', projectIntent: '水光针,玻尿酸', city: '杭州', channel: '抖音', createTime: '2024-01-15 16:45' },
  ];
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <Card>
        <Card.Body>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = step.key === currentStep;
                const isPassed = steps.findIndex(s => s.key === currentStep) > index;
                
                return (
                  <React.Fragment key={step.key}>
                    <div 
                      className={cn(
                        'flex items-center gap-3 cursor-pointer transition-colors',
                        isActive ? 'text-primary-400' : isPassed ? 'text-success-500' : 'text-dark-400'
                      )}
                      onClick={() => isPassed && setCurrentStep(step.key as any)}
                    >
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all',
                        isActive ? 'border-primary-500 bg-primary-500/10' :
                        isPassed ? 'border-success-500 bg-success-500/10' : 'border-dark-500 bg-dark-600'
                      )}>
                        {isPassed ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className={cn('text-sm font-medium', isActive ? 'text-white' : '')}>
                          {step.label}
                        </p>
                        <p className="text-xs text-dark-400">步骤 {index + 1}</p>
                      </div>
                    </div>
                    {index < steps.length - 1 && (
                      <ChevronRight className={cn('w-5 h-5', isPassed ? 'text-success-500' : 'text-dark-500')} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </Card.Body>
      </Card>
      
      {currentStep === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">上传线索文件</h3>
                <p className="text-dark-300 text-xs mt-1">支持 Excel (.xlsx, .xls) 和 CSV 格式</p>
              </Card.Header>
              <Card.Body>
                <div className="mb-4">
                  <label className="text-dark-200 text-sm mb-2 block">选择渠道</label>
                  <div className="flex flex-wrap gap-2">
                    {channels.map(ch => (
                      <button
                        key={ch.value}
                        onClick={() => setSelectedChannel(ch.value)}
                        className={cn(
                          'px-4 py-2 rounded-lg text-sm font-medium transition-all border',
                          selectedChannel === ch.value
                            ? 'bg-primary-500/20 text-primary-400 border-primary-500/50'
                            : 'bg-dark-600 text-dark-200 border-dark-500 hover:border-dark-400'
                        )}
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
                    isDragging
                      ? 'border-primary-500 bg-primary-500/5'
                      : 'border-dark-500 hover:border-dark-400 hover:bg-dark-600/30'
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-500/10 flex items-center justify-center">
                    <Upload className="w-8 h-8 text-primary-400" />
                  </div>
                  <p className="text-white font-medium mb-1">点击或拖拽文件到此处上传</p>
                  <p className="text-dark-400 text-sm">支持批量上传多个文件</p>
                </div>
              </Card.Body>
            </Card>
            
            {importFiles.length > 0 && (
              <Card>
                <Card.Header>
                  <h3 className="text-white font-semibold">已上传文件</h3>
                </Card.Header>
                <Card.Body className="p-0">
                  <div className="divide-y divide-dark-500">
                    {importFiles.map(file => (
                      <div key={file.id} className="px-5 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-success-500/10 flex items-center justify-center">
                            <FileSpreadsheet className="w-5 h-5 text-success-500" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{file.name}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-dark-400 text-xs">{formatFileSize(file.size)}</span>
                              <ChannelBadge channel={file.channel} />
                              {file.rowCount > 0 && (
                                <span className="text-dark-400 text-xs">{file.rowCount} 条数据</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {file.status === 'parsing' && (
                            <div className="flex items-center gap-2">
                              <div className="w-32 h-2 bg-dark-500 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-primary-500 rounded-full transition-all" 
                                  style={{ width: `${file.progress}%` }}
                                />
                              </div>
                              <span className="text-dark-300 text-xs">解析中...</span>
                            </div>
                          )}
                          {file.status === 'preview' && (
                            <Badge variant="success">解析完成</Badge>
                          )}
                          {file.status === 'error' && (
                            <Badge variant="danger">解析失败</Badge>
                          )}
                          <button className="p-1.5 rounded-lg text-dark-400 hover:text-danger-500 hover:bg-danger-500/10 transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            )}
          </div>
          
          <div className="space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">导入说明</h3>
              </Card.Header>
              <Card.Body>
                <ul className="space-y-3">
                  {[
                    '支持 Excel 和 CSV 格式文件',
                    '请确保包含手机号、姓名等必填字段',
                    '单次最多支持 10000 条数据',
                    '系统会自动识别并映射常用字段',
                    '导入前请确认数据格式正确',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                      <span className="text-dark-200 text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">模板下载</h3>
              </Card.Header>
              <Card.Body>
                <p className="text-dark-300 text-sm mb-4">
                  下载标准导入模板，按照格式整理数据后再上传
                </p>
                <Button variant="secondary" className="w-full" icon={<Download className="w-4 h-4" />}>
                  下载导入模板
                </Button>
              </Card.Body>
            </Card>
            
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                className="flex-1"
                onClick={() => {}}
              >
                取消
              </Button>
              <Button 
                className="flex-1"
                onClick={() => setCurrentStep('mapping')}
                disabled={importFiles.filter(f => f.status === 'preview').length === 0}
              >
                下一步
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {currentStep === 'mapping' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <Card.Header>
              <h3 className="text-white font-semibold">字段映射配置</h3>
              <p className="text-dark-300 text-xs mt-1">将表格列名与系统字段进行匹配</p>
            </Card.Header>
            <Card.Body>
              <div className="space-y-4">
                {fieldMappings.map((mapping, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-dark-600/50">
                    <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-400 text-sm font-medium">{index + 1}</span>
                    </div>
                    <div className="flex-1 grid grid-cols-2 gap-4 items-center">
                      <div>
                        <label className="text-dark-400 text-xs mb-1 block">源字段（表格列名）</label>
                        <input
                          type="text"
                          value={mapping.sourceField}
                          className="w-full h-9 px-3 bg-dark-700 border border-dark-500 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
                          onChange={(e) => {
                            const newMappings = [...fieldMappings];
                            newMappings[index].sourceField = e.target.value;
                            setFieldMappings(newMappings);
                          }}
                        />
                      </div>
                      <div>
                        <label className="text-dark-400 text-xs mb-1 block">目标字段</label>
                        <select
                          value={mapping.targetField}
                          className="w-full h-9 px-3 bg-dark-700 border border-dark-500 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
                          onChange={(e) => {
                            const newMappings = [...fieldMappings];
                            newMappings[index].targetField = e.target.value;
                            setFieldMappings(newMappings);
                          }}
                        >
                          {targetFields.map(f => (
                            <option key={f.value} value={f.value}>
                              {f.label} {f.required ? '(必填)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {mapping.detected && (
                        <Badge variant="success">自动识别</Badge>
                      )}
                      {mapping.required && (
                        <span className="text-danger-500 text-xs">*必填</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 flex justify-end">
                <Button variant="ghost" size="sm">
                  + 添加字段映射
                </Button>
              </div>
            </Card.Body>
          </Card>
          
          <div className="space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">映射模板</h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-2">
                  {['抖音标准模板', '快手导出模板', '小红书模板', '信息流通用模板'].map((tpl, i) => (
                    <button
                      key={i}
                      className="w-full p-3 rounded-lg text-left bg-dark-600/50 hover:bg-dark-600 transition-colors"
                    >
                      <p className="text-white text-sm font-medium">{tpl}</p>
                      <p className="text-dark-400 text-xs mt-0.5">包含 8 个字段映射</p>
                    </button>
                  ))}
                </div>
              </Card.Body>
            </Card>
            
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                className="flex-1"
                onClick={() => setCurrentStep('upload')}
              >
                上一步
              </Button>
              <Button 
                className="flex-1"
                onClick={() => setCurrentStep('preview')}
              >
                下一步
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {currentStep === 'preview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold">数据预览</h3>
                  <p className="text-dark-300 text-xs mt-1">共 {sampleData.length} 条数据，确认无误后可导入</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success">5 条数据</Badge>
                  <Badge variant="warning">2 条疑似重复</Badge>
                </div>
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-500 bg-dark-600/30">
                      <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium">手机号</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium">姓名</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium">微信号</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium">项目意向</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium">城市</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium">提交时间</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-500">
                    {sampleData.map((row, i) => (
                      <tr key={i} className="hover:bg-dark-600/30 transition-colors">
                        <td className="py-3 px-4 text-white text-sm">
                          {showDesensitized ? maskPhone(row.phone) : row.phone}
                        </td>
                        <td className="py-3 px-4 text-white text-sm">{row.name}</td>
                        <td className="py-3 px-4 text-dark-200 text-sm">
                          {showDesensitized ? maskPhone(row.wechatId) : row.wechatId}
                        </td>
                        <td className="py-3 px-4 text-dark-200 text-sm">{row.projectIntent}</td>
                        <td className="py-3 px-4 text-dark-200 text-sm">{row.city}</td>
                        <td className="py-3 px-4 text-dark-400 text-sm">{row.createTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
          
          <div className="space-y-6">
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">数据校验结果</h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-dark-200 text-sm">总数据行数</span>
                    <span className="text-white font-medium">5 条</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-dark-200 text-sm">有效数据</span>
                    <span className="text-success-500 font-medium">3 条</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-dark-200 text-sm">疑似重复</span>
                    <span className="text-warning-500 font-medium">2 条</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-dark-200 text-sm">数据缺失</span>
                    <span className="text-danger-500 font-medium">0 条</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Header>
                <h3 className="text-white font-semibold">注意事项</h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-2 rounded-lg bg-warning-500/10 border border-warning-500/20">
                    <AlertCircle className="w-4 h-4 text-warning-500 flex-shrink-0 mt-0.5" />
                    <p className="text-dark-200 text-xs">
                      系统检测到 2 条疑似重复线索，将进入人工确认流程
                    </p>
                  </div>
                  <div className="flex items-start gap-2 p-2 rounded-lg bg-success-500/10 border border-success-500/20">
                    <Check className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                    <p className="text-dark-200 text-xs">
                      所有必填字段均已映射，数据格式校验通过
                    </p>
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                className="flex-1"
                onClick={() => setCurrentStep('mapping')}
              >
                上一步
              </Button>
              <Button 
                className="flex-1"
                onClick={() => setCurrentStep('complete')}
              >
                确认导入
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {currentStep === 'complete' && (
        <Card>
          <Card.Body className="py-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success-500/10 flex items-center justify-center">
              <Check className="w-10 h-10 text-success-500" />
            </div>
            <h3 className="text-white text-xl font-bold mb-2">导入成功</h3>
            <p className="text-dark-300 mb-8">共导入 5 条线索，其中 2 条进入人工确认流程</p>
            
            <div className="max-w-md mx-auto grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 rounded-xl bg-dark-600/50">
                <p className="text-2xl font-bold text-white">5</p>
                <p className="text-dark-400 text-sm mt-1">总导入</p>
              </div>
              <div className="p-4 rounded-xl bg-success-500/10">
                <p className="text-2xl font-bold text-success-500">3</p>
                <p className="text-dark-400 text-sm mt-1">有效线索</p>
              </div>
              <div className="p-4 rounded-xl bg-warning-500/10">
                <p className="text-2xl font-bold text-warning-500">2</p>
                <p className="text-dark-400 text-sm mt-1">待确认</p>
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-3">
              <Button variant="secondary" onClick={() => setCurrentStep('upload')}>
                继续导入
              </Button>
              <Button onClick={() => {}}>
                查看重复线索
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default LeadImport;
