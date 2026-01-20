import React from 'react';
import type { Language } from '../../App';

export interface AppointmentData {
    passId: string;
    mobile: string;
    status: 'approved' | 'pending' | 'rejected';
    visitorName: string;
    office: string;
    officer: string;
    date: string;
    time: string;
    reason?: string;
}

interface StatusCardProps {
    appointment: AppointmentData;
    lang: Language;
}

const content = {
    en: {
        status: {
            approved: 'Approved',
            pending: 'Pending Approval',
            rejected: 'Rejected',
        },
        visitor: 'Visitor',
        office: 'Office',
        officer: 'Officer',
        dateTime: 'Date & Time',
        rejectionReason: 'Reason for Rejection',
        pendingMsg: "Your appointment request for",
        pendingMsg2: "is currently pending approval.",
        pendingSub: "You will receive an SMS and email once the status is updated."
    },
    hi: {
        status: {
            approved: 'स्वीकृत',
            pending: 'अनुमोदन लंबित',
            rejected: 'अस्वीकृत',
        },
        visitor: 'आगंतुक',
        office: 'कार्यालय',
        officer: 'अधिकारी',
        dateTime: 'दिनांक और समय',
        rejectionReason: 'अस्वीकृति का कारण',
        pendingMsg: "आपका",
        pendingMsg2: "का अपॉइंटमेंट अनुरोध मंजूरी के लिए लंबित है।",
        pendingSub: "स्थिति अपडेट होने पर आपको एसएमएस और ईमेल प्राप्त होगा।"
    },
    mr: {
        status: {
            approved: 'मंजूर',
            pending: 'मंजूरी प्रलंबित',
            rejected: 'नाकारले',
        },
        visitor: 'अभ्यागत',
        office: 'कार्यालय',
        officer: 'अधिकारी',
        dateTime: 'तारीख आणि वेळ',
        rejectionReason: 'नाकारण्याचे कारण',
        pendingMsg: "तुमची",
        pendingMsg2: "ची अपॉइंटमेंट विनंती सध्या मंजुरीच्या प्रतीक्षेत आहे.",
        pendingSub: "स्थिती अद्यतनित झाल्यावर तुम्हाला एसएमएस आणि ईमेल प्राप्त होईल."
    }
}

const QrCodeSvg = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-full h-full">
        <path fill="#212121" d="M10 10h20v20H10z m10 5v10h-5v-5h-5v-5h10z m-5 25h10v10H15z M70 10h20v20H70z m5 5h10v10H75z M40 10h10v10H40z M55 10h5v10h-5z M40 25h5v5h-5z m15 0h5v5h-5z M10 40h10v10H10z m20 0h5v5h-5z M10 55h5v5h-5z m5 5h5v5h-5z m10 0h5v5h-5z M10 70h20v20H10z m5 5v10h10v-5h-5v-5h-5z M40 40h10v5H40z m15 0h5v5h-5z m10 0h5v5h-5z m10 0h15v5h-15z M40 50h5v10h-5z m25 0h5v5h-5z m10 0h5v5h-5z M70 40h5v15h-5z M40 65h10v5H40z m15 0h5v5h-5z M70 65h5v5h-5z M40 70h5v10h-5z m15 5h5v5h-5z m10 0h5v5h-5z M70 70h20v20H70z m5 5h10v10h-5v-5h-5v-5z"/>
    </svg>
);

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
        <p className="font-semibold text-neutral-800 dark:text-neutral-200">{value}</p>
    </div>
);


const StatusCard: React.FC<StatusCardProps> = ({ appointment, lang }) => {
    const t = content[lang];

    const statusConfig = {
        approved: {
            icon: 'check_circle',
            color: 'success',
            bgColor: 'bg-success/10'
        },
        pending: {
            icon: 'hourglass_top',
            color: 'secondary',
            bgColor: 'bg-secondary/10'
        },
        rejected: {
            icon: 'cancel',
            color: 'error',
            bgColor: 'bg-error/10'
        }
    };
    
    const config = statusConfig[appointment.status];

    return (
        <div className={`rounded-lg shadow-lg border border-${config.color}/20 overflow-hidden`}>
            <div className={`p-4 ${config.bgColor} flex items-center gap-4`}>
                <span className={`material-symbols-outlined text-4xl text-${config.color}`}>{config.icon}</span>
                <div>
                    <h2 className={`text-xl font-bold font-heading text-${config.color}`}>
                        {t.status[appointment.status]}
                    </h2>
                    <p className="text-sm text-neutral-600 dark:text-neutral-300">Pass ID: <span className="font-mono">{appointment.passId}</span></p>
                </div>
            </div>

            <div className="p-6 bg-white dark:bg-neutral-900">
                {appointment.status === 'approved' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1 flex justify-center">
                            <div className="w-40 h-40 bg-white p-2 rounded-lg border">
                                <QrCodeSvg />
                            </div>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            <DetailRow label={t.visitor} value={appointment.visitorName} />
                            <DetailRow label={t.office} value={appointment.office} />
                            <DetailRow label={t.officer} value={appointment.officer} />
                            <DetailRow label={t.dateTime} value={`${appointment.date} @ ${appointment.time}`} />
                        </div>
                    </div>
                )}
                 {appointment.status === 'pending' && (
                    <div className="text-center space-y-4">
                        <p className="text-lg">{t.pendingMsg} <strong>{appointment.date} @ {appointment.time}</strong> {t.pendingMsg2}</p>
                        <p className="text-sm text-neutral-500">{t.pendingSub}</p>
                    </div>
                 )}
                 {appointment.status === 'rejected' && (
                    <div className="space-y-4">
                         <DetailRow label={t.visitor} value={appointment.visitorName} />
                         <DetailRow label={t.office} value={appointment.office} />
                         <div className={`p-3 rounded-md bg-error/10`}>
                            <p className="text-sm text-error/80 font-semibold">{t.rejectionReason}</p>
                            <p className="text-error font-medium">{appointment.reason}</p>
                         </div>
                    </div>
                 )}
            </div>
        </div>
    );
};

export default StatusCard;