import React from 'react';
import { Button, Tooltip, Avatar } from '@fluentui/react-components';
import { useAuth } from '../../contexts/AuthContext';
import type { Language } from '../../App';

interface AdminSidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    currentPage: string;
    setCurrentPage: (page: string) => void;
    lang: Language;
}

const content = {
    en: { title: "Irrigation Dept VMS", dashboard: "Dashboard", schedule: "My Schedule", visitors: "Visitors", officers: "Officers", audit: "Audit Log", settings: "Settings" },
    hi: { title: "सिंचाई विभाग वीएमएस", dashboard: "डैशबोर्ड", schedule: "मेरी समय सारिणी", visitors: "आगंतुक", officers: "अधिकारी", audit: "ऑडिट लॉग", settings: "सेटिंग्स" },
    mr: { title: "जलसंपदा विभाग वीएमएस", dashboard: "डॅशबोर्ड", schedule: "माझे वेळापत्रक", visitors: "अभ्यागत", officers: "अधिकारी", audit: "ऑडिट लॉग", settings: "सेटिंग्ज" }
};

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, setIsOpen, currentPage, setCurrentPage, lang }) => {
    const { user } = useAuth();
    const t = content[lang];
    // (Mock items list same as original)
    const navItems = [
        { id: 'dashboard', label: t.dashboard, icon: 'dashboard', roles: ['admin', 'hod', 'clerk'] },
        { id: 'schedule', label: t.schedule, icon: 'calendar_month', roles: ['admin', 'hod', 'clerk'] },
        { id: 'visitors', label: t.visitors, icon: 'groups', roles: ['admin', 'hod', 'clerk'] },
        { id: 'officers', label: t.officers, icon: 'badge', roles: ['admin', 'hod', 'clerk'] },
        { id: 'audit', label: t.audit, icon: 'manage_history', roles: ['admin'] },
        { id: 'settings', label: t.settings, icon: 'settings', roles: ['admin'] },
    ];

    return (
        // UPDATED: Glass Sidebar
        <aside className={`flex-shrink-0 bg-white/60 dark:bg-black/60 backdrop-blur-md border-r border-white/20 dark:border-white/5 flex flex-col transition-all duration-300 ${isOpen ? 'w-72' : 'w-20'}`}>
            <div className="h-16 flex items-center justify-center border-b border-white/20 dark:border-white/5 relative">
                 <div className={`flex items-center gap-2 overflow-hidden px-4 ${isOpen ? 'w-full' : 'justify-center'}`}>
                    <span className="material-symbols-outlined text-brand text-2xl flex-shrink-0">water_drop</span>
                    {isOpen && (
                        <span className="font-heading font-bold text-md text-neutral-800 dark:text-neutral-100 whitespace-nowrap overflow-hidden text-ellipsis">
                            {t.title}
                        </span>
                    )}
                 </div>
            </div>

            <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1">
                {navItems.map(item => (
                    <Tooltip key={item.id} content={item.label} relationship="label" position="after" disabled={isOpen}>
                        <button
                            onClick={() => setCurrentPage(item.id)}
                            className={`w-full flex items-center h-12 rounded-lg transition-all duration-200 group ${
                                currentPage === item.id 
                                ? 'bg-brand/10 text-brand' 
                                : 'text-neutral-600 dark:text-neutral-400 hover:bg-white/50 dark:hover:bg-white/10 hover:text-neutral-900 dark:hover:text-neutral-200'
                            } ${isOpen ? 'px-4' : 'justify-center'}`}
                        >
                            <span className={`material-symbols-outlined text-2xl ${currentPage === item.id ? 'fill-1' : ''}`}>{item.icon}</span>
                            {isOpen && <span className="ml-3 font-medium whitespace-nowrap animate-fadeIn">{item.label}</span>}
                        </button>
                    </Tooltip>
                ))}
            </nav>

            <div className="p-4 border-t border-white/20 dark:border-white/5">
                <div className={`flex items-center ${isOpen ? 'gap-3' : 'justify-center'}`}>
                     <Avatar name={user?.name} color="colorful" size={32} />
                     {isOpen && (
                         <div className="overflow-hidden">
                             <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">{user?.name}</p>
                         </div>
                     )}
                </div>
            </div>
        </aside>
    );
};

export default AdminSidebar;