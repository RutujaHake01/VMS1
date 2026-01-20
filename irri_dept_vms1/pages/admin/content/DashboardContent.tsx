import React, { useState, useEffect } from 'react';
import type { Language } from '../../../App';
import { Button, Menu, MenuTrigger, MenuList, MenuItem, Spinner, MenuPopover } from '@fluentui/react-components';
import { EChartsOption } from 'echarts';
import EChartsWrapper from '../../../components/admin/charts/EChartsWrapper';
import { getFilteredDashboardData, DateRange } from '../../../utils/mockDatabase';
import MeetingAlert from '../../../components/admin/dashboard/MeetingAlert';

interface DashboardContentProps {
    lang: Language;
}

const content = {
    en: {
        title: "Irrigation Dept. Dashboard",
        filter: "Time Range:",
        kpi: { visitors: 'Total Visitors', liveInside: 'Active Passes', overstay: 'Overstay Alerts', health: 'Security Level' },
        charts: { trend: 'Visitor Inflow Trend', status: 'Current Status Overview', departments: 'Departmental Load', efficiency: 'Avg. Check-in Time' },
    },
    hi: {
        title: 'सिंचाई विभाग डैशबोर्ड',
        filter: "समय सीमा:",
        kpi: { visitors: 'कुल आगंतुक', liveInside: 'सक्रिय पास', overstay: 'ओवरस्टे अलर्ट', health: 'सुरक्षा स्तर' },
        charts: { trend: 'आगंतुक आगमन रुझान', status: 'वर्तमान स्थिति अवलोकन', departments: 'विभागीय भार', efficiency: 'औसत चेक-इन समय' },
    },
    mr: {
        title: 'जलसंपदा विभाग डॅशबोर्ड',
        filter: "कालावधी:",
        kpi: { visitors: 'एकूण अभ्यागत', liveInside: 'सक्रिय पास', overstay: 'ओव्हरस्टे अलर्ट', health: 'सुरक्षा स्तर' },
        charts: { trend: 'अभ्यागत येण्याचा कल', status: 'सद्यस्थिती आढावा', departments: 'विभागीय भार', efficiency: 'सरासरी चेक-इन वेळ' },
    }
};

const KpiCard: React.FC<{ title: string; value: string; icon: string; accentColor: string; subText?: string }> = ({ title, value, icon, accentColor, subText }) => (
    <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800 overflow-hidden relative group hover:shadow-md transition-all duration-300">
        <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: accentColor }}></div>
        <div className="p-5 pl-7 flex justify-between items-start">
            <div>
                <p className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">{title}</p>
                <div className="flex items-baseline gap-2 mt-1">
                    <h3 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100">{value}</h3>
                    {subText && <span className="text-xs font-medium text-neutral-400">{subText}</span>}
                </div>
            </div>
            <span className="material-symbols-outlined text-3xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ color: accentColor }}>{icon}</span>
        </div>
    </div>
);

const ChartContainer: React.FC<{ title: string; children: React.ReactNode; isLoading: boolean }> = ({ title, children, isLoading }) => (
    <div className="bg-white dark:bg-neutral-900 p-6 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800 flex flex-col h-[400px]">
        <h3 className="font-heading font-semibold text-lg text-neutral-700 dark:text-neutral-200 mb-4 border-b border-neutral-100 dark:border-neutral-800 pb-2">{title}</h3>
        <div className="flex-grow w-full h-full relative">
            {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-black/50 z-10">
                    <Spinner size="large" appearance="primary" label="Syncing..." />
                </div>
            ) : children}
        </div>
    </div>
);

const DashboardContent: React.FC<DashboardContentProps> = ({ lang }) => {
    const t = content[lang];
    const [range, setRange] = useState<DateRange>('Today');
    const [loading, setLoading] = useState(true);
    
    const [trendOpt, setTrendOpt] = useState<EChartsOption>({});
    const [statusOpt, setStatusOpt] = useState<EChartsOption>({});
    const [deptOpt, setDeptOpt] = useState<EChartsOption>({});
    const [efficiencyOpt, setEfficiencyOpt] = useState<EChartsOption>({});
    const [kpiData, setKpiData] = useState({ visitors: '-', liveInside: '-', overstay: '-', health: '-' });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const data = await getFilteredDashboardData(range);
            setKpiData(data.kpi);

            setTrendOpt({
                tooltip: { trigger: 'axis' },
                grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
                xAxis: { type: 'category', boundaryGap: false, data: data.trendChart.xAxis },
                yAxis: { type: 'value' },
                series: [{
                    name: 'Visitors', type: 'line', smooth: true,
                    lineStyle: { width: 3, color: '#005F99' },
                    areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(0, 95, 153, 0.3)' }, { offset: 1, color: 'rgba(0, 95, 153, 0)' }] } },
                    data: data.trendChart.data
                }]
            });

            setStatusOpt({
                tooltip: { trigger: 'item' },
                legend: { bottom: '0%', left: 'center' },
                series: [{
                    name: 'Status', type: 'pie', radius: ['40%', '70%'], avoidLabelOverlap: false,
                    itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
                    label: { show: false, position: 'center' },
                    emphasis: { label: { show: true, fontSize: 20, fontWeight: 'bold' } },
                    data: data.statusData.map(d => ({ ...d, itemStyle: { color: d.name.includes('Overstay') ? '#B00020' : undefined } }))
                }]
            });

            setDeptOpt({
                tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
                xAxis: { type: 'value' },
                yAxis: { type: 'category', data: data.departmentData.map(d => d.name) },
                series: [{ name: 'Visitors', type: 'bar', data: data.departmentData.map(d => d.value), itemStyle: { color: '#D97706' } }]
            });

            setEfficiencyOpt({
                 series: [{
                    type: 'gauge',
                    progress: { show: true, width: 10 },
                    axisLine: { lineStyle: { width: 10 } },
                    detail: { valueAnimation: true, fontSize: 20, offsetCenter: [0, '70%'] },
                    data: [{ value: 85, name: 'Efficiency' }]
                 }]
            });

            setLoading(false);
        };
        fetchData();
    }, [range]);

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{t.title}</h1>
                
                <div className="flex items-center gap-3">
                    <MeetingAlert />

                    <Menu>
                        <MenuTrigger disableButtonEnhancement>
                            <Button>{range}</Button>
                        </MenuTrigger>
                        <MenuPopover>
                            <MenuList>
                                {['Today', 'Yesterday', 'This Week'].map((r) => (
                                    <MenuItem key={r} onClick={() => setRange(r as DateRange)}>{r}</MenuItem>
                                ))}
                            </MenuList>
                        </MenuPopover>
                    </Menu>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard title={t.kpi.visitors} value={kpiData.visitors} icon="groups" accentColor="#005F99" />
                <KpiCard title={t.kpi.liveInside} value={kpiData.liveInside} icon="id_card" accentColor="#0B6E4F" subText="Active" />
                <KpiCard title={t.kpi.overstay} value={kpiData.overstay} icon="warning" accentColor="#B00020" />
                <KpiCard title={t.kpi.health} value={kpiData.health} icon="shield" accentColor="#D97706" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartContainer title={t.charts.trend} isLoading={loading}><EChartsWrapper option={trendOpt} /></ChartContainer>
                <ChartContainer title={t.charts.departments} isLoading={loading}><EChartsWrapper option={deptOpt} /></ChartContainer>
                <ChartContainer title={t.charts.status} isLoading={loading}><EChartsWrapper option={statusOpt} /></ChartContainer>
                <ChartContainer title={t.charts.efficiency} isLoading={loading}><EChartsWrapper option={efficiencyOpt} /></ChartContainer>
            </div>
        </div>
    );
};

export default DashboardContent;