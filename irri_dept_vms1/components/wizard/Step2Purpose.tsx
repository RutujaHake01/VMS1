import React from 'react';
import type { Language } from '../../App';
import type { FormData } from './RegistrationWizard';
import TextInput from '../common/TextInput';
import OfficerSuggest from '../OfficerSuggest';
import { Dropdown, Option, Label } from '@fluentui/react-components';

interface Step2PurposeProps {
    lang: Language;
    formData: FormData;
    updateFormData: (field: keyof FormData, value: any) => void;
}

const content = {
    en: {
        title: "Purpose of Visit",
        office: "Office / Ministry",
        officer: "Officer to Meet",
        purpose: "Purpose of Visit",
        purposeDetails: "Please specify your purpose",
        visitorCount: "Number of Visitors (max 10)",
    },
    hi: {
        title: "यात्रा का उद्देश्य",
        office: "कार्यालय / मंत्रालय",
        officer: "मिलने वाले अधिकारी",
        purpose: "यात्रा का उद्देश्य",
        purposeDetails: "कृपया अपना उद्देश्य स्पष्ट करें",
        visitorCount: "आगंतुकों की संख्या (अधिकतम 10)",
    },
    mr: {
        title: "भेटीचा उद्देश",
        office: "कार्यालय / मंत्रालय",
        officer: "भेटणारे अधिकारी",
        purpose: "भेटीचे कारण",
        purposeDetails: "कृपया तुमचा उद्देश स्पष्ट करा",
        visitorCount: "अभ्यागतांची संख्या (जास्तीत जास्त 10)",
    }
};

const offices = ["Prime Minister's Office", "Ministry of Home Affairs", "Ministry of Finance", "Ministry of Defence"];
const purposes = ["Official Meeting", "Personal Meeting", "Documentation", "Grievance Redressal", "Other"];

const Step2Purpose: React.FC<Step2PurposeProps> = ({ lang, formData, updateFormData }) => {
    const t = content[lang];

    return (
        <div>
            <h2 className="text-2xl font-heading font-bold text-primary dark:text-white mb-8">{t.title}</h2>
            <div className="space-y-8">
                <TextInput list="office-list" label={t.office} value={formData.office} onChange={(e) => updateFormData('office', e.target.value)} required />
                <datalist id="office-list">
                    {offices.map(o => <option key={o} value={o} />)}
                </datalist>

                <OfficerSuggest 
                    lang={lang}
                    label={t.officer}
                    purpose={formData.purposeDetails || formData.purpose}
                    value={formData.officer}
                    onSelect={(officer) => updateFormData('officer', officer)}
                />

                <div className="flex flex-col w-full">
                    <Label size="small" className="text-neutral-600 dark:text-neutral-300 mb-1">
                        {t.purpose}
                    </Label>
                    <Dropdown
                        aria-label={t.purpose}
                        value={formData.purpose || "Select a purpose"}
                        onOptionSelect={(_, data) => updateFormData('purpose', data.optionValue || '')}
                        className="w-full"
                        appearance="filled-lighter"
                    >
                        {purposes.map(p => <Option key={p} value={p}>{p}</Option>)}
                    </Dropdown>
                </div>

                {formData.purpose === 'Other' && (
                    <TextInput label={t.purposeDetails} value={formData.purposeDetails} onChange={(e) => updateFormData('purposeDetails', e.target.value)} required />
                )}

                <div className="visitor-count-input">
                    <TextInput 
                        label={t.visitorCount} 
                        type="number" 
                        value={formData.visitorCount} 
                        onChange={(e) => updateFormData('visitorCount', e.target.value)} 
                        min="1" 
                        max="10" 
                        required 
                        className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                </div>
            </div>
             <style>{`
                input[type=number]::-webkit-inner-spin-button, 
                input[type=number]::-webkit-outer-spin-button { 
                    -webkit-appearance: none; 
                    margin: 0; 
                }
                input[type=number] {
                    -moz-appearance: textfield;
                }
            `}</style>
        </div>
    );
};

export default Step2Purpose;