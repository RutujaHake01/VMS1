import React, { useState } from 'react';
import type { Language } from '../../../App';
import {
  Input,
  Badge,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  TableCellLayout,
  Avatar,
  Text,
  Checkbox,
  Button,
} from '@fluentui/react-components';

interface AuditContentProps {
  lang: Language;
}

// --- Types ---
interface AuditLog {
  id: string;
  time: string;
  user: string;
  role: string;
  action: string;
  description: string;
  status: 'success' | 'failure';
}

// --- Localization ---
const content = {
  en: {
    title: 'Activity Log',
    subtitle: 'Track and export system activities.',
    searchPlaceholder: 'Search by user or action...',
    export: 'Export Selected CSV',
    columns: {
      user: 'User',
      action: 'Activity',
      time: 'Time',
      status: 'Status',
    },
    emptyState: 'No matching records found.',
  },
  hi: {
    title: 'गतिविधि लॉग',
    subtitle: 'सिस्टम गतिविधियों को ट्रैक और निर्यात करें।',
    searchPlaceholder: 'उपयोगकर्ता या गतिविधि द्वारा खोजें...',
    export: 'चयनित CSV निर्यात करें',
    columns: {
      user: 'उपयोगकर्ता',
      action: 'गतिविधि',
      time: 'समय',
      status: 'स्थिति',
    },
    emptyState: 'कोई मेल खाते रिकॉर्ड नहीं मिले।',
  },
  mr: {
    title: 'अॅक्टिव्हिटी लॉग',
    subtitle: 'सिस्टम क्रियाकलापांचा मागोवा घ्या आणि निर्यात करा.',
    searchPlaceholder: 'वापरकर्ता किंवा क्रियाकलाप शोधा...',
    export: 'निवडलेले CSV निर्यात करा',
    columns: {
      user: 'वापरकर्ता',
      action: 'क्रियाकलाप',
      time: 'वेळ',
      status: 'स्थिती',
    },
    emptyState: 'कोणत्याही जुळणाऱ्या नोंदी सापडल्या नाहीत.',
  }
};

// --- Mock Data ---
const simpleLogs: AuditLog[] = [
  { id: '1', time: 'Today, 2:32 PM', user: 'Rajesh K.', role: 'Admin', action: 'Blacklisted Visitor', description: 'Visitor BL-002 marked for trespassing', status: 'success' },
  { id: '2', time: 'Today, 2:30 PM', user: 'System AI', role: 'Bot', action: 'Overstay Alert', description: 'Detected visitor overstaying in Zone B', status: 'success' },
  { id: '3', time: 'Today, 2:15 PM', user: 'Anil Gupta', role: 'Guard', action: 'Check-In', description: 'Scanned Pass #885 at Gate 1', status: 'success' },
  { id: '4', time: 'Today, 1:45 PM', user: 'Unknown', role: 'External', action: 'Login Failed', description: '3 invalid password attempts', status: 'failure' },
  { id: '5', time: 'Today, 12:00 PM', user: 'System', role: 'Automated', action: 'Backup Created', description: 'Daily database backup completed', status: 'success' },
];

const AuditContent: React.FC<AuditContentProps> = ({ lang }) => {
  const t = content[lang];
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filter logs based on search
  const filteredLogs = simpleLogs.filter(log => 
    log.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Checkbox Logic ---

  const handleSelectAll = (_: any, data: { checked: boolean | 'mixed' }) => {
    if (data.checked === true) {
      // Select all currently filtered IDs
      setSelectedIds(new Set(filteredLogs.map(log => log.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelection = new Set(selectedIds);
    if (checked) {
      newSelection.add(id);
    } else {
      newSelection.delete(id);
    }
    setSelectedIds(newSelection);
  };

  // --- CSV Export Logic ---

  const handleExport = () => {
    if (selectedIds.size === 0) return;

    // Get the actual log objects that are selected
    const logsToExport = simpleLogs.filter(log => selectedIds.has(log.id));

    // Define CSV Headers
    const headers = ['ID', 'Time', 'User', 'Role', 'Action', 'Description', 'Status'];
    
    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...logsToExport.map(log => {
        // Escape quotes and commas for safety
        const safeDesc = `"${log.description.replace(/"/g, '""')}"`;
        return [log.id, log.time, log.user, log.role, log.action, safeDesc, log.status].join(',');
      })
    ].join('\n');

    // Trigger Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-neutral-950 p-6 md:p-8">
      
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
                {t.title}
                </h1>
                <p className="text-neutral-500 mb-6 max-w-2xl">
                {t.subtitle}
                </p>
            </div>
            
            {/* Export Button - Only shows when items are selected */}
            {selectedIds.size > 0 && (
                <Button 
                    appearance="primary" 
                    icon={<span className="material-symbols-outlined">download</span>}
                    onClick={handleExport}
                >
                    {t.export} ({selectedIds.size})
                </Button>
            )}
        </div>

        <Input 
          className="w-full max-w-md"
          size="large"
          placeholder={t.searchPlaceholder}
          contentAfter={<span className="material-symbols-outlined text-neutral-400">search</span>}
          value={searchTerm}
          onChange={(e, data) => setSearchTerm(data.value)}
        />
      </div>

      {/* Simplified Table */}
      <div className="flex-grow overflow-auto border border-neutral-200 dark:border-neutral-800 rounded-xl bg-neutral-50/50 dark:bg-neutral-900/50">
        <Table aria-label="Simple Audit Log">
          <TableHeader>
            <TableRow>
              {/* Select All Checkbox */}
              <TableHeaderCell style={{ width: '40px' }}>
                <Checkbox 
                    checked={
                        filteredLogs.length > 0 && selectedIds.size === filteredLogs.length ? true :
                        selectedIds.size > 0 ? 'mixed' : false
                    }
                    onChange={handleSelectAll}
                />
              </TableHeaderCell>
              <TableHeaderCell>{t.columns.user}</TableHeaderCell>
              <TableHeaderCell>{t.columns.action}</TableHeaderCell>
              <TableHeaderCell>{t.columns.time}</TableHeaderCell>
              <TableHeaderCell>{t.columns.status}</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <TableRow key={log.id} className="hover:bg-white dark:hover:bg-neutral-800 transition-colors">
                  
                  {/* Row Checkbox */}
                  <TableCell>
                    <Checkbox 
                        checked={selectedIds.has(log.id)}
                        onChange={(_, data) => handleSelectRow(log.id, !!data.checked)}
                    />
                  </TableCell>

                  <TableCell>
                    <TableCellLayout media={<Avatar name={log.user} color="colorful" size={32} />}>
                       <div className="flex flex-col">
                           <Text weight="semibold">{log.user}</Text>
                           <Text size={200} className="text-neutral-500">{log.role}</Text>
                       </div>
                    </TableCellLayout>
                  </TableCell>

                  <TableCell>
                      <div className="flex flex-col py-2">
                          <Text weight="medium">{log.action}</Text>
                          <Text size={200} className="text-neutral-500">{log.description}</Text>
                      </div>
                  </TableCell>

                  <TableCell>
                    <Text className="text-neutral-500">{log.time}</Text>
                  </TableCell>

                  <TableCell>
                    {log.status === 'success' ? (
                       <Badge appearance="tint" color="success" icon={<span className="material-symbols-outlined text-[14px]">check_circle</span>}>
                           Success
                       </Badge>
                    ) : (
                       <Badge appearance="tint" color="danger" icon={<span className="material-symbols-outlined text-[14px]">error</span>}>
                           Failed
                       </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-neutral-400">
                    <div className="flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-4xl">search_off</span>
                        <Text>{t.emptyState}</Text>
                    </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AuditContent;