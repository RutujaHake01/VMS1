import React, { useState, useEffect } from 'react';
import type { Language } from '../../../App';
import { Button, Avatar, Input, Badge, Spinner } from '@fluentui/react-components';
import { EChartsOption } from 'echarts';
import EChartsWrapper from '../../../components/admin/charts/EChartsWrapper';
import { getClerkDashboardData, ClerkDashboardData } from '../../../utils/mockDatabase';
import MeetingAlert from '../../../components/admin/dashboard/MeetingAlert';

interface Props { lang: Language; }

const content = {
    en: {
        title: "Reception Dashboard",
        expected: "Expected",
        checkedIn: "Checked In",
        trend: "Hourly Footfall Trend",
        visitorCheckIn: "Visitor Check-In",
        scanQr: "Scan QR or enter Pass ID",
        enterPassId: "Enter Pass ID",
        checkIn: "Check In",
        newWalkIn: "New Walk-In",
        registerVisitor: "Register visitor without appointment",
        openForm: "Open Registration Form",
        recentActivity: "Recent Gate Activity",
        statusIn: "CHECKED IN",
        statusOut: "CHECKED OUT"
    },
    hi: {
        title: "रिसेप्शन डैशबोर्ड",
        expected: "अपेक्षित",
        checkedIn: "चेक-इन किया",
        trend: "प्रति घंटा आगमन रुझान",
        visitorCheckIn: "आगंतुक चेक-इन",
        scanQr: "QR स्कैन करें या पास आईडी दर्ज करें",
        enterPassId: "पास आईडी दर्ज करें",
        checkIn: "चेक इन",
        newWalkIn: "नया वॉक-इन",
        registerVisitor: "बिना अपॉइंटमेंट आगंतुक पंजीकृत करें",
        openForm: "पंजीकरण फॉर्म खोलें",
        recentActivity: "हाल की गेट गतिविधि",
        statusIn: "अंदर",
        statusOut: "बाहर"
    },
    mr: {
        title: "स्वागतकक्ष डॅशबोर्ड",
        expected: "अपेक्षित",
        checkedIn: "चेक-इन केले",
        trend: "तासाप्रमाणे येणाऱ्यांची संख्या",
        visitorCheckIn: "अभ्यागत चेक-इन",
        scanQr: "QR स्कॅन करा किंवा पास आयडी टाका",
        enterPassId: "पास आयडी टाका",
        checkIn: "चेक इन",
        newWalkIn: "नवीन वॉक-इन",
        registerVisitor: "अपॉइंटमेंटशिवाय अभ्यागताची नोंदणी करा",
        openForm: "नोंदणी फॉर्म उघडा",
        recentActivity: "अलीकडील गेट क्रियाकलाप",
        statusIn: "आत",
        statusOut: "बाहेर"
    }
};

const ClerkDashboardContent: React.FC<Props> = ({ lang }) => {
    const t = content[lang];
    const [checkInId, setCheckInId] = useState('');
    const [data, setData] = useState<ClerkDashboardData | null>(null);
    const [chartOpt, setChartOpt] = useState<EChartsOption>({});
    
    useEffect(() => {
        getClerkDashboardData().then(res => {
            setData(res);
            setChartOpt({
                tooltip: { trigger: 'axis' },
                grid: { left: '0', right: '0', top: '10px', bottom: '0', containLabel: false },
                xAxis: { show: false, type: 'category', data: res.hourlyInflux.map(h => h.hour) },
                yAxis: { show: false, type: 'value' },
                series: [{
                    type: 'line', smooth: true, showSymbol: false,
                    data: res.hourlyInflux.map(h => h.count),
                    lineStyle: { width: 3, color: '#107C10' },
                    areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#107C10' }, { offset: 1, color: 'rgba(16, 124, 16, 0)' }] } }
                }]
            });
        });
    }, []);

    if (!data) return <div className="p-10 flex justify-center"><Spinner label="Loading Desk Data..." /></div>;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                 <div>
                    <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{t.title}</h1>
                    <p className="text-neutral-500">{new Date().toDateString()}</p>
                 </div>

                 <div className="flex items-center gap-3">
                    <MeetingAlert />
                 </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-blue-50 dark:bg-blue-900/20">
                    <p className="text-sm font-semibold text-neutral-500">{t.expected}</p>
                    <p className="text-3xl font-bold text-blue-600">{data.stats.expected}</p>
                </div>
                <div className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-green-50 dark:bg-green-900/20">
                    <p className="text-sm font-semibold text-neutral-500">{t.checkedIn}</p>
                    <p className="text-3xl font-bold text-green-600">{data.stats.checkedIn}</p>
                </div>
                <div className="md:col-span-2 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col">
                    <p className="text-xs font-bold text-neutral-500 uppercase mb-2">{t.trend}</p>
                    <div className="flex-1 min-h-[60px]"><EChartsWrapper option={chartOpt} /></div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                     <div className="bg-white dark:bg-neutral-900 p-6 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-green-100 text-green-700 rounded-full"><span className="material-symbols-outlined">login</span></div>
                            <div><h3 className="text-lg font-bold text-neutral-900 dark:text-white">{t.visitorCheckIn}</h3><p className="text-sm text-neutral-500">{t.scanQr}</p></div>
                        </div>
                        <div className="flex gap-2">
                            <Input value={checkInId} onChange={(e, d) => setCheckInId(d.value)} placeholder={t.enterPassId} className="flex-1" />
                            <Button appearance="primary" onClick={() => alert(`Checked in: ${checkInId}`)}>{t.checkIn}</Button>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-neutral-900 p-6 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-blue-100 text-blue-700 rounded-full"><span className="material-symbols-outlined">how_to_reg</span></div>
                            <div><h3 className="text-lg font-bold text-neutral-900 dark:text-white">{t.newWalkIn}</h3><p className="text-sm text-neutral-500">{t.registerVisitor}</p></div>
                        </div>
                        <Button appearance="outline" className="w-full">{t.openForm}</Button>
                    </div>
                </div>

                <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                    <div className="p-4 border-b border-neutral-100 dark:border-neutral-800"><h3 className="font-bold text-neutral-800 dark:text-white">{t.recentActivity}</h3></div>
                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-[300px] overflow-y-auto">
                        {data.recentActivity.map((act) => (
                            <div key={act.id} className="p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800">
                                <div className="flex items-center gap-3">
                                    <Avatar name={act.name} size={32} color="colorful" />
                                    <div><p className="font-semibold text-sm text-neutral-900 dark:text-white">{act.name}</p><p className="text-xs text-neutral-500">{act.host}</p></div>
                                </div>
                                <div className="text-right">
                                    <Badge appearance="tint" color={act.status === 'in' ? 'success' : 'neutral'}>{act.status === 'in' ? t.statusIn : t.statusOut}</Badge>
                                    <p className="text-xs text-neutral-400 mt-1">{act.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClerkDashboardContent;