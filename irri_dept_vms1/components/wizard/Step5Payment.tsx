import React, { useState, useEffect, useMemo } from 'react';
import type { Language } from '../../App';
import type { FormData } from './RegistrationWizard';
import { saveAppointment } from '../../utils/mockDatabase';

interface Step5PaymentProps {
    lang: Language;
    formData: FormData;
    onFinish: () => void;
}

// UPDATED: Added Marathi Content
const content = {
    en: {
        processing: "Processing Request...",
        successTitle: "Appointment Request Submitted!",
        passIdLabel: "Your Request ID",
        scanQr: "Keep this ID safe for tracking status.",
        trackStatus: "Track Status",
        pendingApproval: "Your pass request is waiting for approval.",
        copyId: "Copy Request ID",
        copied: "ID Copied to clipboard!",
        copyIcon: "content_copy"
    },
    hi: {
        processing: "अनुरोध संसाधित किया जा रहा है...",
        successTitle: "अपॉइंटमेंट अनुरोध जमा किया गया!",
        passIdLabel: "आपकी अनुरोध आईडी",
        scanQr: "ट्रैकिंग के लिए इस आईडी को सुरक्षित रखें।",
        trackStatus: "स्थिति ट्रैक करें",
        pendingApproval: "आपका पास अनुरोध मंजूरी के लिए लंबित है।",
        copyId: "आईडी कॉपी करें",
        copied: "आईडी क्लिपबोर्ड पर कॉपी की गई!",
        copyIcon: "content_copy"
    },
    mr: {
        processing: "विनंतीवर प्रक्रिया होत आहे...",
        successTitle: "अपॉइंटमेंट विनंती सादर केली!",
        passIdLabel: "तुमची विनंती आयडी",
        scanQr: "ट्रॅकिंगसाठी हा आयडी सुरक्षित ठेवा.",
        trackStatus: "स्थिती ट्रॅक करा",
        pendingApproval: "तुमची पास विनंती मंजुरीच्या प्रतीक्षेत आहे.",
        copyId: "आयडी कॉपी करा",
        copied: "आयडी क्लिपबोर्डवर कॉपी केला!",
        copyIcon: "content_copy"
    }
}

const QrCodeSvg = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-full h-full">
        <path fill="#212121" d="M10 10h20v20H10z m10 5v10h-5v-5h-5v-5h10z m-5 25h10v10H15z M70 10h20v20H70z m5 5h10v10H75z M40 10h10v10H40z M55 10h5v10h-5z M40 25h5v5h-5z m15 0h5v5h-5z M10 40h10v10H10z m20 0h5v5h-5z M10 55h5v5h-5z m5 5h5v5h-5z m10 0h5v5h-5z M10 70h20v20H10z m5 5v10h10v-5h-5v-5h-5z M40 40h10v5H40z m15 0h5v5h-5z m10 0h5v5h-5z m10 0h15v5h-15z M40 50h5v10h-5z m25 0h5v5h-5z m10 0h5v5h-5z M70 40h5v15h-5z M40 65h10v5H40z m15 0h5v5h-5z M70 65h5v5h-5z M40 70h5v10h-5z m15 5h5v5h-5z m10 0h5v5h-5z M70 70h20v20H70z m5 5h10v10h-5v-5h-5v-5z"/>
    </svg>
);


const Step5Payment: React.FC<Step5PaymentProps> = ({ lang, formData, onFinish }) => {
    const [isProcessing, setIsProcessing] = useState(true);
    const passId = useMemo(() => 'REQ' + Date.now().toString().slice(-8) + Math.random().toString(36).substring(2, 4).toUpperCase(), []);
    const t = content[lang];

    useEffect(() => {
        const timer = setTimeout(() => setIsProcessing(false), 2000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!isProcessing) {
            saveAppointment({
                passId: passId,
                mobile: formData.mobile,
                status: 'pending', 
                visitorName: formData.fullName,
                office: formData.office,
                officer: formData.officer,
                date: formData.date ? formData.date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                time: formData.timeSlot
            });
        }
    }, [isProcessing, passId, formData]);

    const handleCopyId = () => {
        navigator.clipboard.writeText(passId);
        alert(t.copied);
    };

    if (isProcessing) {
        return (
            <div className="text-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-lg font-semibold">{t.processing}</p>
            </div>
        );
    }
    
    return (
        <div className="text-center">
            <div className="flex justify-center items-center mb-4">
                 <span className="material-symbols-outlined text-6xl text-success bg-success/10 p-4 rounded-full">check_circle</span>
            </div>
            <h2 className="text-3xl font-heading font-bold text-success mb-4">{t.successTitle}</h2>
            
            <div className="max-w-xs mx-auto bg-white dark:bg-neutral-800 p-6 rounded-lg shadow-lg my-8">
                <div className="w-full aspect-square p-4 bg-white rounded-lg opacity-50 relative">
                    <QrCodeSvg />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="bg-white/90 px-2 py-1 text-xs font-bold text-neutral-600 rounded border border-neutral-300 transform -rotate-12">PENDING APPROVAL</span>
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{t.passIdLabel}</p>
                    <p className="text-2xl font-bold font-mono tracking-widest text-primary dark:text-white select-all">{passId}</p>
                </div>
                 <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-300">{t.scanQr}</p>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-4 mb-8 max-w-md mx-auto">
                <div className="flex">
                    <span className="material-symbols-outlined text-yellow-600 dark:text-yellow-400 mr-3">info</span>
                    <p className="text-sm text-yellow-800 dark:text-yellow-200 text-left">
                        {t.pendingApproval}
                    </p>
                </div>
            </div>

             <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4 max-w-lg mx-auto">
                
                <button 
                    onClick={handleCopyId}
                    className="flex-1 bg-white dark:bg-neutral-800 border-2 border-neutral-200 dark:border-neutral-700 hover:border-primary/50 text-neutral-700 dark:text-neutral-200 font-semibold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group" 
                >
                    <span className="material-symbols-outlined text-neutral-400 group-hover:text-primary transition-colors">content_copy</span>
                    {t.copyId}
                </button>

                <button 
                    onClick={onFinish} 
                    className="flex-1 bg-primary hover:bg-secondary text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-primary/30 hover:shadow-secondary/30 transition-all transform active:scale-95 flex items-center justify-center gap-2" 
                >
                    <span className="material-symbols-outlined">search</span>
                    {t.trackStatus}
                </button>
            </div>
        </div>
    );
};

export default Step5Payment;