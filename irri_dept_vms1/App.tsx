import React, { useState, useEffect } from 'react';
import { FluentProvider, webLightTheme, webDarkTheme, PartialTheme, Theme } from '@fluentui/react-components';
import Header from './components/Header';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import Footer from './components/Footer';
import RegistrationWizard, { FormData } from './components/wizard/RegistrationWizard';
import TrackStatus from './components/TrackStatus';
import AIErrorBoundary from './components/AIErrorBoundary';
import { useFeatureFlag } from './hooks/useFeatureFlag';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AdminLogin from './pages/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';

export type Language = 'en' | 'hi' | 'mr';
export type Theme = 'light' | 'dark';
export type View = 'landing' | 'wizard' | 'track' | 'adminLogin' | 'adminDashboard';

// --- THEME CONFIGURATION ---
const THEME_PALETTE = {
    color1: '#B2EDDF', 
    color2: '#79CFBD',
    color3: '#479E8D',
    color4: '#368E7E',
    color5: '#076F60',
    color6: '#005144', // Primary Brand
};

const avanyaLightTheme: PartialTheme & Theme = {
    ...webLightTheme,
    // Brand (Teal)
    colorBrandBackground: THEME_PALETTE.color6,
    colorBrandBackgroundHover: THEME_PALETTE.color5,
    colorBrandBackgroundPressed: THEME_PALETTE.color4,
    colorBrandBackgroundStatic: THEME_PALETTE.color6,
    // Compound (Lighter Teal)
    colorCompoundBrandBackground: THEME_PALETTE.color3,
    colorCompoundBrandBackgroundHover: THEME_PALETTE.color2,
    colorCompoundBrandBackgroundPressed: THEME_PALETTE.color4,
};

const avanyaDarkTheme: PartialTheme & Theme = {
    ...webDarkTheme,
    // Brand (Teal - adjusted for dark mode)
    colorBrandBackground: THEME_PALETTE.color4, 
    colorBrandBackgroundHover: THEME_PALETTE.color3,
    colorBrandBackgroundPressed: THEME_PALETTE.color2,
    colorBrandBackgroundStatic: THEME_PALETTE.color4,
    // Compound
    colorCompoundBrandBackground: THEME_PALETTE.color3,
    colorCompoundBrandBackgroundHover: THEME_PALETTE.color2,
    colorCompoundBrandBackgroundPressed: THEME_PALETTE.color1,
};

const AppContent: React.FC = () => {
    const [lang, setLang] = useState<Language>('en');
    const [theme, setTheme] = useState<Theme>('light');
    const [view, setView] = useState<View>('landing');
    const [aiFormData, setAiFormData] = useState<Partial<FormData> | null>(null);

    const isAiEnabled = useFeatureFlag('ai');
    const { isAuthenticated, logout } = useAuth();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [view]);

    useEffect(() => {
        const root = window.document.documentElement;
        const isDark = theme === 'dark';
        root.classList.toggle('dark', isDark);
        root.lang = lang;
    }, [theme, lang]);
    
    useEffect(() => {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
    }, []);

    const handleLogout = () => {
        logout();
        setView('landing');
    };

    const handleAIAssist = (parsedData: Partial<FormData>) => {
        setAiFormData(parsedData);
        setView('wizard');
    };
    
    const handleWizardClose = () => {
        setView('landing');
        setAiFormData(null);
    }

    const renderView = () => {
        if (view === 'adminLogin' && !isAuthenticated) {
            return <AdminLogin lang={lang} onLoginSuccess={() => setView('adminDashboard')} />;
        }
        if (view === 'adminDashboard' || (view === 'adminLogin' && isAuthenticated)) {
             if (isAuthenticated) {
                return <AdminLayout lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} onLogout={handleLogout} />;
             } else {
                 return <AdminLogin lang={lang} onLoginSuccess={() => setView('adminDashboard')} />;
             }
        }

        return (
            // UPDATED: Removed bg-neutral-50, added bg-transparent to show body gradient
            <div className="flex flex-col min-h-screen bg-transparent">
                <Header 
                    lang={lang} 
                    setLang={setLang} 
                    theme={theme} 
                    setTheme={setTheme} 
                    onAIAssist={handleAIAssist}
                    isAiEnabled={isAiEnabled}
                    onNavigate={setView}
                    onLogout={handleLogout}
                />
                <main className="flex-grow">
                    <AIErrorBoundary>
                        {view === 'wizard' && <RegistrationWizard lang={lang} onBackToHome={handleWizardClose} initialData={aiFormData} />}
                        {view === 'track' && <TrackStatus lang={lang} onBackToHome={() => setView('landing')} />}
                        {view === 'landing' && (
                            <>
                                <Hero lang={lang} onBookAppointment={() => setView('wizard')} onTrackStatus={() => setView('track')} />
                                <HowItWorks lang={lang} />
                            </>
                        )}
                    </AIErrorBoundary>
                </main>
                <Footer lang={lang} />
            </div>
        );
    }

    return (
        <FluentProvider theme={theme === 'light' ? avanyaLightTheme : avanyaDarkTheme}>
            {renderView()}
        </FluentProvider>
    );
}

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;