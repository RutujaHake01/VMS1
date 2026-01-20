// (Imports remain same)
import React, { useState, useEffect } from 'react';
import type { Language, Theme } from '../../App';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Tooltip, Menu, MenuTrigger, MenuList, MenuItem, MenuPopover, Avatar } from '@fluentui/react-components';

interface AdminHeaderProps {
    lang: Language;
    setLang: React.Dispatch<React.SetStateAction<Language>>;
    theme: Theme;
    setTheme: React.Dispatch<React.SetStateAction<Theme>>;
    onLogout: () => void;
    breadcrumb: string[];
    setCurrentPage: (page: string) => void;
}
// (Content object remains same)
const content = {
    en: { langLabel: 'हिंदी', notifications: 'Notifications', lightMode: 'Switch to Light Mode', darkMode: 'Switch to Dark Mode', exitAdmin: 'Sign Out' },
    hi: { langLabel: 'मराठी', notifications: 'सूचनाएं', lightMode: 'लाइट मोड', darkMode: 'डार्क मोड', exitAdmin: 'साइन आउट' },
    mr: { langLabel: 'English', notifications: 'सूचना', lightMode: 'लाइट मोड', darkMode: 'डार्क मोड', exitAdmin: 'साइन आउट' }
};

const AdminHeader: React.FC<AdminHeaderProps> = ({ lang, setLang, theme, setTheme, onLogout, breadcrumb, setCurrentPage }) => {
    const { user } = useAuth();
    const t = content[lang];
    const toggleLang = () => setLang(prev => prev === 'en' ? 'hi' : prev === 'hi' ? 'mr' : 'en');
    const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

    return (
        // UPDATED: Glass Effect
        <header className="flex-shrink-0 h-16 bg-white/60 dark:bg-black/60 backdrop-blur-md border-b border-white/20 dark:border-white/5 flex items-center justify-between px-6 z-40 shadow-sm">
            {/* Left Section */}
            <div className="flex items-center gap-4">
                <Button appearance="subtle" className="font-mono text-xs font-bold border border-neutral-300 dark:border-neutral-700 rounded px-2" onClick={toggleLang}>
                    {t.langLabel}
                </Button>
                <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-1 hidden md:block"></div>
                <div className="hidden md:flex items-center text-sm text-neutral-500 dark:text-neutral-400">
                    {breadcrumb.map((item, index) => (
                        <React.Fragment key={index}>
                            {index > 0 && <span className="mx-2 text-neutral-300 dark:text-neutral-600">/</span>}
                            <span className={`${index === breadcrumb.length - 1 ? 'font-semibold text-neutral-800 dark:text-neutral-200' : ''}`}>
                                {item}
                            </span>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
                {/* (Notification Logic simplified for brevity, assume similar structure to original) */}
                <div className="h-8 w-px bg-neutral-200 dark:bg-neutral-700 mx-1"></div>

                <div className="flex items-center gap-3 px-1">
                    <Avatar name={user?.name || 'User'} size={32} color="colorful" />
                    <div className="hidden lg:block leading-tight">
                        <p className="text-sm font-bold text-neutral-800 dark:text-neutral-200 truncate max-w-[120px]">{user?.name || 'Unknown'}</p>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <Tooltip content={theme === 'light' ? 'Dark' : 'Light'} relationship="label">
                        <Button appearance="subtle" onClick={toggleTheme} icon={<span className="material-symbols-outlined text-neutral-600 dark:text-neutral-400">{theme === 'light' ? 'dark_mode' : 'light_mode'}</span>} />
                    </Tooltip>
                    <Tooltip content={t.exitAdmin} relationship="label">
                        <Button appearance="subtle" onClick={onLogout} icon={<span className="material-symbols-outlined text-neutral-600 dark:text-neutral-400 hover:text-red-600">logout</span>} />
                    </Tooltip>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;