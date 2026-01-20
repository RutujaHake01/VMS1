import React from 'react';
import type { Language, Theme, View } from '../App';
import AIAssistBooking from './AIAssistBooking';
import type { FormData } from './wizard/RegistrationWizard';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
    lang: Language;
    setLang: React.Dispatch<React.SetStateAction<Language>>;
    theme: Theme;
    setTheme: React.Dispatch<React.SetStateAction<Theme>>;
    onAIAssist: (data: Partial<FormData>) => void;
    isAiEnabled: boolean;
    onNavigate: (view: View) => void;
    onLogout: () => void;
}

const content = {
    en: {
        title: 'Irrigation Department VMS',
        langLabel: 'हिंदी', 
        adminLogin: 'Admin Login',
        adminDashboard: 'Dashboard',
        logout: 'Logout',
    },
    hi: {
        title: 'सिंचाई विभाग वीएमएस',
        langLabel: 'मराठी',
        adminLogin: 'एडमिन लॉगिन',
        adminDashboard: 'डैशबोर्ड',
        logout: 'लॉग आउट',
    },
    mr: {
        title: 'जलसंपदा विभाग वीएमएस',
        langLabel: 'English',
        adminLogin: 'अडमिन लॉगिन',
        adminDashboard: 'डॅशबोर्ड',
        logout: 'लॉग आउट',
    },
};

const Header: React.FC<HeaderProps> = ({ lang, setLang, onAIAssist, isAiEnabled, onNavigate, onLogout }) => {
    const toggleLang = () => {
        if (lang === 'en') setLang('hi');
        else if (lang === 'hi') setLang('mr');
        else setLang('en');
    };
    
    const { isAuthenticated } = useAuth();
    const t = content[lang];

    const handleAdminClick = () => {
        if (isAuthenticated) {
            onNavigate('adminDashboard');
        } else {
            onNavigate('adminLogin');
        }
    };

    return (
        // UPDATED: Frosted Glass Background
        <header className="bg-white/60 dark:bg-black/60 backdrop-blur-md sticky top-0 z-50 border-b border-white/20 dark:border-white/5 shadow-sm">
            <nav className="container mx-auto px-6 md:px-8 py-3 flex justify-between items-center">
                <div className="flex items-center gap-4">
                     {isAiEnabled && (
                        <AIAssistBooking lang={lang} onParsed={onAIAssist} />
                    )}
                    <button onClick={() => onNavigate('landing')} className="font-heading text-xl md:text-2xl font-bold text-primary dark:text-white">
                        {t.title}
                    </button>
                </div>
                <div className="flex items-center space-x-4 md:space-x-6">
                    <button
                        onClick={toggleLang}
                        className="font-body text-sm font-bold text-primary dark:text-white hover:text-secondary transition-colors duration-200 border border-primary/20 dark:border-white/20 px-3 py-1 rounded-full"
                    >
                        {t.langLabel}
                    </button>
                    
                    <div className="h-6 border-l border-neutral-300 dark:border-neutral-700" aria-hidden="true"></div>
                    {isAuthenticated ? (
                        <>
                            <button
                                onClick={() => onNavigate('adminDashboard')}
                                className="flex items-center text-sm font-bold text-primary dark:text-white hover:text-secondary transition-colors duration-200"
                            >
                                <span className="material-symbols-outlined">dashboard</span>
                                <span className="hidden md:inline ml-2">{t.adminDashboard}</span>
                            </button>
                            <button
                                onClick={onLogout}
                                className="flex items-center text-sm font-bold text-error hover:opacity-80 transition-colors duration-200"
                            >
                                <span className="material-symbols-outlined">logout</span>
                                <span className="hidden md:inline ml-2">{t.logout}</span>
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={handleAdminClick}
                            className="flex items-center text-sm font-bold text-primary dark:text-white hover:text-secondary transition-colors duration-200"
                        >
                            <span className="material-symbols-outlined">admin_panel_settings</span>
                            <span className="hidden md:inline ml-2">{t.adminLogin}</span>
                        </button>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Header;