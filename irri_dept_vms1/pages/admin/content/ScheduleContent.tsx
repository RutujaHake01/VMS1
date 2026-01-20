import React, { useState, useEffect, useMemo } from 'react';
import type { Language } from '../../../App';
import { useAuth } from '../../../contexts/AuthContext';
import { Dropdown, Option, Label, Avatar, Button } from '@fluentui/react-components';
import { getScheduleUsers, getOfficerSchedule, requestMeeting, ScheduleUser, ScheduleSlot } from '../../../utils/mockDatabase';
import ScheduleBoard from '../../../components/admin/schedule/ScheduleBoard';
import IncomingRequests from '../../../components/admin/schedule/IncomingRequests';

interface Props {
    lang: Language;
}

const content = {
    en: {
        mySchedule: "My Schedule",
        scheduleFor: "Schedule:",
        manageAvail: "Manage your availability",
        viewingAvail: "Viewing availability",
        quickAction: "Quick Action:",
        callStaffMeeting: "Call All Staff Meeting",
        switchView: "Switch View To:",
        selectUser: "Select User",
        you: "You",
        legend: { busy: "Busy", tentative: "Tentative", available: "Available" },
        modal: {
            bookMeeting: "Book Meeting",
            requestUrgent: "Request Urgent Slot",
            allStaff: "All Staff Meeting",
            with: "With",
            at: "at",
            broadcastDesc: "Broadcast a meeting request to all department members.",
            dateTime: "Date & Time",
            meetingType: "Meeting Type",
            internal: "Internal Staff Meeting",
            inPerson: "In-Person",
            internalDesc: "Invites all staff (if Global) or specific user.",
            inPersonDesc: "Physical meeting at office premises.",
            subject: "Subject / Purpose",
            subjectPlace: "e.g. Project Review, Urgent Discussion...",
            busyWarning: "This slot is currently",
            busyWarning2: "Your request will be marked as 'High Priority'.",
            cancel: "Cancel",
            sending: "Sending...",
            sent: "Sent",
            sendReq: "Send Request",
            broadcast: "Broadcast Meeting"
        },
        alerts: {
            sentAll: "Notification sent to ALL STAFF members.",
            sentUser: "Request successfully sent to"
        }
    },
    hi: {
        mySchedule: "मेरी समय सारिणी",
        scheduleFor: "समय सारिणी:",
        manageAvail: "अपनी उपलब्धता प्रबंधित करें",
        viewingAvail: "उपलब्धता देख रहे हैं",
        quickAction: "त्वरित कार्रवाई:",
        callStaffMeeting: "सभी कर्मचारियों की बैठक बुलाएं",
        switchView: "दृश्य बदलें:",
        selectUser: "उपयोगकर्ता चुनें",
        you: "आप",
        legend: { busy: "व्यस्त", tentative: "अनिश्चित", available: "उपलब्ध" },
        modal: {
            bookMeeting: "बैठक बुक करें",
            requestUrgent: "तत्काल स्लॉट का अनुरोध करें",
            allStaff: "सभी कर्मचारियों की बैठक",
            with: "साथ में",
            at: "पर",
            broadcastDesc: "सभी विभाग के सदस्यों को बैठक अनुरोध प्रसारित करें।",
            dateTime: "दिनांक और समय",
            meetingType: "बैठक का प्रकार",
            internal: "आंतरिक कर्मचारी बैठक",
            inPerson: "व्यक्तिगत रूप से (In-Person)",
            internalDesc: "सभी कर्मचारियों (यदि ग्लोबल है) या विशिष्ट उपयोगकर्ता को आमंत्रित करता है।",
            inPersonDesc: "कार्यालय परिसर में भौतिक बैठक।",
            subject: "विषय / उद्देश्य",
            subjectPlace: "जैसे परियोजना समीक्षा, तत्काल चर्चा...",
            busyWarning: "यह स्लॉट वर्तमान में है",
            busyWarning2: "आपके अनुरोध को 'उच्च प्राथमिकता' के रूप में चिह्नित किया जाएगा।",
            cancel: "रद्द करें",
            sending: "भेज रहा है...",
            sent: "भेजा गया",
            sendReq: "अनुरोध भेजें",
            broadcast: "बैठक प्रसारित करें"
        },
        alerts: {
            sentAll: "सभी स्टाफ सदस्यों को अधिसूचना भेजी गई।",
            sentUser: "अनुरोध सफलतापूर्वक भेजा गया"
        }
    },
    mr: {
        mySchedule: "माझे वेळापत्रक",
        scheduleFor: "वेळापत्रक:",
        manageAvail: "तुमची उपलब्धता व्यवस्थापित करा",
        viewingAvail: "उपलब्धता पाहत आहे",
        quickAction: "त्वरित क्रिया:",
        callStaffMeeting: "सर्व कर्मचारी बैठक बोलावा",
        switchView: "दृष्य बदला:",
        selectUser: "वापरकर्ता निवडा",
        you: "तुम्ही",
        legend: { busy: "व्यस्त", tentative: "तात्पुरते", available: "उपलब्ध" },
        modal: {
            bookMeeting: "मीटिंग बुक करा",
            requestUrgent: "तातडीच्या स्लॉटची विनंती करा",
            allStaff: "सर्व कर्मचारी बैठक",
            with: "सह",
            at: "येथे",
            broadcastDesc: "सर्व विभागाच्या सदस्यांना मीटिंग विनंती प्रसारित करा.",
            dateTime: "तारीख आणि वेळ",
            meetingType: "मीटिंगचा प्रकार",
            internal: "अंतर्गत कर्मचारी बैठक",
            inPerson: "प्रत्यक्ष (In-Person)",
            internalDesc: "सर्व कर्मचाऱ्यांना (ग्लोबल असल्यास) किंवा विशिष्ट वापरकर्त्याला आमंत्रित करते.",
            inPersonDesc: "कार्यालय परिसरात प्रत्यक्ष बैठक.",
            subject: "विषय / उद्देश",
            subjectPlace: "उदा. प्रकल्प आढावा, तातडीची चर्चा...",
            busyWarning: "हा स्लॉट सध्या आहे",
            busyWarning2: "तुमची विनंती 'उच्च प्राधान्य' म्हणून चिन्हांकित केली जाईल.",
            cancel: "रद्द करा",
            sending: "पाठवत आहे...",
            sent: "पाठवले",
            sendReq: "विनंती पाठवा",
            broadcast: "मीटिंग प्रसारित करा"
        },
        alerts: {
            sentAll: "सर्व कर्मचारी सदस्यांना सूचना पाठविली.",
            sentUser: "विनंती यशस्वीरित्या पाठविली"
        }
    }
};

const ScheduleContent: React.FC<Props> = ({ lang }) => {
    const { user } = useAuth();
    const t = content[lang];
    
    // Data State
    const [allUsers, setAllUsers] = useState<ScheduleUser[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [slots, setSlots] = useState<ScheduleSlot[]>([]);
    const [loading, setLoading] = useState(false);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // "Slot Mode" vs "Global Mode"
    const [targetSlot, setTargetSlot] = useState<ScheduleSlot | null>(null);
    const [customTime, setCustomTime] = useState('');
    const [customDate, setCustomDate] = useState('');

    const [reqType, setReqType] = useState<'internal' | 'in-person'>('internal');
    const [reqSubject, setReqSubject] = useState('');
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'loading' | 'sent'>('idle');

    // 1. Determine "My ID"
    const myId = useMemo(() => {
        if (user?.role === 'admin') return 'admin_1';
        if (user?.role === 'clerk') return 'clerk_1';
        return 'off_1'; 
    }, [user]);

    // 2. Load Users
    useEffect(() => {
        const loadUsers = async () => {
            const data = await getScheduleUsers();
            setAllUsers(data);
            setSelectedUserId(myId);
        };
        loadUsers();
    }, [myId]);

    // 3. Filter Logic
    const filteredUsers = useMemo(() => {
        if (!user || allUsers.length === 0) return [];
        return allUsers.filter(targetUser => {
            if (targetUser.id === myId) return true;
            if (user.role === 'admin') return true;
            if (user.role === 'hod') return true;
            if (user.role === 'clerk') return targetUser.role === 'admin' || targetUser.role === 'hod';
            return false;
        });
    }, [user, allUsers, myId]);

    // 4. Fetch Schedule
    useEffect(() => {
        if (!selectedUserId) return;
        const fetchSchedule = async () => {
            setLoading(true);
            const data = await getOfficerSchedule(selectedUserId, new Date());
            setSlots(data);
            setLoading(false);
        };
        fetchSchedule();
    }, [selectedUserId]);

    const selectedUserObj = allUsers.find(u => u.id === selectedUserId);
    const isViewingSelf = selectedUserId === myId;

    // --- Handlers ---

    const handleOpenSlotRequest = (slot: ScheduleSlot) => {
        setTargetSlot(slot);
        setCustomTime(''); 
        setReqSubject('');
        setReqType('internal');
        setSubmitStatus('idle');
        setIsModalOpen(true);
    };

    const handleOpenGlobalRequest = () => {
        setTargetSlot(null); 
        setCustomTime('09:00'); 
        setCustomDate(new Date().toISOString().split('T')[0]); 
        setReqSubject('');
        setReqType('internal'); 
        setSubmitStatus('idle');
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleSubmitRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitStatus('loading');
        
        const isGlobal = !targetSlot; 
        const targetId = isGlobal ? 'all' : selectedUserObj?.id || '';
        const finalTime = isGlobal ? `${customDate} at ${customTime}` : targetSlot?.time || '';

        await requestMeeting({
            targetUserId: targetId,
            time: finalTime,
            type: reqType,
            subject: reqSubject,
            priority: (targetSlot?.status === 'available') ? 'normal' : 'urgent'
        });
        
        setSubmitStatus('sent');

        setTimeout(() => {
            const msg = isGlobal 
                ? t.alerts.sentAll
                : `${t.alerts.sentUser} ${selectedUserObj?.name}`;
            alert(msg);
            handleCloseModal();
            setSubmitStatus('idle');
        }, 600);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 relative pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
                <div>
                    <div className="flex items-center gap-3">
                        <Avatar 
                            name={selectedUserObj?.name} 
                            color={isViewingSelf ? 'brand' : 'colorful'} 
                            size={48}
                        />
                        <div>
                            <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 leading-tight">
                                {isViewingSelf ? t.mySchedule : `${t.scheduleFor} ${selectedUserObj?.name}`}
                            </h1>
                            <p className="text-neutral-500 text-sm">
                                {selectedUserObj?.designation} • {isViewingSelf ? t.manageAvail : t.viewingAvail}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end gap-3 w-full sm:w-auto">
                    
                    {/* All Staff Meeting Button */}
                    <div className="flex flex-col gap-1 w-full sm:w-auto">
                        <Label className="font-semibold text-[10px] uppercase text-neutral-400 tracking-wider">{t.quickAction}</Label>
                        <Button 
                            appearance="subtle"
                            icon={<span className="material-symbols-outlined filled text-blue-600">campaign</span>}
                            onClick={handleOpenGlobalRequest}
                            className="!bg-blue-50 hover:!bg-blue-100 !text-blue-700 !border !border-blue-200 shadow-sm dark:!bg-blue-900/20 dark:!text-blue-300 dark:!border-blue-800 whitespace-nowrap justify-center w-full sm:w-auto"
                        >
                            {t.callStaffMeeting}
                        </Button>
                    </div>

                    <div className="h-8 w-px bg-neutral-200 dark:bg-neutral-800 mx-2 hidden sm:block mb-1"></div>

                    {/* Dropdown */}
                    <div className="flex flex-col gap-1 w-full sm:min-w-[240px]">
                        <Label className="font-semibold text-[10px] uppercase text-neutral-400 tracking-wider">{t.switchView}</Label>
                        <Dropdown 
                            value={selectedUserObj?.name || t.selectUser}
                            selectedOptions={[selectedUserId]}
                            onOptionSelect={(_, data) => setSelectedUserId(data.optionValue as string)}
                            className="w-full"
                        >
                            {filteredUsers.map(u => (
                                <Option key={u.id} value={u.id} text={u.name}>
                                    <div className="flex items-center gap-2 w-full py-1">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-sm text-neutral-800 dark:text-neutral-200">{u.name}</span>
                                            <span className="text-xs text-neutral-500 flex items-center gap-1">
                                                <span className="uppercase font-bold text-[10px] bg-neutral-100 dark:bg-neutral-800 px-1 rounded border border-neutral-200 dark:border-neutral-700">
                                                    {u.role}
                                                </span>
                                                <span>{u.designation}</span>
                                            </span>
                                        </div>
                                        {u.id === myId && (
                                            <span className="ml-auto text-[10px] font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded uppercase tracking-wider">{t.you}</span>
                                        )}
                                    </div>
                                </Option>
                            ))}
                        </Dropdown>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="flex gap-4 text-sm mb-4 bg-neutral-50 dark:bg-neutral-900/50 p-2 rounded-lg inline-flex">
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                    <span className="text-neutral-600 dark:text-neutral-300">{t.legend.busy}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                    <span className="text-neutral-600 dark:text-neutral-300">{t.legend.tentative}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                    <span className="text-neutral-600 dark:text-neutral-300">{t.legend.available}</span>
                </div>
            </div>

            {/* Board - PASSED LANG PROP HERE */}
            <ScheduleBoard 
                slots={slots} 
                loading={loading} 
                onRequest={handleOpenSlotRequest}
                isViewingSelf={isViewingSelf}
                lang={lang} 
            />

            {/* Received Requests - PASSED LANG PROP HERE */}
            {isViewingSelf && (
                <div className="mt-10 animate-slideUp">
                    <IncomingRequests userId={myId} lang={lang} />
                </div>
            )}

            {/* REQUEST MODAL OVERLAY */}
            {isModalOpen && (
                <div className="fixed top-0 left-0 w-full h-full z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn p-4">
                    <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-neutral-200 dark:border-neutral-800 animate-slideUp relative">
                        
                        <button 
                            onClick={handleCloseModal}
                            className="absolute top-4 right-4 p-1 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors z-10"
                        >
                            <span className="material-symbols-outlined text-[20px]">close</span>
                        </button>

                        <div className={`p-6 border-b border-neutral-100 dark:border-neutral-800 ${!targetSlot ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                            <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2 pr-8">
                                {targetSlot ? (
                                    targetSlot.status === 'available' ? t.modal.bookMeeting : t.modal.requestUrgent
                                ) : (
                                    <>
                                        <span className="material-symbols-outlined text-blue-600">campaign</span>
                                        {t.modal.allStaff}
                                    </>
                                )}
                            </h3>
                            <p className="text-sm text-neutral-500 mt-1 pr-6">
                                {targetSlot ? (
                                    <>{t.modal.with} <span className="font-semibold text-neutral-800 dark:text-neutral-200">{selectedUserObj?.name}</span> {t.modal.at} <span className="font-mono bg-neutral-100 dark:bg-neutral-800 px-1 rounded">{targetSlot.time}</span></>
                                ) : (
                                    t.modal.broadcastDesc
                                )}
                            </p>
                        </div>
                        
                        <form onSubmit={handleSubmitRequest} className="p-6 space-y-5">
                            
                            {!targetSlot && (
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">{t.modal.dateTime}</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="date" 
                                            required 
                                            value={customDate}
                                            onChange={e => setCustomDate(e.target.value)}
                                            className="flex-1 p-2 border border-neutral-300 rounded dark:bg-neutral-800 dark:border-neutral-700" 
                                        />
                                        <input 
                                            type="time" 
                                            required 
                                            value={customTime}
                                            onChange={e => setCustomTime(e.target.value)}
                                            className="w-32 p-2 border border-neutral-300 rounded dark:bg-neutral-800 dark:border-neutral-700" 
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">{t.modal.meetingType}</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setReqType('internal')}
                                        className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                                            reqType === 'internal' 
                                            ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300' 
                                            : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                                        }`}
                                    >
                                        <div className="flex flex-col items-center justify-center gap-1 text-center">
                                            <span className="material-symbols-outlined text-[20px]">groups</span>
                                            <span>{t.modal.internal}</span>
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setReqType('in-person')}
                                        className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                                            reqType === 'in-person' 
                                            ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300' 
                                            : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                                        }`}
                                    >
                                        <div className="flex flex-col items-center justify-center gap-1 text-center">
                                            <span className="material-symbols-outlined text-[20px]">person</span>
                                            <span>{t.modal.inPerson}</span>
                                        </div>
                                    </button>
                                </div>
                                <p className="text-xs text-neutral-400 mt-1">
                                    {reqType === 'internal' ? t.modal.internalDesc : t.modal.inPersonDesc}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">{t.modal.subject}</label>
                                <input 
                                    type="text" 
                                    required
                                    placeholder={t.modal.subjectPlace}
                                    className="w-full p-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                                    value={reqSubject}
                                    onChange={e => setReqSubject(e.target.value)}
                                />
                            </div>

                            {targetSlot && targetSlot.status !== 'available' && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-lg text-xs text-red-700 dark:text-red-300 flex gap-2">
                                    <span className="material-symbols-outlined text-[16px]">warning</span>
                                    <span>{t.modal.busyWarning} <b>{targetSlot.status}</b>. {t.modal.busyWarning2}</span>
                                </div>
                            )}

                            <div className="pt-4 flex gap-3">
                                <Button 
                                    type="button" 
                                    appearance="outline" 
                                    className="flex-1"
                                    onClick={handleCloseModal}
                                    disabled={submitStatus !== 'idle'}
                                >
                                    {t.modal.cancel}
                                </Button>
                                <Button 
                                    type="submit" 
                                    appearance={submitStatus === 'sent' ? 'outline' : 'primary'}
                                    className="flex-1"
                                    disabled={submitStatus !== 'idle'}
                                    style={submitStatus === 'sent' ? { 
                                        backgroundColor: '#262626', 
                                        color: 'white', 
                                        borderColor: '#262626'
                                    } : undefined}
                                >
                                    {submitStatus === 'loading' ? t.modal.sending : 
                                     submitStatus === 'sent' ? t.modal.sent : 
                                     (targetSlot ? t.modal.sendReq : t.modal.broadcast)}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScheduleContent;