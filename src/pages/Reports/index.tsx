import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { BarChart3, Calendar, Download, FileText, TrendingUp, TrendingDown, Layers, Users, CheckCircle, XCircle } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { cn } from '@/utils';

const Reports: React.FC = () => {
  const { dailyReports, channelStats, duplicateGroups, leads } = useAppStore();
  const [dateRange, setDateRange] = useState<'7' | '14' | '30'>('14');
  const [reportType, setReportType] = useState<'daily' | 'channel' | 'dedupe'>('daily');
  
  const reports = dailyReports.slice(-Number(dateRange));
  
  const lineChartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(23, 23, 26, 0.95)',
      borderColor: '#272E3B',
      textStyle: { color: '#E5E6EB' },
    },
    legend: {
      data: ['导入量', '有效线索', '重复率'],
      textStyle: { color: '#86909C', fontSize: 12 },
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: reports.map(d => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#272E3B' } },
      axisLabel: { color: '#86909C', fontSize: 11 },
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        splitLine: { lineStyle: { color: '#272E3B', type: 'dashed' } },
        axisLabel: { color: '#86909C', fontSize: 11 },
        nameTextStyle: { color: '#86909C', fontSize: 11 },
      },
      {
        type: 'value',
        name: '重复率',
        splitLine: { show: false },
        axisLabel: { color: '#86909C', fontSize: 11, formatter: '{value}%' },
        nameTextStyle: { color: '#86909C', fontSize: 11 },
        min: 0,
        max: 40,
      },
    ],
    series: [
      {
        name: '导入量',
        type: 'bar',
        barWidth: 12,
        data: reports.map(d => d.totalImported),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#165DFF' },
              { offset: 1, color: '#0E42CC' },
            ],
          },
          borderRadius: [2, 2, 0, 0],
        },
      },
      {
        name: '有效线索',
        type: 'bar',
        barWidth: 12,
        data: reports.map(d => d.validLeads),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#00B42A' },
              { offset: 1, color: '#007D1D' },
            ],
          },
          borderRadius: [2, 2, 0, 0],
        },
      },
      {
        name: '重复率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: reports.map(d => d.duplicateRate),
        lineStyle: { color: '#FF7D00', width: 2 },
        itemStyle: { color: '#FF7D00' },
        symbol: 'circle',
        symbolSize: 6,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 125, 0, 0.2)' },
              { offset: 1, color: 'rgba(255, 125, 0, 0.02)' },
            ],
          },
        },
      },
    ],
  };
  
  const pieChartOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(23, 23, 26, 0.95)',
      borderColor: '#272E3B',
      textStyle: { color: '#E5E6EB' },
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#C9CDD4', fontSize: 12 },
      itemWidth: 10,
      itemHeight: 10,
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: '#17171A',
          borderWidth: 2,
        },
        label: { show: false },
        data: [
          { value: leads.filter(l => l.status === 'valid').length, name: '有效线索', itemStyle: { color: '#00B42A' } },
          { value: leads.filter(l => l.status === 'pending').length, name: '待处理', itemStyle: { color: '#FF7D00' } },
          { value: leads.filter(l => l.status === 'duplicate').length, name: '重复线索', itemStyle: { color: '#F53F3F' } },
          { value: leads.filter(l => l.status === 'merged').length, name: '已合并', itemStyle: { color: '#722ED1' } },
          { value: leads.filter(l => l.status === 'rejected').length, name: '已驳回', itemStyle: { color: '#86909C' } },
        ],
      },
    ],
  };
  
  const totalStats = {
    totalImported: reports.reduce((sum, d) => sum + d.totalImported, 0),
    totalValid: reports.reduce((sum, d) => sum + d.validLeads, 0),
    totalDuplicate: reports.reduce((sum, d) => sum + d.duplicateLeads, 0),
    avgDuplicateRate: Math.round(reports.reduce((sum, d) => sum + d.duplicateRate, 0) / reports.length * 10) / 10,
    totalMerged: reports.reduce((sum, d) => sum + d.mergedLeads, 0),
    totalRejected: reports.reduce((sum, d) => sum + d.rejectedLeads, 0),
  };
  
  const dateRanges = [
    { value: '7', label: '近7天' },
    { value: '14', label: '近14天' },
    { value: '30', label: '近30天' },
  ];
  
  const reportTypes = [
    { key: 'daily', label: '每日判重报表', icon: FileText },
    { key: 'channel', label: '渠道效果分析', icon: BarChart3 },
    { key: 'dedupe', label: '判重效果统计', icon: Layers },
  ];
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <Card>
        <Card.Body className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {reportTypes.map(type => {
                const Icon = type.icon;
                const isActive = reportType === type.key;
                return (
                  <button
                    key={type.key}
                    onClick={() => setReportType(type.key as any)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary-500/20 text-primary-400'
                        : 'text-dark-300 hover:bg-dark-600 hover:text-white'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {type.label}
                  </button>
                );
              })}
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-dark-600 rounded-lg p-1">
                {dateRanges.map(range => (
                  <button
                    key={range.value}
                    onClick={() => setDateRange(range.value as any)}
                    className={cn(
                      'px-3 py-1.5 text-xs font-medium rounded-md transition-all',
                      dateRange === range.value
                        ? 'bg-primary-500 text-white'
                        : 'text-dark-300 hover:text-white'
                    )}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
              
              <Button variant="secondary" size="sm" icon={<Calendar className="w-4 h-4" />}>
                自定义日期
              </Button>
              
              <Button size="sm" icon={<Download className="w-4 h-4" />}>
                导出报表
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>
      
      {reportType === 'daily' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card hover>
              <Card.Body>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-dark-400 text-sm">总导入量</p>
                    <p className="text-white text-2xl font-bold mt-2">{totalStats.totalImported}</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-primary-500/15 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-400" />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <TrendingUp className="w-3.5 h-3.5 text-success-500" />
                  <span className="text-success-500 text-xs font-medium">+12.5%</span>
                  <span className="text-dark-400 text-xs">较上周期</span>
                </div>
              </Card.Body>
            </Card>
            
            <Card hover>
              <Card.Body>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-dark-400 text-sm">有效线索</p>
                    <p className="text-success-500 text-2xl font-bold mt-2">{totalStats.totalValid}</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-success-500/15 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-success-500" />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <TrendingUp className="w-3.5 h-3.5 text-success-500" />
                  <span className="text-success-500 text-xs font-medium">+8.3%</span>
                  <span className="text-dark-400 text-xs">较上周期</span>
                </div>
              </Card.Body>
            </Card>
            
            <Card hover>
              <Card.Body>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-dark-400 text-sm">平均重复率</p>
                    <p className="text-warning-500 text-2xl font-bold mt-2">{totalStats.avgDuplicateRate}%</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-warning-500/15 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-warning-500" />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <TrendingDown className="w-3.5 h-3.5 text-success-500" />
                  <span className="text-success-500 text-xs font-medium">-2.1%</span>
                  <span className="text-dark-400 text-xs">较上周期</span>
                </div>
              </Card.Body>
            </Card>
            
            <Card hover>
              <Card.Body>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-dark-400 text-sm">已驳回</p>
                    <p className="text-danger-500 text-2xl font-bold mt-2">{totalStats.totalRejected}</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-danger-500/15 flex items-center justify-center">
                    <XCircle className="w-5 h-5 text-danger-500" />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <TrendingUp className="w-3.5 h-3.5 text-danger-500" />
                  <span className="text-danger-500 text-xs font-medium">+1.2%</span>
                  <span className="text-dark-400 text-xs">较上周期</span>
                </div>
              </Card.Body>
            </Card>
          </div>
          
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">每日判重趋势</h3>
              <p className="text-dark-300 text-xs mt-1">近{dateRange}天线索导入与判重数据</p>
            </Card.Header>
            <Card.Body>
              <div className="h-80">
                <ReactECharts option={lineChartOption} style={{ height: '100%', width: '100%' }} />
              </div>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">每日明细</h3>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-500 bg-dark-600/30">
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">日期</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">导入量</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">有效线索</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">重复线索</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">重复率</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">已合并</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">已驳回</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-500">
                    {[...reports].reverse().map((report, index) => (
                      <tr key={index} className="hover:bg-dark-600/30 transition-colors">
                        <td className="py-3.5 px-5 text-white font-medium">{report.date}</td>
                        <td className="py-3.5 px-5 text-right text-white">{report.totalImported}</td>
                        <td className="py-3.5 px-5 text-right text-success-500 font-medium">{report.validLeads}</td>
                        <td className="py-3.5 px-5 text-right text-warning-500">{report.duplicateLeads}</td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 bg-dark-500 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-warning-500 rounded-full" 
                                style={{ width: `${report.duplicateRate}%` }}
                              />
                            </div>
                            <span className="text-dark-200 text-sm w-12 text-right">{report.duplicateRate}%</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-right text-primary-400">{report.mergedLeads}</td>
                        <td className="py-3.5 px-5 text-right text-danger-500">{report.rejectedLeads}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </>
      )}
      
      {reportType === 'channel' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">渠道有效线索占比</h3>
            </Card.Header>
            <Card.Body>
              <div className="h-72">
                <ReactECharts option={pieChartOption} style={{ height: '100%', width: '100%' }} />
              </div>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">渠道ROI排行</h3>
            </Card.Header>
            <Card.Body className="space-y-4">
              {[
                { name: '小红书', roi: 3.8, change: '+0.5' },
                { name: '抖音', roi: 3.2, change: '+0.3' },
                { name: '快手', roi: 2.9, change: '-0.2' },
                { name: '信息流', roi: 2.5, change: '+0.1' },
              ].map((channel, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="text-white font-medium w-16">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm">{channel.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary-400 font-bold">{channel.roi}x</span>
                        <span className={cn(
                          'text-xs',
                          channel.change.startsWith('+') ? 'text-success-500' : 'text-danger-500'
                        )}>
                          {channel.change}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-dark-500 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full"
                        style={{ width: `${(channel.roi / 4) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
          
          <Card className="lg:col-span-2">
            <Card.Header>
              <h3 className="text-white font-semibold">渠道效果明细表</h3>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-500 bg-dark-600/30">
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">渠道</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">投入费用</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">曝光量</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">点击量</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">线索量</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">到院量</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">成交量</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">ROI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-500">
                    {channelStats.map((channel) => (
                      <tr key={channel.channel} className="hover:bg-dark-600/30 transition-colors">
                        <td className="py-4 px-5 text-white font-medium">{channel.name}</td>
                        <td className="py-4 px-5 text-right text-white">¥{(channel.totalLeads * channel.costPerLead).toLocaleString()}</td>
                        <td className="py-4 px-5 text-right text-dark-200">{(channel.totalLeads * 25).toLocaleString()}</td>
                        <td className="py-4 px-5 text-right text-dark-200">{(channel.totalLeads * 3.2).toFixed(0)}</td>
                        <td className="py-4 px-5 text-right text-primary-400 font-medium">{channel.totalLeads}</td>
                        <td className="py-4 px-5 text-right text-success-500">
                          {Math.round(channel.validLeads * 0.3)}
                        </td>
                        <td className="py-4 px-5 text-right text-warning-500">
                          {Math.round(channel.validLeads * channel.conversionRate / 100)}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <Badge variant="success">{(channel.conversionRate * 3.5).toFixed(1)}x</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </div>
      )}
      
      {reportType === 'dedupe' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">重复类型分布</h3>
            </Card.Header>
            <Card.Body>
              <div className="space-y-5">
                {[
                  { type: '完全重复', count: 28, percent: 35, color: '#F53F3F' },
                  { type: '手机号近似', count: 22, percent: 28, color: '#FF7D00' },
                  { type: '同人多渠道', count: 18, percent: 22, color: '#722ED1' },
                  { type: '老客再咨询', count: 12, percent: 15, color: '#00B42A' },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-dark-200 text-sm">{item.type}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-white font-medium">{item.count}条</span>
                        <span className="text-dark-400 text-sm">{item.percent}%</span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-dark-500 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all"
                        style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">判重处理效率</h3>
            </Card.Header>
            <Card.Body>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-dark-600/30">
                  <p className="text-dark-400 text-sm">待处理组</p>
                  <p className="text-warning-500 text-2xl font-bold mt-2">
                    {duplicateGroups.filter(g => g.status === 'pending').length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-dark-600/30">
                  <p className="text-dark-400 text-sm">已处理组</p>
                  <p className="text-success-500 text-2xl font-bold mt-2">
                    {duplicateGroups.filter(g => g.status === 'resolved').length}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-dark-600/30">
                  <p className="text-dark-400 text-sm">平均处理时长</p>
                  <p className="text-primary-400 text-2xl font-bold mt-2">8.5分钟</p>
                </div>
                <div className="p-4 rounded-xl bg-dark-600/30">
                  <p className="text-dark-400 text-sm">处理准确率</p>
                  <p className="text-success-500 text-2xl font-bold mt-2">98.2%</p>
                </div>
              </div>
            </Card.Body>
          </Card>
          
          <Card className="lg:col-span-2">
            <Card.Header>
              <h3 className="text-white font-semibold">判重效果统计</h3>
            </Card.Header>
            <Card.Body>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-xl bg-primary-500/10 border border-primary-500/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
                      <Layers className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">累计节省成本</p>
                      <p className="text-dark-400 text-sm">避免重复投放浪费</p>
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-primary-400">¥128,560</p>
                </div>
                
                <div className="p-5 rounded-xl bg-success-500/10 border border-success-500/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-success-500/20 flex items-center justify-center">
                      <Users className="w-6 h-6 text-success-500" />
                    </div>
                    <div>
                      <p className="text-white font-medium">有效线索提升</p>
                      <p className="text-dark-400 text-sm">去重后有效率提升</p>
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-success-500">+23.6%</p>
                </div>
                
                <div className="p-5 rounded-xl bg-warning-500/10 border border-warning-500/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-warning-500/20 flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-warning-500" />
                    </div>
                    <div>
                      <p className="text-white font-medium">渠道归因准确</p>
                      <p className="text-dark-400 text-sm">跨渠道归属准确率</p>
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-warning-500">95.8%</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Reports;
