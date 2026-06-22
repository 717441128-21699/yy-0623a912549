import React from 'react';
import ReactECharts from 'echarts-for-react';
import { TrendingUp, TrendingDown, Users, UserCheck, Layers, AlertTriangle, ArrowRight, Clock } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge, { DuplicateTypeBadge, ChannelBadge, StatusBadge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { maskPhone, formatDateTime, cn } from '@/utils';

const Dashboard: React.FC = () => {
  const { leads, duplicateGroups, dailyReports, channelStats, warnings, showDesensitized, getTodayStats, getPendingDuplicateCount, getUnreadWarningCount } = useAppStore();
  const todayStats = getTodayStats();
  const pendingCount = getPendingDuplicateCount();
  const warningCount = getUnreadWarningCount();
  
  const validLeads = leads.filter(l => l.status === 'valid').length;
  const totalLeads = leads.length;
  const validRate = totalLeads > 0 ? Math.round((validLeads / totalLeads) * 100) : 0;
  
  const trendData = dailyReports.slice(-7);
  
  const lineChartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(23, 23, 26, 0.95)',
      borderColor: '#272E3B',
      textStyle: { color: '#E5E6EB' },
    },
    legend: {
      data: ['导入量', '有效线索', '重复线索'],
      textStyle: { color: '#86909C', fontSize: 12 },
      top: 0,
      right: 0,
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
      data: trendData.map(d => d.date.slice(5)),
      axisLine: { lineStyle: { color: '#272E3B' } },
      axisLabel: { color: '#86909C', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#272E3B', type: 'dashed' } },
      axisLabel: { color: '#86909C', fontSize: 11 },
    },
    series: [
      {
        name: '导入量',
        type: 'line',
        smooth: true,
        data: trendData.map(d => d.totalImported),
        lineStyle: { color: '#165DFF', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(22, 93, 255, 0.3)' },
              { offset: 1, color: 'rgba(22, 93, 255, 0.02)' },
            ],
          },
        },
        itemStyle: { color: '#165DFF' },
      },
      {
        name: '有效线索',
        type: 'line',
        smooth: true,
        data: trendData.map(d => d.validLeads),
        lineStyle: { color: '#00B42A', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 180, 42, 0.25)' },
              { offset: 1, color: 'rgba(0, 180, 42, 0.02)' },
            ],
          },
        },
        itemStyle: { color: '#00B42A' },
      },
      {
        name: '重复线索',
        type: 'line',
        smooth: true,
        data: trendData.map(d => d.duplicateLeads),
        lineStyle: { color: '#FF7D00', width: 2 },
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
        itemStyle: { color: '#FF7D00' },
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
        radius: ['55%', '75%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: '#17171A',
          borderWidth: 2,
        },
        label: { show: false },
        emphasis: {
          label: { show: false },
        },
        data: channelStats.map(c => ({
          name: c.name,
          value: c.totalLeads,
          itemStyle: {
            color: c.channel === 'douyin' ? '#000000' :
                   c.channel === 'kuaishou' ? '#FF4906' :
                   c.channel === 'xiaohongshu' ? '#FE2C55' :
                   c.channel === 'feed' ? '#165DFF' : '#86909C',
          },
        })),
      },
    ],
  };
  
  const statCards = [
    {
      title: '今日导入',
      value: todayStats.imported,
      change: '+12.5%',
      trend: 'up',
      icon: Users,
      color: 'primary',
    },
    {
      title: '有效线索',
      value: todayStats.valid,
      change: '+8.3%',
      trend: 'up',
      icon: UserCheck,
      color: 'success',
    },
    {
      title: '重复线索',
      value: todayStats.duplicate,
      change: `${todayStats.duplicateRate}%`,
      trend: 'down',
      icon: Layers,
      color: 'warning',
    },
    {
      title: '待处理预警',
      value: warningCount,
      change: `${pendingCount}条待确认`,
      trend: 'up',
      icon: AlertTriangle,
      color: 'danger',
    },
  ];
  
  const recentDuplicates = duplicateGroups.slice(0, 5);
  const recentWarnings = warnings.filter(w => !w.handled).slice(0, 4);
  
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary-500/15 text-primary-400',
    success: 'bg-success-500/15 text-success-500',
    warning: 'bg-warning-500/15 text-warning-500',
    danger: 'bg-danger-500/15 text-danger-500',
  };
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="overflow-hidden" hover>
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-dark-300 text-sm">{card.title}</p>
                    <p className="text-white text-2xl font-bold mt-2">{card.value}</p>
                  </div>
                  <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', colorClasses[card.color])}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-4">
                  {card.trend === 'up' ? (
                    <TrendingUp className="w-3.5 h-3.5 text-success-500" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-danger-500" />
                  )}
                  <span className={cn('text-xs font-medium', card.trend === 'up' ? 'text-success-500' : 'text-danger-500')}>
                    {card.change}
                  </span>
                  <span className="text-dark-400 text-xs">较昨日</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">线索趋势</h3>
                <p className="text-dark-300 text-xs mt-1">近7天导入与判重数据</p>
              </div>
              <Badge variant="primary">近7天</Badge>
            </div>
          </Card.Header>
          <Card.Body>
            <div className="h-72">
              <ReactECharts option={lineChartOption} style={{ height: '100%', width: '100%' }} />
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">渠道分布</h3>
                <p className="text-dark-300 text-xs mt-1">各渠道线索占比</p>
              </div>
            </div>
          </Card.Header>
          <Card.Body>
            <div className="h-72">
              <ReactECharts option={pieChartOption} style={{ height: '100%', width: '100%' }} />
            </div>
          </Card.Body>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">待处理重复线索</h3>
                <p className="text-dark-300 text-xs mt-1">{pendingCount} 条待人工确认</p>
              </div>
              <button className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1 transition-colors">
                查看全部 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="divide-y divide-dark-500">
              {recentDuplicates.map((group) => (
                <div key={group.id} className="px-5 py-3.5 hover:bg-dark-600/50 transition-colors cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-dark-600 flex items-center justify-center">
                        <Layers className="w-5 h-5 text-dark-300" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-white text-sm font-medium">
                            {group.leads[0]?.name || '未知用户'}
                          </p>
                          <DuplicateTypeBadge type={group.duplicateType} />
                        </div>
                        <p className="text-dark-400 text-xs mt-0.5">
                          {showDesensitized ? maskPhone(group.leads[0]?.phone || '') : group.leads[0]?.phone}
                          {' · '}
                          {group.leads.length} 条重复
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-dark-200 text-sm font-medium">{group.similarityScore}%</p>
                      <p className="text-dark-400 text-xs">相似度</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">预警提醒</h3>
                <p className="text-dark-300 text-xs mt-1">{warningCount} 条未处理</p>
              </div>
              <button className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1 transition-colors">
                查看全部 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="divide-y divide-dark-500">
              {recentWarnings.map((warning) => (
                <div key={warning.id} className="px-5 py-3.5 hover:bg-dark-600/50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
                      warning.severity === 'high' ? 'bg-danger-500/15' :
                      warning.severity === 'medium' ? 'bg-warning-500/15' : 'bg-dark-500'
                    )}>
                      <AlertTriangle className={cn(
                        'w-4 h-4',
                        warning.severity === 'high' ? 'text-danger-500' :
                        warning.severity === 'medium' ? 'text-warning-500' : 'text-dark-300'
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-white text-sm font-medium truncate">{warning.title}</p>
                      </div>
                      <p className="text-dark-400 text-xs mt-1 line-clamp-2">{warning.description}</p>
                      <div className="flex items-center gap-1 mt-2">
                        <Clock className="w-3 h-3 text-dark-400" />
                        <span className="text-dark-400 text-xs">{formatDateTime(warning.createTime)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>
      
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold">渠道效果对比</h3>
              <p className="text-dark-300 text-xs mt-1">各渠道有效线索与转化率统计</p>
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-500">
                  <th className="text-left py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">渠道</th>
                  <th className="text-right py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">总线索</th>
                  <th className="text-right py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">有效线索</th>
                  <th className="text-right py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">重复线索</th>
                  <th className="text-right py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">有效率</th>
                  <th className="text-right py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">转化率</th>
                  <th className="text-right py-3 px-4 text-dark-300 text-xs font-medium uppercase tracking-wider">单条成本</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-500">
                {channelStats.map((channel) => (
                  <tr key={channel.channel} className="hover:bg-dark-600/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <ChannelBadge channel={channel.channel} />
                        <span className="text-white text-sm">{channel.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-white text-sm font-medium">{channel.totalLeads}</td>
                    <td className="py-3.5 px-4 text-right text-success-500 text-sm font-medium">{channel.validLeads}</td>
                    <td className="py-3.5 px-4 text-right text-warning-500 text-sm">{channel.duplicateLeads}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-20 h-1.5 bg-dark-500 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-success-500 rounded-full" 
                            style={{ width: `${channel.validRate}%` }}
                          />
                        </div>
                        <span className="text-dark-200 text-sm w-12 text-right">{channel.validRate}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-primary-400 text-sm">{channel.conversionRate}%</td>
                    <td className="py-3.5 px-4 text-right text-white text-sm">¥{channel.costPerLead}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;
