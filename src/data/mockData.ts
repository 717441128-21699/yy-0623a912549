import { Lead, DuplicateGroup, DedupeRule, ChannelStats, DailyReport, AssignmentRecord, WarningItem, ChannelType } from '@/types';
import { generateId, randomInt, randomChoice, formatDate } from '@/utils';

const channels: ChannelType[] = ['douyin', 'kuaishou', 'xiaohongshu', 'feed'];
const projects = ['鼻综合', '眼综合', '隆胸', '吸脂', '面部填充', '热玛吉', '水光针', '玻尿酸', '双眼皮', '线雕'];
const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '重庆', '西安'];
const names = ['张女士', '李小姐', '王女士', '刘小姐', '陈女士', '杨女士', '黄小姐', '周女士', '吴小姐', '赵女士', '孙女士', '马小姐', '朱女士', '胡小姐', '郭女士'];
const assignees = ['张主管', '李经理', '王组长', '刘顾问', '陈专员'];

const phonePrefixes = ['138', '139', '150', '151', '152', '188', '189', '176', '177', '135'];

const generatePhone = (): string => {
  const prefix = randomChoice(phonePrefixes);
  const suffix = randomInt(10000000, 99999999).toString();
  return prefix + suffix;
};

const generateWechat = (): string => {
  return 'wx_' + randomInt(100000, 999999).toString();
};

export const generateMockLeads = (count: number): Lead[] => {
  const leads: Lead[] = [];
  for (let i = 0; i < count; i++) {
    const channel = randomChoice(channels);
    const createTime = new Date();
    createTime.setDate(createTime.getDate() - randomInt(0, 30));
    createTime.setHours(randomInt(9, 20), randomInt(0, 59));
    
    const projectCount = randomInt(1, 3);
    const projectIntent: string[] = [];
    for (let j = 0; j < projectCount; j++) {
      const p = randomChoice(projects);
      if (!projectIntent.includes(p)) projectIntent.push(p);
    }
    
    leads.push({
      id: generateId(),
      phone: generatePhone(),
      wechatId: generateWechat(),
      name: randomChoice(names),
      projectIntent,
      city: randomChoice(cities),
      channel,
      sourceForm: randomChoice(['信息流表单', '直播间留资', '私信咨询', '评论留资']),
      createTime: createTime.toISOString(),
      updateTime: createTime.toISOString(),
      status: randomChoice(['pending', 'valid', 'valid', 'valid', 'pending']),
      assignee: Math.random() > 0.4 ? randomChoice(assignees) : undefined,
      isOldCustomer: Math.random() > 0.75,
      firstSource: channel,
      latestSource: channel,
      age: randomInt(22, 45),
      gender: 'female',
      expectedBudget: randomInt(5000, 80000),
    });
  }
  return leads;
};

export const mockLeads: Lead[] = generateMockLeads(200);

export const mockDuplicateGroups: DuplicateGroup[] = [
  {
    id: generateId(),
    leads: [
      { ...mockLeads[0], phone: '13800138000', name: '张女士', channel: 'douyin', projectIntent: ['鼻综合', '眼综合'] },
      { ...mockLeads[1], phone: '13800138000', name: '张女士', channel: 'xiaohongshu', projectIntent: ['鼻综合'], createTime: new Date(Date.now() - 86400000 * 2).toISOString() },
    ],
    duplicateType: 'exact',
    similarityScore: 100,
    priority: 'high',
    status: 'pending',
    createTime: new Date().toISOString(),
  },
  {
    id: generateId(),
    leads: [
      { ...mockLeads[2], phone: '13912345678', name: '李小姐', channel: 'kuaishou' },
      { ...mockLeads[3], phone: '13912345687', name: '李女士', channel: 'feed', city: mockLeads[2].city },
    ],
    duplicateType: 'phone_similar',
    similarityScore: 85,
    priority: 'medium',
    status: 'pending',
    createTime: new Date().toISOString(),
  },
  {
    id: generateId(),
    leads: [
      { ...mockLeads[4], phone: '18800008888', name: '王女士', channel: 'douyin', projectIntent: ['隆胸', '吸脂'] },
      { ...mockLeads[5], phone: '18800008888', name: '王女士', channel: 'xiaohongshu', projectIntent: ['隆胸'] },
      { ...mockLeads[6], phone: '18800008888', name: '王女士', channel: 'feed', projectIntent: ['吸脂', '面部填充'] },
    ],
    duplicateType: 'multi_channel',
    similarityScore: 92,
    priority: 'high',
    status: 'pending',
    createTime: new Date().toISOString(),
  },
  {
    id: generateId(),
    leads: [
      { ...mockLeads[7], phone: '17766667777', name: '刘小姐', channel: 'feed', isOldCustomer: true },
    ],
    duplicateType: 'old_customer',
    similarityScore: 75,
    priority: 'low',
    status: 'pending',
    createTime: new Date().toISOString(),
  },
  {
    id: generateId(),
    leads: [
      { ...mockLeads[8], phone: '15012341234', name: '陈女士', channel: 'xiaohongshu' },
      { ...mockLeads[9], phone: '15012341234', name: '陈女士', channel: 'douyin', createTime: new Date(Date.now() - 86400000).toISOString() },
    ],
    duplicateType: 'exact',
    similarityScore: 100,
    priority: 'high',
    status: 'resolved',
    createTime: new Date(Date.now() - 86400000).toISOString(),
    resolvedTime: new Date().toISOString(),
    resolvedBy: '张主管',
    resolution: 'keep_latest',
    primaryLeadId: mockLeads[8].id,
  },
  {
    id: generateId(),
    leads: [
      { ...mockLeads[10], phone: '13588889999', name: '杨女士', channel: 'kuaishou' },
      { ...mockLeads[11], phone: '13588889999', name: '杨女士', channel: 'feed' },
    ],
    duplicateType: 'multi_channel',
    similarityScore: 88,
    priority: 'medium',
    status: 'pending',
    createTime: new Date().toISOString(),
  },
];

export const mockDedupeRules: DedupeRule[] = [
  {
    id: 'rule-1',
    name: '完全重复判定',
    type: 'exact',
    enabled: true,
    weight: 100,
    threshold: 100,
    description: '手机号完全相同的线索判定为完全重复，相似度100%',
  },
  {
    id: 'rule-2',
    name: '手机号近似匹配',
    type: 'phone_similar',
    enabled: true,
    weight: 70,
    threshold: 80,
    description: '手机号编辑距离≤2位，或前7位相同，判定为手机号近似',
  },
  {
    id: 'rule-3',
    name: '同人多渠道留资',
    type: 'multi_channel',
    enabled: true,
    weight: 85,
    threshold: 75,
    description: '姓名+微信号/项目意向高度相似，且来自不同渠道，判定为同人多渠道留资',
  },
  {
    id: 'rule-4',
    name: '老客再次咨询',
    type: 'old_customer',
    enabled: true,
    weight: 60,
    threshold: 60,
    description: '手机号存在历史线索库中，判定为老客再次咨询',
  },
];

export const mockChannelStats: ChannelStats[] = [
  { channel: 'douyin', name: '抖音', totalLeads: 856, validLeads: 623, duplicateLeads: 233, validRate: 72.8, conversionRate: 15.2, costPerLead: 128 },
  { channel: 'kuaishou', name: '快手', totalLeads: 432, validLeads: 298, duplicateLeads: 134, validRate: 69.0, conversionRate: 12.8, costPerLead: 95 },
  { channel: 'xiaohongshu', name: '小红书', totalLeads: 618, validLeads: 476, duplicateLeads: 142, validRate: 77.0, conversionRate: 18.5, costPerLead: 156 },
  { channel: 'feed', name: '信息流', totalLeads: 1245, validLeads: 892, duplicateLeads: 353, validRate: 71.6, conversionRate: 11.3, costPerLead: 85 },
];

export const generateDailyReports = (days: number): DailyReport[] => {
  const reports: DailyReport[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const total = randomInt(180, 350);
    const duplicate = randomInt(40, 90);
    const merged = randomInt(20, 50);
    const rejected = randomInt(5, 20);
    
    reports.push({
      date: formatDate(date),
      totalImported: total,
      validLeads: total - duplicate - rejected,
      duplicateLeads: duplicate,
      duplicateRate: Math.round((duplicate / total) * 1000) / 10,
      mergedLeads: merged,
      rejectedLeads: rejected,
      channels: [
        { channel: 'douyin', count: Math.round(total * 0.28) },
        { channel: 'kuaishou', count: Math.round(total * 0.15) },
        { channel: 'xiaohongshu', count: Math.round(total * 0.22) },
        { channel: 'feed', count: Math.round(total * 0.35) },
      ],
    });
  }
  return reports;
};

export const mockDailyReports: DailyReport[] = generateDailyReports(14);

export const mockAssignmentRecords: AssignmentRecord[] = [
  { id: generateId(), leadId: mockLeads[0].id, leadName: mockLeads[0].name, leadPhone: mockLeads[0].phone, assignee: '张主管', assignTime: new Date(Date.now() - 3600000).toISOString(), assignBy: '管理员', status: 'active' },
  { id: generateId(), leadId: mockLeads[1].id, leadName: mockLeads[1].name, leadPhone: mockLeads[1].phone, assignee: '李经理', assignTime: new Date(Date.now() - 7200000).toISOString(), assignBy: '管理员', status: 'active' },
  { id: generateId(), leadId: mockLeads[2].id, leadName: mockLeads[2].name, leadPhone: mockLeads[2].phone, assignee: '王组长', assignTime: new Date(Date.now() - 86400000).toISOString(), assignBy: '管理员', status: 'conflict', previousAssignee: '刘顾问', remark: '跟进人冲突，请核实分配' },
  { id: generateId(), leadId: mockLeads[3].id, leadName: mockLeads[3].name, leadPhone: mockLeads[3].phone, assignee: '刘顾问', assignTime: new Date(Date.now() - 86400000 * 2).toISOString(), assignBy: '管理员', status: 'transferred', previousAssignee: '陈专员', remark: '陈专员转刘顾问跟进' },
  { id: generateId(), leadId: mockLeads[4].id, leadName: mockLeads[4].name, leadPhone: mockLeads[4].phone, assignee: '陈专员', assignTime: new Date(Date.now() - 86400000 * 3).toISOString(), assignBy: '管理员', status: 'active' },
];

export const mockWarnings: WarningItem[] = [
  {
    id: generateId(),
    type: 'duplicate_before_visit',
    title: '到院前重复预警',
    description: '张女士（138****8000）已预约明日到院，但今日再次提交咨询表单',
    leadId: mockLeads[0].id,
    leadName: '张女士',
    severity: 'high',
    createTime: new Date(Date.now() - 1800000).toISOString(),
    handled: false,
  },
  {
    id: generateId(),
    type: 'assignee_conflict',
    title: '跟进人冲突提醒',
    description: '李小姐（139****5678）同时被分配给张主管和李经理',
    leadId: mockLeads[2].id,
    leadName: '李小姐',
    severity: 'high',
    createTime: new Date(Date.now() - 3600000).toISOString(),
    handled: false,
  },
  {
    id: generateId(),
    type: 'old_customer_return',
    title: '老客再次咨询',
    description: '王女士（188****8888）为历史到院客户，本次咨询新项目',
    leadId: mockLeads[7].id,
    leadName: '王女士',
    severity: 'medium',
    createTime: new Date(Date.now() - 7200000).toISOString(),
    handled: false,
  },
  {
    id: generateId(),
    type: 'multi_channel',
    title: '跨渠道归属提示',
    description: '陈女士（150****1234）分别在抖音和小红书留资，请确认渠道归属',
    leadId: mockLeads[8].id,
    leadName: '陈女士',
    severity: 'medium',
    createTime: new Date(Date.now() - 86400000).toISOString(),
    handled: true,
  },
];
