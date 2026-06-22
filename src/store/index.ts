import { create } from 'zustand';
import {
  Lead,
  DuplicateGroup,
  DedupeRule,
  ChannelStats,
  DailyReport,
  AssignmentRecord,
  WarningItem,
  ImportFile,
  FieldMapping,
  ChannelType,
} from '@/types';
import {
  mockLeads,
  mockDuplicateGroups,
  mockDedupeRules,
  mockChannelStats,
  mockDailyReports,
  mockAssignmentRecords,
  mockWarnings,
} from '@/data/mockData';

interface AppState {
  leads: Lead[];
  duplicateGroups: DuplicateGroup[];
  dedupeRules: DedupeRule[];
  channelStats: ChannelStats[];
  dailyReports: DailyReport[];
  assignmentRecords: AssignmentRecord[];
  warnings: WarningItem[];
  importFiles: ImportFile[];
  fieldMappings: FieldMapping[];
  
  currentPage: string;
  sidebarCollapsed: boolean;
  
  selectedDuplicateGroup: DuplicateGroup | null;
  showDesensitized: boolean;
  
  setCurrentPage: (page: string) => void;
  toggleSidebar: () => void;
  setSelectedDuplicateGroup: (group: DuplicateGroup | null) => void;
  toggleDesensitized: () => void;
  
  resolveDuplicateGroup: (groupId: string, resolution: string, primaryLeadId?: string) => void;
  updateDedupeRule: (ruleId: string, updates: Partial<DedupeRule>) => void;
  assignLead: (leadId: string, assignee: string, remark?: string) => void;
  handleWarning: (warningId: string) => void;
  addImportFile: (file: ImportFile) => void;
  updateImportFile: (fileId: string, updates: Partial<ImportFile>) => void;
  setFieldMappings: (mappings: FieldMapping[]) => void;
  
  getPendingDuplicateCount: () => number;
  getUnreadWarningCount: () => number;
  getTodayStats: () => { imported: number; valid: number; duplicate: number; duplicateRate: number };
}

export const useAppStore = create<AppState>((set, get) => ({
  leads: mockLeads,
  duplicateGroups: mockDuplicateGroups,
  dedupeRules: mockDedupeRules,
  channelStats: mockChannelStats,
  dailyReports: mockDailyReports,
  assignmentRecords: mockAssignmentRecords,
  warnings: mockWarnings,
  importFiles: [],
  fieldMappings: [],
  
  currentPage: 'dashboard',
  sidebarCollapsed: false,
  
  selectedDuplicateGroup: null,
  showDesensitized: true,
  
  setCurrentPage: (page) => set({ currentPage: page }),
  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
  setSelectedDuplicateGroup: (group) => set({ selectedDuplicateGroup: group }),
  toggleDesensitized: () => set({ showDesensitized: !get().showDesensitized }),
  
  resolveDuplicateGroup: (groupId, resolution, primaryLeadId) => {
    set((state) => ({
      duplicateGroups: state.duplicateGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              status: 'resolved',
              resolution: resolution as any,
              primaryLeadId,
              resolvedTime: new Date().toISOString(),
              resolvedBy: '当前用户',
            }
          : g
      ),
    }));
  },
  
  updateDedupeRule: (ruleId, updates) => {
    set((state) => ({
      dedupeRules: state.dedupeRules.map((r) =>
        r.id === ruleId ? { ...r, ...updates } : r
      ),
    }));
  },
  
  assignLead: (leadId, assignee, remark) => {
    set((state) => ({
      leads: state.leads.map((l) =>
        l.id === leadId ? { ...l, assignee, status: 'valid' as const, updateTime: new Date().toISOString() } : l
      ),
      assignmentRecords: [
        {
          id: Date.now().toString(),
          leadId,
          leadName: state.leads.find((l) => l.id === leadId)?.name || '',
          leadPhone: state.leads.find((l) => l.id === leadId)?.phone || '',
          assignee,
          assignTime: new Date().toISOString(),
          assignBy: '当前用户',
          status: 'active' as const,
          remark,
        },
        ...state.assignmentRecords,
      ],
    }));
  },
  
  handleWarning: (warningId) => {
    set((state) => ({
      warnings: state.warnings.map((w) =>
        w.id === warningId ? { ...w, handled: true } : w
      ),
    }));
  },
  
  addImportFile: (file) => {
    set((state) => ({
      importFiles: [...state.importFiles, file],
    }));
  },
  
  updateImportFile: (fileId, updates) => {
    set((state) => ({
      importFiles: state.importFiles.map((f) =>
        f.id === fileId ? { ...f, ...updates } : f
      ),
    }));
  },
  
  setFieldMappings: (mappings) => set({ fieldMappings: mappings }),
  
  getPendingDuplicateCount: () => {
    return get().duplicateGroups.filter((g) => g.status === 'pending').length;
  },
  
  getUnreadWarningCount: () => {
    return get().warnings.filter((w) => !w.handled).length;
  },
  
  getTodayStats: () => {
    const today = get().dailyReports[get().dailyReports.length - 1];
    return {
      imported: today?.totalImported || 0,
      valid: today?.validLeads || 0,
      duplicate: today?.duplicateLeads || 0,
      duplicateRate: today?.duplicateRate || 0,
    };
  },
}));
