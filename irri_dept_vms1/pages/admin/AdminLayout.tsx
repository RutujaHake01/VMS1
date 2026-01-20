import React, { useState } from 'react';
import type { Language, Theme } from '../../App';
import { useAuth } from '../../contexts/AuthContext';

// Components
import AdminHeader from '../../components/admin/AdminHeader';
import AdminSidebar from '../../components/admin/AdminSidebar';

// Content Pages
import DashboardContent from './content/DashboardContent';         
import HodDashboardContent from './content/HodDashboardContent';   
import ClerkDashboardContent from './content/ClerkDashboardContent'; 
import ScheduleContent from './content/ScheduleContent';           
import OfficersContent from './content/OfficersContent';
import VisitorsContent from './content/VisitorsContent';
import AuditContent from './content/AuditContent';
import SettingsContent from './content/SettingsContent';

interface AdminLayoutProps {
    lang: Language;
    setLang: React.Dispatch<React.SetStateAction<Language>>;
    theme: Theme;
    setTheme: React.Dispatch<React.SetStateAction<Theme>>;
    onLogout: () => void;
}

const breadcrumbContent = {
    en: {
        dashboard: 'Dashboard',
        management: 'Management',
        schedule: 'Schedule & Availability',
        directory: 'Directory',
        officers: 'Officers',
        visitors: 'Visitors',
        system: 'System',
        audit: 'Audit Logs',
        settings: 'Settings'
    },
    hi: {
        dashboard: 'डैशबोर्ड',
        management: 'प्रबंधन',
        schedule: 'अनुसूची और उपलब्धता',
        directory: 'निर्देशिका',
        officers: 'अधिकारी',
        visitors: 'आगंतुक',
        system: 'सिस्टम',
        audit: 'ऑडिट लॉग',
        settings: 'सेटिंग्स'
    },
    mr: {
        dashboard: 'डॅशबोर्ड',
        management: 'व्यवस्थापन',
        schedule: 'वेळापत्रक आणि उपलब्धता',
        directory: 'निर्देशिका',
        officers: 'अधिकारी',
        visitors: 'अभ्यागत',
        system: 'सिस्टम',
        audit: 'ऑडिट लॉग',
        settings: 'सेटिंग्ज'
    }
};

const AdminLayout: React.FC<AdminLayoutProps> = (props) => {
    const { user } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const t = breadcrumbContent[props.lang];

    const breadcrumbMap: { [key: string]: string[] } = {
        dashboard: [user?.role?.toUpperCase() || 'Admin', t.dashboard],
        schedule: [t.management, t.schedule],
        officers: [t.directory, t.officers],
        visitors: [t.management, t.visitors],
        audit: [t.system, t.audit],
        settings: [t.system, t.settings],
    };

    const renderContent = () => {
        switch (currentPage) {
            case 'dashboard': 
                if (user?.role === 'hod') return <HodDashboardContent lang={props.lang} />;
                if (user?.role === 'clerk') return <ClerkDashboardContent lang={props.lang} />;
                return <DashboardContent lang={props.lang} />; 
            
            case 'schedule': return <ScheduleContent lang={props.lang} />;
            case 'officers': return <OfficersContent lang={props.lang} />;
            case 'visitors': return <VisitorsContent lang={props.lang} />;
            case 'audit': return <AuditContent lang={props.lang} />;
            case 'settings': return <SettingsContent lang={props.lang} />;
            default:
                return <div className="p-8">Page not found.</div>;
        }
    };

    return (
        // UPDATED: bg-transparent wrapper to show global theme
        <div className="flex h-screen bg-transparent text-neutral-900 dark:text-neutral-100 font-body">
            <AdminSidebar 
                isOpen={isSidebarOpen} 
                setIsOpen={setIsSidebarOpen} 
                currentPage={currentPage} 
                setCurrentPage={setCurrentPage}
                lang={props.lang} 
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <AdminHeader 
                    {...props} 
                    breadcrumb={breadcrumbMap[currentPage]} 
                    setCurrentPage={setCurrentPage}
                />
                {/* Content area uses a semi-transparent white for readability over the colored background */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;