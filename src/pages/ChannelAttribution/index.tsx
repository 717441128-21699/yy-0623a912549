import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { GitBranch, TrendingUp, Users, DollarSign, BarChart3, PieChart } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge, { ChannelBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { cn } from '@/utils';
import { ChannelType } from '@/types';

const ChannelAttribution: React.FC = () => {
  const { channelStats, dailyReports, leads } = useAppStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'cross-channel' | 'conversion'>('overview');
  
  const multiChannelCount = leads.filter(l => {
    const samePhoneLeads = leads.filter(ll => ll.phone === l.phone);
    const channels = new Set(samePhoneLeads.map(ll => ll.channel));
    return channels.size > 1;
  }).length;
  
  const barChartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(23, 23, 26, 0.95)',
      borderColor: '#272E3B',
      textStyle: { color: '#E5E6EB' },
    },
    legend: {
      data: ['有效线索', '重复线索', '转化率'],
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
      data: channelStats.map(c => c.name),
      axisLine: { lineStyle: { color: '#272E3B' } },
      axisLabel: { color: '#86909C', fontSize: 12 },
    },
    yAxis: [
      {
        type: 'value',
        name: '线索数',
        splitLine: { lineStyle: { color: '#272E3B', type: 'dashed' } },
        axisLabel: { color: '#86909C', fontSize: 11 },
        nameTextStyle: { color: '#86909C', fontSize: 11 },
      },
      {
        type: 'value',
        name: '转化率',
        splitLine: { show: false },
        axisLabel: { color: '#86909C', fontSize: 11, formatter: '{value}%' },
        nameTextStyle: { color: '#86909C', fontSize: 11 },
        min: 0,
        max: 25,
      },
    ],
    series: [
      {
        name: '有效线索',
        type: 'bar',
        barWidth: 20,
        data: channelStats.map(c => c.validLeads),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#165DFF' },
              { offset: 1, color: '#0E42CC' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      },
      {
        name: '重复线索',
        type: 'bar',
        barWidth: 20,
        data: channelStats.map(c => c.duplicateLeads),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#FF7D00' },
              { offset: 1, color: '#CC6400' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      },
      {
        name: '转化率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: channelStats.map(c => c.conversionRate),
        lineStyle: { color: '#00B42A', width: 2 },
        itemStyle: { color: '#00B42A' },
        symbol: 'circle',
        symbolSize: 8,
      },
    ],
  };
  
  const funnelData = [
    { value: 3151, name: '曝光点击' },
    { value: 1523, name: '留资咨询' },
    { value: 1089, name: '有效线索' },
    { value: 324, name: '到院面诊' },
    { value: 156, name: '成交转化' },
  ];
  
  const funnelChartOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(23, 23, 26, 0.95)',
      borderColor: '#272E3B',
      textStyle: { color: '#E5E6EB' },
      formatter: '{b}: {c} ({d}%)',
    },
    series: [
      {
        type: 'funnel',
        left: '10%',
        top: 20,
        bottom: 20,
        width: '80%',
        min: 0,
        max: 4000,
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside',
          color: '#fff',
          fontSize: 12,
        },
        itemStyle: {
          borderColor: '#17171A',
          borderWidth: 2,
        },
        data: [
          { value: 3151, name: '曝光点击', itemStyle: { color: '#165DFF' } },
          { value: 1523, name: '留资咨询', itemStyle: { color: '#722ED1' } },
          { value: 1089, name: '有效线索', itemStyle: { color: '#00B42A' } },
          { value: 324, name: '到院面诊', itemStyle: { color: '#FF7D00' } },
          { value: 156, name: '成交转化', itemStyle: { color: '#F53F3F' } },
        ],
      },
    ],
  };
  
  const crossChannelData = [
    { from: '抖音', to: '小红书', value: 86 },
    { from: '抖音', to: '快手', value: 52 },
    { from: '抖音', to: '信息流', value: 124 },
    { from: '小红书', to: '抖音', value: 68 },
    { from: '小红书', to: '快手', value: 34 },
    { from: '快手', to: '抖音', value: 45 },
    { from: '快手', to: '信息流', value: 56 },
    { from: '信息流', to: '抖音', value: 98 },
    { from: '信息流', to: '小红书', value: 72 },
  ];
  
  const tabs = [
    { key: 'overview', label: '渠道概览', icon: BarChart3 },
    { key: 'cross-channel', label: '跨渠道分析', icon: GitBranch },
    { key: 'conversion', label: '转化漏斗', icon: TrendingUp },
  ];
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <Card>
        <Card.Body className="pb-3">
          <div className="flex items-center gap-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-dark-300 hover:bg-dark-600 hover:text-white'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </Card.Body>
      </Card>
      
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {channelStats.map((channel) => (
              <Card key={channel.channel} hover>
                <Card.Body>
                  <div className="flex items-start justify-between mb-4">
                    <ChannelBadge channel={channel.channel} />
                    <div className="w-10 h-10 rounded-xl bg-dark-600 flex items-center justify-center">
                      <Users className="w-5 h-5 text-dark-300" />
                    </div>
                  </div>
                  <p className="text-white text-2xl font-bold">{channel.totalLeads}</p>
                  <p className="text-dark-400 text-sm mt-1">总线索数</p>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dark-400">有效率</span>
                      <span className="text-success-500 font-medium">{channel.validRate}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-dark-500 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-success-600 to-success-500 rounded-full"
                        style={{ width: `${channel.validRate}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-dark-500 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-dark-400 text-xs">转化率</p>
                      <p className="text-primary-400 font-medium mt-1">{channel.conversionRate}%</p>
                    </div>
                    <div>
                      <p className="text-dark-400 text-xs">单条成本</p>
                      <p className="text-white font-medium mt-1">¥{channel.costPerLead}</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
          
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold">渠道效果对比</h3>
                  <p className="text-dark-300 text-xs mt-1">各渠道线索量与转化率对比</p>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="h-80">
                <ReactECharts option={barChartOption} style={{ height: '100%', width: '100%' }} />
              </div>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h3 className="text-white font-semibold">渠道明细数据</h3>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-500 bg-dark-600/30">
                      <th className="text-left py-3 px-5 text-dark-300 text-xs font-medium">渠道</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">总线索</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">有效线索</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">重复线索</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">有效率</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">转化率</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">单条成本</th>
                      <th className="text-right py-3 px-5 text-dark-300 text-xs font-medium">ROI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-500">
                    {channelStats.map((channel) => (
                      <tr key={channel.channel} className="hover:bg-dark-600/30 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <ChannelBadge channel={channel.channel} />
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right text-white font-medium">{channel.totalLeads}</td>
                        <td className="py-4 px-5 text-right text-success-500 font-medium">{channel.validLeads}</td>
                        <td className="py-4 px-5 text-right text-warning-500">{channel.duplicateLeads}</td>
                        <td className="py-4 px-5 text-right">
                          <span className="text-dark-200">{channel.validRate}%</span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <span className="text-primary-400">{channel.conversionRate}%</span>
                        </td>
                        <td className="py-4 px-5 text-right text-white">¥{channel.costPerLead}</td>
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
        </>
      )}
      
      {activeTab === 'cross-channel' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card>
              <Card.Body>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/15 flex items-center justify-center">
                    <GitBranch className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white text-2xl font-bold">{multiChannelCount}</p>
                    <p className="text-dark-400 text-sm">跨渠道留资用户</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-500/15 flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary-400" />
                  </div>
                  <div>
                    <p className="text-white text-2xl font-bold">2.3</p>
                    <p className="text-dark-400 text-sm">人均接触渠道数</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
            
            <Card>
              <Card.Body>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-success-500/15 flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-success-500" />
                  </div>
                  <div>
                    <p className="text-white text-2xl font-bold">+23.5%</p>
                    <p className="text-dark-400 text-sm">多渠道转化率提升</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
          
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold">跨渠道转化路径</h3>
                  <p className="text-dark-300 text-xs mt-1">用户在不同渠道间的流转情况</p>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-white font-medium mb-4">热门转化路径</h4>
                  <div className="space-y-3">
                    {[
                      { path: ['抖音', '小红书', '到院'], count: 48, rate: 35 },
                      { path: ['信息流', '抖音', '到院'], count: 36, rate: 28 },
                      { path: ['小红书', '抖音', '到院'], count: 28, rate: 22 },
                      { path: ['快手', '抖音', '到院'], count: 18, rate: 15 },
                      { path: ['信息流', '小红书', '到院'], count: 15, rate: 12 },
                    ].map((item, i) => (
                      <div key={i} className="p-3 rounded-lg bg-dark-600/30">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {item.path.map((p, j) => (
                              <React.Fragment key={j}>
                                <span className="text-dark-200 text-sm font-medium">{p}</span>
                                {j < item.path.length - 1 && (
                                  <span className="text-dark-500">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                          <Badge variant="primary">{item.count}人</Badge>
                        </div>
                        <div className="w-full h-1.5 bg-dark-500 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full"
                            style={{ width: `${item.rate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-white font-medium mb-4">渠道流向矩阵</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className="p-2 text-dark-400 text-xs font-medium"></th>
                          {['抖音', '快手', '小红书', '信息流'].map(ch => (
                            <th key={ch} className="p-2 text-dark-400 text-xs font-medium text-center">
                              {ch}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: '抖音', values: ['-', 52, 86, 124] },
                          { name: '快手', values: [45, '-', 34, 56] },
                          { name: '小红书', values: [68, '-', '-', '-'] },
                          { name: '信息流', values: [98, 56, 72, '-'] },
                        ].map((row, i) => (
                          <tr key={i}>
                            <td className="p-2 text-dark-200 text-sm font-medium">{row.name}</td>
                            {row.values.map((v, j) => (
                              <td key={j} className="p-2 text-center">
                                {v === '-' ? (
                                  <span className="text-dark-500">-</span>
                                ) : (
                                  <span className="text-primary-400 text-sm">{v}</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-dark-400 text-xs mt-4">
                    * 行表示来源渠道，列表示后续接触渠道
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </>
      )}
      
      {activeTab === 'conversion' && (
        <>
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold">转化漏斗</h3>
                  <p className="text-dark-300 text-xs mt-1">从曝光到成交的全链路转化</p>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="h-96 max-w-lg mx-auto">
                <ReactECharts option={funnelChartOption} style={{ height: '100%', width: '100%' }} />
              </div>
            </Card.Body>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {funnelData.map((item, i) => (
              <Card key={item.name}>
                <Card.Body>
                  <p className="text-dark-400 text-sm">{item.name}</p>
                  <p className="text-white text-2xl font-bold mt-2">{item.value}</p>
                  {i > 0 && (
                    <p className="text-warning-500 text-xs mt-2">
                      转化率 {((item.value / funnelData[i - 1].value) * 100).toFixed(1)}%
                    </p>
                  )}
                </Card.Body>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ChannelAttribution;
