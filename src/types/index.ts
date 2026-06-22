export type ChannelType = 'douyin' | 'kuaishou' | 'xiaohongshu' | 'feed' | 'other';

export type LeadStatus = 'pending' | 'valid' | 'duplicate' | 'merged' | 'rejected';

export type DuplicateType = 'exact' | 'phone_similar' | 'multi_channel' | 'old_customer';

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface Lead {
  id: string;
  phone: string;
  wechatId?: string;
  name: string;
  projectIntent: string[];
  city: string;
  channel: ChannelType;
  sourceForm?: string;
  createTime: string;
  updateTime: string;
  status: LeadStatus;
  assignee?: string;
  remark?: string;
  isOldCustomer: boolean;
  firstSource: ChannelType;
  latestSource: ChannelType;
  age?: number;
  gender?: 'male' | 'female';
  expectedBudget?: number;
  appointmentTime?: string;
  conflictAssignee?: string;
}

export interface DuplicateGroup {
  id: string;
  leads: Lead[];
  duplicateType: DuplicateType;
  similarityScore: number;
  priority: PriorityLevel;
  status: 'pending' | 'resolved';
  createTime: string;
  resolvedTime?: string;
  resolvedBy?: string;
  resolution?: 'keep_first' | 'keep_latest' | 'merge' | 'reject_all';
  primaryLeadId?: string;
}

export interface DedupeRule {
  id: string;
  name: string;
  type: DuplicateType;
  enabled: boolean;
  weight: number;
  threshold: number;
  description: string;
}

export interface ChannelStats {
  channel: ChannelType;
  name: string;
  totalLeads: number;
  validLeads: number;
  duplicateLeads: number;
  validRate: number;
  conversionRate: number;
  costPerLead: number;
}

export interface DailyReport {
  date: string;
  totalImported: number;
  validLeads: number;
  duplicateLeads: number;
  duplicateRate: number;
  mergedLeads: number;
  rejectedLeads: number;
  channels: { channel: ChannelType; count: number }[];
}

export interface AssignmentRecord {
  id: string;
  leadId: string;
  leadName: string;
  leadPhone: string;
  assignee: string;
  assignTime: string;
  assignBy: string;
  status: 'active' | 'transferred' | 'conflict';
  previousAssignee?: string;
  remark?: string;
}

export interface ImportFile {
  id: string;
  name: string;
  size: number;
  channel: ChannelType;
  status: 'uploading' | 'parsing' | 'mapping' | 'preview' | 'completed' | 'error';
  progress: number;
  rowCount: number;
  errorMessage?: string;
  uploadTime: string;
}

export interface FieldMapping {
  sourceField: string;
  targetField: string;
  required: boolean;
  detected: boolean;
}

export interface WarningItem {
  id: string;
  type: 'duplicate_before_visit' | 'assignee_conflict' | 'old_customer_return' | 'multi_channel';
  title: string;
  description: string;
  leadId: string;
  leadName: string;
  severity: 'high' | 'medium' | 'low';
  createTime: string;
  handled: boolean;
}

export const channelNames: Record<ChannelType, string> = {
  douyin: '抖音',
  kuaishou: '快手',
  xiaohongshu: '小红书',
  feed: '信息流',
  other: '其他',
};

export const channelColors: Record<ChannelType, string> = {
  douyin: '#000000',
  kuaishou: '#FF4906',
  xiaohongshu: '#FE2C55',
  feed: '#165DFF',
  other: '#86909C',
};

export const duplicateTypeNames: Record<DuplicateType, string> = {
  exact: '完全重复',
  phone_similar: '手机号近似',
  multi_channel: '同人多渠道',
  old_customer: '老客再咨询',
};

export const duplicateTypeColors: Record<DuplicateType, string> = {
  exact: '#F53F3F',
  phone_similar: '#FF7D00',
  multi_channel: '#722ED1',
  old_customer: '#00B42A',
};

export const statusNames: Record<LeadStatus, string> = {
  pending: '待处理',
  valid: '有效线索',
  duplicate: '重复线索',
  merged: '已合并',
  rejected: '已驳回',
};
