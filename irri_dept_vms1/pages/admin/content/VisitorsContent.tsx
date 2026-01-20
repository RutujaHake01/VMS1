import React, { useState, useEffect, useMemo } from 'react';
import type { Language } from '../../../App';
import { useAuth } from '../../../contexts/AuthContext';
import { notifyVisitor, getOfficerSchedule, ScheduleSlot, updateRequestStatus } from '../../../utils/mockDatabase';
import {
  Button,
  Input,
  Avatar,
  Badge,
  TabList,
  Tab,
  SelectTabData,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  TableCellLayout,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  Dialog,
  DialogSurface,
  DialogBody,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@fluentui/react-components';
import ScheduleBoard from '../../../components/admin/schedule/ScheduleBoard';

interface VisitorsContentProps {
  lang: Language;
}

// --- Types ---
type VisitorStatus = 'pending' | 'checked-in' | 'checked-out' | 'expected' | 'overstay' | 'rejected' | 'waiting';

interface Visitor {
  id: string;
  passId: string;
  name: string;
  userType?: 'Visitor' | 'Vendor' | 'Officer';
  mobile: string;
  hostName: string;
  hostDept: string;
  purpose: string;
  inTime: string | null;
  outTime: string | null;
  expectedTime: string; 
  status: VisitorStatus;
  idProofImage?: string; 
}

const initialVisitors: Visitor[] = [
  {
    id: 'v0', passId: 'REQ-2024-000', name: 'Ramesh Gupta', userType: 'Vendor', mobile: '+91 98765 00099',
    hostName: 'Chief Engineer', hostDept: 'Irrigation HQ', purpose: 'Tender Inquiry', inTime: null, outTime: null,
    expectedTime: '11:00 - 11:30', status: 'pending',
    idProofImage: 'https://images.unsplash.com/photo-1563237023-b1e970526dcb?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'v1', passId: 'PASS-2024-001', name: 'Arjun Verma', userType: 'Visitor', mobile: '+91 98765 00001',
    hostName: 'Rajesh Kumar', hostDept: 'Canal Div', purpose: 'Complaint', inTime: '09:45', outTime: null,
    expectedTime: '10:00 - 10:30', status: 'checked-in',
    idProofImage: 'https://images.unsplash.com/photo-1563237023-b1e970526dcb?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'v4', passId: 'PASS-2024-004', name: 'Lisa Ray', userType: 'Officer', mobile: '+91 98765 00004',
    hostName: 'HOD', hostDept: 'Finance', purpose: 'Audit', inTime: null, outTime: null,
    expectedTime: '14:00 - 15:00', status: 'expected',
    idProofImage: 'https://images.unsplash.com/photo-1563237023-b1e970526dcb?auto=format&fit=crop&w=600&q=80'
  },
];

const content = {
  en: {
    title: 'Visitor Requests & Master Data',
    subtitle: 'Approve pending requests, monitor footfall, and manage security.',
    tabs: { pending: 'Pending Approval', inside: 'Checked In', expected: 'Expected/Approved', overstay: 'Overstay / Alerts', history: 'History' },
    searchPlaceholder: 'Search by visitor name, pass ID, or mobile...',
    columns: { visitor: 'Visitor Details', host: 'Host & Department', timing: 'Timing', status: 'Status', actions: 'Actions' },
    actions: { approve: 'Approve', reject: 'Disapprove', wait: 'Wait', details: 'View Details', confirm: 'Confirm Approval', cancel: 'Cancel', reschedule: 'Confirm & Reschedule' },
    status: { 'pending': 'Pending', 'waiting': 'Waiting List', 'checked-in': 'Checked In', 'checked-out': 'Checked Out', 'expected': 'Approved', 'overstay': 'Overstay', 'rejected': 'Rejected' },
    approvalModal: { title: 'Process Visitor Request', desc: 'Check the officer\'s availability before confirming this visitor.', purpose: 'PURPOSE', reqTime: 'REQUESTED TIME', idProof: 'Identity Proof', checkAvail: 'Check Your Availability', selectedSlot: 'Selected Slot:', instructions: '* Hover over Red/Yellow slots to see meeting details. Click a Green slot to select it for this visitor.' },
    idModal: { title: 'ID Proof Preview', noDoc: 'No document available to preview.' }
  },
  hi: {
    title: 'आगंतुक अनुरोध और डेटा',
    subtitle: 'लंबित अनुरोधों को अनुमोदित करें और सुरक्षा प्रबंधित करें।',
    tabs: { pending: 'लंबित स्वीकृति', inside: 'चेक इन', expected: 'अपेक्षित/स्वीकृत', overstay: 'ओवरस्टे / अलर्ट', history: 'इतिहास' },
    searchPlaceholder: 'नाम, पास आईडी या मोबाइल से खोजें...',
    columns: { visitor: 'आगंतुक विवरण', host: 'मेजबान', timing: 'समय', status: 'स्थिति', actions: 'क्रियाएँ' },
    actions: { approve: 'स्वीकार करें', reject: 'अस्वीकार करें', wait: 'प्रतीक्षा करें', details: 'विवरण देखें', confirm: 'पुष्टि करें', cancel: 'रद्द करें', reschedule: 'पुष्टि करें और पुनर्निर्धारित करें' },
    status: { 'pending': 'लंबित', 'waiting': 'प्रतीक्षा सूची', 'checked-in': 'चेक इन', 'checked-out': 'चेक आउट', 'expected': 'स्वीकृत', 'overstay': 'ओवरस्टे', 'rejected': 'अस्वीकृत' },
    approvalModal: { title: 'आगंतुक अनुरोध संसाधित करें', desc: 'इस आगंतुक की पुष्टि करने से पहले अधिकारी की उपलब्धता की जाँच करें।', purpose: 'उद्देश्य', reqTime: 'अनुरोधित समय', idProof: 'पहचान प्रमाण', checkAvail: 'अपनी उपलब्धता की जाँच करें', selectedSlot: 'चयनित स्लॉट:', instructions: '* विवरण देखने के लिए लाल/पीले स्लॉट पर होवर करें। इसे चुनने के लिए हरे स्लॉट पर क्लिक करें।' },
    idModal: { title: 'आईडी प्रमाण पूर्वावलोकन', noDoc: 'पूर्वावलोकन के लिए कोई दस्तावेज़ उपलब्ध नहीं है।' }
  },
  mr: {
    title: 'अभ्यागत विनंत्या आणि मास्टर डेटा',
    subtitle: 'प्रलंबित विनंत्या मंजूर करा, फूटफॉलचे निरीक्षण करा आणि सुरक्षा व्यवस्थापित करा.',
    tabs: { pending: 'मंजूरी प्रलंबित', inside: 'चेक इन', expected: 'अपेक्षित/मंजूर', overstay: 'ओव्हरस्टे / अलर्ट', history: 'इतिहास' },
    searchPlaceholder: 'अभ्यागताचे नाव, पास आयडी किंवा मोबाईलद्वारे शोधा...',
    columns: { visitor: 'अभ्यागत तपशील', host: 'यजमान आणि विभाग', timing: 'वेळ', status: 'स्थिती', actions: 'क्रिया' },
    actions: { approve: 'मंजूर करा', reject: 'नाकारा', wait: 'प्रतीक्षा करा', details: 'तपशील पहा', confirm: 'मंजुरीची पुष्टी करा', cancel: 'रद्द करा', reschedule: 'पुष्टी करा आणि पुन्हा शेड्यूल करा' },
    status: { 'pending': 'प्रलंबित', 'waiting': 'प्रतीक्षा यादी', 'checked-in': 'चेक इन', 'checked-out': 'चेक आउट', 'expected': 'मंजूर', 'overstay': 'ओव्हरस्टे', 'rejected': 'नाकारले' },
    approvalModal: { title: 'अभ्यागत विनंतीवर प्रक्रिया करा', desc: 'या अभ्यागताची पुष्टी करण्यापूर्वी अधिकाऱ्याची उपलब्धता तपासा.', purpose: 'उद्देश', reqTime: 'विनंती केलेली वेळ', idProof: 'ओळख पुरावा', checkAvail: 'तुमची उपलब्धता तपासा', selectedSlot: 'निवडलेला स्लॉट:', instructions: '* तपशील पाहण्यासाठी लाल/पिवळ्या स्लॉटवर फिरवा. निवडण्यासाठी हिरव्या स्लॉटवर क्लिक करा.' },
    idModal: { title: 'ओळख पुरावा पूर्वावलोकन', noDoc: 'पूर्वावलोकन करण्यासाठी कोणताही दस्तऐवज उपलब्ध नाही.' }
  },
};

const VisitorsContent: React.FC<VisitorsContentProps> = ({ lang }) => {
  const t = content[lang];
  const { user } = useAuth();
  
  const [visitors, setVisitors] = useState<Visitor[]>(initialVisitors);
  const [selectedTab, setSelectedTab] = useState<string>('pending');
  const [searchTerm, setSearchTerm] = useState('');

  // Approval Modal State
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null);
  
  // ID Preview Modal State
  const [isIdPreviewOpen, setIsIdPreviewOpen] = useState(false);

  // Schedule Logic
  const [mySlots, setMySlots] = useState<ScheduleSlot[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(''); 

  const myId = useMemo(() => {
        if (user?.role === 'admin') return 'admin_1';
        if (user?.role === 'clerk') return 'clerk_1';
        return 'off_1'; 
  }, [user]);

  // --- Actions ---
  const handleStatusChange = async (id: string, newStatus: VisitorStatus) => {
    const visitor = visitors.find(v => v.id === id);
    if (visitor) {
        setVisitors(prev => prev.map(v => v.id === id ? { ...v, status: newStatus } : v));
        await notifyVisitor(visitor.name, visitor.mobile, newStatus);
        
        if (newStatus === 'expected' && selectedTimeSlot && selectedTimeSlot !== visitor.expectedTime) {
             setVisitors(prev => prev.map(v => v.id === id ? { ...v, expectedTime: selectedTimeSlot } : v));
        }
        
        alert(`Status updated to '${newStatus}' for ${visitor.name}.`);
    }
    if (isApprovalOpen) closeApprovalModal();
  };

  const openApprovalModal = (visitor: Visitor) => {
    setSelectedVisitor(visitor);
    setSelectedTimeSlot(visitor.expectedTime);
    setIsApprovalOpen(true);
    
    setLoadingSchedule(true);
    getOfficerSchedule(myId, new Date()).then(slots => {
        setMySlots(slots);
        setLoadingSchedule(false);
    });
  };

  const closeApprovalModal = () => {
    setIsApprovalOpen(false);
    setSelectedVisitor(null);
    setSelectedTimeSlot('');
  };

  const handleSlotSelect = (slot: ScheduleSlot) => {
      if (slot.status === 'available') {
          setSelectedTimeSlot(slot.time);
      }
  };

  // --- Filter Logic ---
  const handleTabSelect = (_: unknown, data: SelectTabData) => setSelectedTab(String(data.value));

  const getStatusStyle = (status: VisitorStatus) => {
    switch (status) {
      case 'pending': return { color: 'brand' as const, icon: 'pending' };
      case 'waiting': return { color: 'warning' as const, icon: 'hourglass_top' };
      case 'checked-in': return { color: 'success' as const, icon: 'login' };
      case 'checked-out': return { color: 'neutral' as const, icon: 'logout' };
      case 'overstay': return { color: 'danger' as const, icon: 'warning' };
      case 'expected': return { color: 'brand' as const, icon: 'check_circle' };
      case 'rejected': return { color: 'important' as const, icon: 'block' };
    }
  };

  const filteredVisitors = useMemo(() => {
    let filtered = visitors;
    if (selectedTab !== 'all') {
       if (selectedTab === 'pending') filtered = filtered.filter(v => v.status === 'pending' || v.status === 'waiting');
       else if (selectedTab === 'inside') filtered = filtered.filter(v => v.status === 'checked-in');
       else if (selectedTab === 'expected') filtered = filtered.filter(v => v.status === 'expected');
       else if (selectedTab === 'overstay') filtered = filtered.filter(v => v.status === 'overstay');
       else if (selectedTab === 'history') filtered = filtered.filter(v => v.status === 'checked-out' || v.status === 'rejected');
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(v => v.name.toLowerCase().includes(term) || v.passId.toLowerCase().includes(term));
    }
    return filtered;
  }, [selectedTab, searchTerm, visitors]);

  return (
    <div className="h-full flex flex-col bg-neutral-50 dark:bg-neutral-950">
      
      {/* Header Section */}
      <div className="p-6 pb-0">
        <div className="flex justify-between items-start mb-4">
             <div>
                <h1 className="text-2xl font-bold font-heading text-neutral-900 dark:text-neutral-100">{t.title}</h1>
                <p className="text-neutral-500 mt-1">{t.subtitle}</p>
             </div>
        </div>

        <div className="flex flex-col gap-4 mt-4">
          <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800 p-2 overflow-x-auto">
             <TabList selectedValue={selectedTab} onTabSelect={handleTabSelect}>
                <Tab value="pending" icon={<span className="material-symbols-outlined text-brand">pending_actions</span>}>{t.tabs.pending}</Tab>
                <Tab value="expected" icon={<span className="material-symbols-outlined text-success">event_available</span>}>{t.tabs.expected}</Tab>
                <Tab value="inside" icon={<span className="material-symbols-outlined text-neutral-500">login</span>}>{t.tabs.inside}</Tab>
                <Tab value="history">{t.tabs.history}</Tab>
            </TabList>
          </div>
          <Input 
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e, data) => setSearchTerm(data.value)}
            contentAfter={<span className="material-symbols-outlined text-neutral-500">search</span>}
            className="w-full md:max-w-md"
          />
        </div>
      </div>

      {/* Data Grid Section */}
      <div className="flex-grow p-6 overflow-hidden">
        <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-800 h-full overflow-y-auto">
          <Table aria-label="Visitor Data Table">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>{t.columns.visitor}</TableHeaderCell>
                <TableHeaderCell>{t.columns.host}</TableHeaderCell>
                <TableHeaderCell>{t.columns.timing}</TableHeaderCell>
                <TableHeaderCell>{t.columns.status}</TableHeaderCell>
                <TableHeaderCell className="text-right">{t.columns.actions}</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVisitors.map((visitor) => {
                 const statusConfig = getStatusStyle(visitor.status);
                 return (
                  <TableRow key={visitor.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                    <TableCell>
                      <TableCellLayout media={<Avatar name={visitor.name} size={40} color="colorful" />}>
                          <div className="flex flex-col">
                            <span className="font-semibold text-neutral-900 dark:text-neutral-100">{visitor.name}</span>
                            <span className="text-xs text-neutral-500 font-mono">{visitor.passId}</span>
                            {visitor.userType && <span className="text-xs font-bold text-primary">{visitor.userType}</span>}
                          </div>
                      </TableCellLayout>
                    </TableCell>
                    <TableCell>
                      <TableCellLayout>
                          <div className="flex flex-col">
                            <span className="text-neutral-900 dark:text-neutral-100">{visitor.hostName}</span>
                            <span className="text-xs text-neutral-500">{visitor.hostDept}</span>
                            <Badge appearance="tint" color="brand" shape="rounded" size="extra-small" className="mt-1 w-max">{visitor.purpose}</Badge>
                          </div>
                      </TableCellLayout>
                    </TableCell>
                    <TableCell>
                      <TableCellLayout>
                        <div className="flex flex-col gap-1 text-sm">
                            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">schedule</span>{visitor.expectedTime}</span>
                        </div>
                      </TableCellLayout>
                    </TableCell>
                    <TableCell>
                      <TableCellLayout>
                        <Badge appearance="tint" color={statusConfig.color} icon={<span className="material-symbols-outlined text-[14px]">{statusConfig.icon}</span>}>
                            {t.status[visitor.status]}
                        </Badge>
                      </TableCellLayout>
                    </TableCell>
                    <TableCell>
                      <TableCellLayout className="justify-end">
                          <div className="flex justify-end gap-2">
                            {(visitor.status === 'pending' || visitor.status === 'waiting') ? (
                                <>
                                    <Button size="small" appearance="primary" onClick={() => openApprovalModal(visitor)}>{t.actions.approve}</Button>
                                    <Button size="small" appearance="outline" onClick={() => handleStatusChange(visitor.id, 'waiting')}>{t.actions.wait}</Button>
                                    <Button size="small" appearance="subtle" className="text-error" onClick={() => handleStatusChange(visitor.id, 'rejected')}>{t.actions.reject}</Button>
                                </>
                            ) : (
                                <Button appearance="subtle" icon={<span className="material-symbols-outlined">more_vert</span>} />
                            )}
                          </div>
                      </TableCellLayout>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* --- PROCESS REQUEST MODAL --- */}
      <Dialog open={isApprovalOpen} onOpenChange={(e, data) => !data.open && closeApprovalModal()}>
        <DialogSurface className="w-full max-w-5xl max-h-[90vh] relative">
            <div className="absolute top-4 right-4 z-10">
                <Button 
                    appearance="subtle" 
                    icon={<span className="material-symbols-outlined">close</span>} 
                    onClick={closeApprovalModal} 
                    aria-label="Close"
                />
            </div>

            <DialogBody>
                <DialogTitle className="pr-10">{t.approvalModal.title}</DialogTitle>
                <DialogContent>
                    {selectedVisitor && (
                        <div className="space-y-6 mt-4">
                            
                            <div className="flex flex-col md:flex-row gap-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30">
                                <div className="flex items-center gap-4 min-w-[200px]">
                                    <Avatar name={selectedVisitor.name} size={64} color="colorful" />
                                    <div>
                                        <p className="font-bold text-lg text-neutral-900 dark:text-neutral-100">{selectedVisitor.name}</p>
                                        <p className="text-sm text-neutral-500">{selectedVisitor.userType || 'Visitor'}</p>
                                    </div>
                                </div>
                                <div className="h-px md:h-auto w-full md:w-px bg-blue-200 dark:bg-blue-800"></div>
                                
                                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-3">
                                        <div>
                                            <p className="text-xs uppercase font-bold text-neutral-400">{t.approvalModal.purpose}</p>
                                            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">{selectedVisitor.purpose}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs uppercase font-bold text-neutral-400">{t.approvalModal.reqTime}</p>
                                            <p className="text-sm font-bold text-neutral-900 dark:text-white font-mono">{selectedVisitor.expectedTime}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-start justify-start sm:justify-end">
                                        <Button 
                                            appearance="outline" 
                                            icon={<span className="material-symbols-outlined text-[18px]">visibility</span>}
                                            disabled={!selectedVisitor.idProofImage}
                                            onClick={() => setIsIdPreviewOpen(true)}
                                            className="w-full sm:w-auto"
                                        >
                                            {t.approvalModal.idProof}
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="text-lg font-bold text-neutral-800 dark:text-white flex items-center gap-2">
                                        <span className="material-symbols-outlined text-blue-600">calendar_month</span>
                                        {t.approvalModal.checkAvail}
                                    </h3>
                                    <div className="text-sm bg-neutral-100 dark:bg-neutral-800 px-3 py-1 rounded-full border border-neutral-200 dark:border-neutral-700">
                                        {t.approvalModal.selectedSlot} <span className="font-bold text-blue-600 font-mono">{selectedTimeSlot || "None"}</span>
                                    </div>
                                </div>

                                <div className="relative border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden p-4 bg-neutral-50/50 dark:bg-neutral-900">
                                    <ScheduleBoard 
                                        slots={mySlots} 
                                        loading={loadingSchedule} 
                                        isViewingSelf={true} 
                                        onRequest={(slot) => handleSlotSelect(slot)} 
                                    />
                                    
                                    <div className="text-center mt-4 text-xs text-neutral-400 italic">
                                        {t.approvalModal.instructions}
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button appearance="secondary" onClick={closeApprovalModal}>{t.actions.cancel}</Button>
                    <Button appearance="outline" onClick={() => { if(selectedVisitor) handleStatusChange(selectedVisitor.id, 'rejected'); }}>{t.actions.reject}</Button>
                    <Button 
                        appearance="primary" 
                        disabled={!selectedTimeSlot}
                        onClick={() => { if(selectedVisitor) handleStatusChange(selectedVisitor.id, 'expected'); }}
                    >
                        {selectedTimeSlot !== selectedVisitor?.expectedTime ? t.actions.reschedule : t.actions.confirm}
                    </Button>
                </DialogActions>
            </DialogBody>
        </DialogSurface>
      </Dialog>

      {/* --- ID PREVIEW MODAL --- */}
      <Dialog open={isIdPreviewOpen} onOpenChange={(e, data) => !data.open && setIsIdPreviewOpen(false)}>
        <DialogSurface className="w-full max-w-3xl relative"> 
            <div className="absolute top-4 right-4 z-10">
                <Button 
                    appearance="subtle" 
                    icon={<span className="material-symbols-outlined">close</span>} 
                    onClick={() => setIsIdPreviewOpen(false)} 
                    aria-label="Close Preview"
                />
            </div>

            <DialogBody>
                <DialogTitle>{t.idModal.title}</DialogTitle>
                <DialogContent>
                    {selectedVisitor?.idProofImage ? (
                        <div className="flex justify-center bg-black/5 dark:bg-black/50 rounded-lg p-4 mt-2">
                            <img 
                                src={selectedVisitor.idProofImage} 
                                alt="ID Proof Full Size" 
                                className="max-w-full max-h-[70vh] object-contain rounded shadow-sm" 
                            />
                        </div>
                    ) : (
                        <div className="p-8 text-center text-neutral-500">
                            {t.idModal.noDoc}
                        </div>
                    )}
                </DialogContent>
            </DialogBody>
        </DialogSurface>
      </Dialog>

    </div>
  );
};

export default VisitorsContent;