import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Dashboard from '@/pages/Dashboard';
import LeadImport from '@/pages/LeadImport';
import DedupeRules from '@/pages/DedupeRules';
import DuplicatePool from '@/pages/DuplicatePool';
import ManualVerify from '@/pages/ManualVerify';
import ChannelAttribution from '@/pages/ChannelAttribution';
import AssignmentRecords from '@/pages/AssignmentRecords';
import Reports from '@/pages/Reports';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: '工作台', subtitle: '今日数据概览与待办提醒' },
  '/lead-import': { title: '线索导入', subtitle: '批量导入各渠道线索数据' },
  '/dedupe-rules': { title: '判重规则', subtitle: '配置重复判定规则与权重' },
  '/duplicate-pool': { title: '疑似重复池', subtitle: '查看系统识别的重复线索' },
  '/manual-verify': { title: '人工确认', subtitle: '审核并处理疑似重复线索' },
  '/channel-attribution': { title: '渠道归因', subtitle: '多渠道线索来源分析' },
  '/assignment-records': { title: '分配记录', subtitle: '跟进人分配历史与预警' },
  '/reports': { title: '数据报表', subtitle: '判重效果与渠道效果统计' },
};

const App: React.FC = () => {
  const getPageInfo = (path: string) => {
    return pageTitles[path] || { title: '线索判重工作台', subtitle: '' };
  };
  
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-gradient-dark overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Routes>
            <Route
              path="*"
              element={
                <CurrentPageHeader getPageInfo={getPageInfo} />
              }
            />
          </Routes>
          <main className="flex-1 overflow-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/lead-import" element={<LeadImport />} />
              <Route path="/dedupe-rules" element={<DedupeRules />} />
              <Route path="/duplicate-pool" element={<DuplicatePool />} />
              <Route path="/manual-verify" element={<ManualVerify />} />
              <Route path="/channel-attribution" element={<ChannelAttribution />} />
              <Route path="/assignment-records" element={<AssignmentRecords />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
};

const CurrentPageHeader: React.FC<{
  getPageInfo: (path: string) => { title: string; subtitle: string };
}> = ({ getPageInfo }) => {
  const path = window.location.pathname;
  const info = getPageInfo(path);
  return <Header title={info.title} subtitle={info.subtitle} />;
};

export default App;
