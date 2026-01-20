import React, { useState } from 'react';
import type { Language } from '../App';
import TextInput from './common/TextInput';
import StatusCard, { AppointmentData } from './status/StatusCard';
import { Button, Spinner } from '@fluentui/react-components';

interface TrackStatusProps {
    lang: Language;
    onBackToHome: () => void;
}

const content = {
    en: {
        backToHome: 'Back to Home',
        title: 'Track Your Appointment Status',
        passId: 'Pass ID',
        passIdHint: 'Enter the Pass ID received via SMS/Email',
        mobile: 'Mobile Number',
        track: 'Track Status',
        errorMessage: 'No appointment found with the provided details.',
        downloadPass: 'Download Pass',
    },
    hi: {
        backToHome: 'होम पर वापस जाएं',
        title: 'अपनी नियुक्ति की स्थिति ट्रैक करें',
        passId: 'पास आईडी',
        passIdHint: 'एसएमएस/ईमेल के माध्यम से प्राप्त पास आईडी दर्ज करें',
        mobile: 'मोबाइल नंबर',
        track: 'स्थिति ट्रैक करें',
        errorMessage: 'दिए गए विवरण के साथ कोई अपॉइंटमेंट नहीं मिला।',
        downloadPass: 'पास डाउनलोड करें',
    },
    mr: {
        backToHome: 'मुख्य पृष्ठावर परत जा',
        title: 'आपल्या अपॉइंटमेंटची स्थिती ट्रॅक करा',
        passId: 'पास आयडी',
        passIdHint: 'एसएमएस/ईमेलद्वारे प्राप्त झालेला पास आयडी प्रविष्ट करा',
        mobile: 'मोबाईल नंबर',
        track: 'स्थिती ट्रॅक करा',
        errorMessage: 'दिलेल्या तपशीलांसह कोणतीही अपॉइंटमेंट आढळली नाही.',
        downloadPass: 'पास डाउनलोड करा',
    }
};

const mockAppointments: AppointmentData[] = [
    { passId: 'AVMS1234', mobile: '9876543210', status: 'approved', visitorName: 'Ravi Kumar', office: "Irrigation Dept HQ", officer: 'Chief Engineer', date: '2024-03-20', time: '11:30' },
    { passId: 'AVMS5678', mobile: '9876543210', status: 'pending', visitorName: 'Sunita Sharma', office: "Water Resources", officer: 'Director', date: '2024-03-21', time: '14:00' },
];

const TrackStatus: React.FC<TrackStatusProps> = ({ lang, onBackToHome }) => {
    const [passId, setPassId] = useState('');
    const [mobile, setMobile] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<AppointmentData | null>(null);
    const t = content[lang];

    const handleTrackStatus = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setResult(null);

        // Logic (Same as before)
        setTimeout(() => {
             // Mock logic...
             if (passId === 'demo') {
                 setResult({ passId: 'DEMO', mobile: '00', status: 'approved', visitorName: 'Demo', office: 'Demo', officer: 'Demo', date: '2024-01-01', time: '10:00'});
             } else {
                 setError(t.errorMessage);
             }
             setIsLoading(false);
        }, 1000);
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-2xl">
            <button onClick={onBackToHome} className="flex items-center text-primary dark:text-neutral-200 hover:text-secondary dark:hover:text-secondary mb-8 font-semibold">
                <span className="material-symbols-outlined mr-2">arrow_back</span>
                {t.backToHome}
            </button>

            {/* UPDATED: Glass Panel */}
            <div className="glass-panel p-6 md:p-8 rounded-xl">
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-primary dark:text-white mb-6 text-center">{t.title}</h1>
                <form onSubmit={handleTrackStatus} className="space-y-6">
                    <TextInput 
                        label={t.passId}
                        value={passId}
                        onChange={e => setPassId(e.target.value)}
                        helperText={t.passIdHint}
                        required
                    />
                    <TextInput 
                        label={t.mobile}
                        type="tel"
                        value={mobile}
                        onChange={e => setMobile(e.target.value)}
                        required
                    />
                    <Button 
                        type="submit"
                        disabled={isLoading}
                        appearance="primary"
                        className="w-full"
                        style={{height: '40px'}}
                    >
                        {isLoading ? <Spinner size="tiny" /> : t.track}
                    </Button>
                </form>
            </div>
            
            <div className="mt-8 flex flex-col gap-4">
                {error && <div className="bg-red-100 text-red-600 border border-red-200 p-4 rounded-lg text-center font-medium">{error}</div>}
                {result && <StatusCard appointment={result} lang={lang} />}
            </div>
        </div>
    );
};

export default TrackStatus;