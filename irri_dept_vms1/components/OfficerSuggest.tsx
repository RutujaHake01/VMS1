import React, { useState, useEffect, useMemo } from 'react';
import { Combobox, Option, Label, Spinner } from '@fluentui/react-components';
import type { Language } from '../App';

interface OfficerSuggestProps {
    label: string;
    purpose: string;
    value: string;
    onSelect: (officer: string) => void;
    lang?: Language; // Optional prop to prevent breaking old usage
}

const content = {
    en: {
        placeholder: "Select or type officer's name",
        loading: "Loading suggestions...",
        noMatch: "No close match found."
    },
    hi: {
        placeholder: "अधिकारी का नाम चुनें या टाइप करें",
        loading: "सुझाव लोड हो रहे हैं...",
        noMatch: "कोई करीबी मिलान नहीं मिला।"
    },
    mr: {
        placeholder: "अधिकार्याचे नाव निवडा किंवा टाईप करा",
        loading: "सुचवणी लोड होत आहेत...",
        noMatch: "कोणताही जवळचा सामना आढळला नाही."
    }
}

const allOfficers = ["Shri Narendra Modi", "Shri Amit Shah", "Smt. Nirmala Sitharaman", "Shri Rajnath Singh", "Dr. S. Jaishankar"];

const fetchOfficerSuggestions = async (purpose: string): Promise<{officer: string, confidence: number}[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            if (!purpose) {
                resolve([]);
                return;
            }
            const suggestions = allOfficers
                .map(officer => ({ officer, confidence: Math.random() }))
                .sort((a, b) => b.confidence - a.confidence)
                .slice(0, 3);
            resolve(suggestions);
        }, 800);
    });
};

const OfficerSuggest: React.FC<OfficerSuggestProps> = ({ label, purpose, value, onSelect, lang = 'en' }) => {
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<{officer: string, confidence: number}[]>([]);
    const t = content[lang];
    
    const debouncedFetch = useMemo(() => {
        let timer: ReturnType<typeof setTimeout>;
        return (p: string) => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                setLoading(true);
                fetchOfficerSuggestions(p).then(results => {
                    setSuggestions(results);
                    setLoading(false);
                });
            }, 400);
        };
    }, []);
    
    useEffect(() => {
        if (purpose) {
            debouncedFetch(purpose);
        }
    }, [purpose, debouncedFetch]);

    return (
        <div className="flex flex-col w-full">
            <Label size="small" className="text-neutral-600 dark:text-neutral-300 mb-1">{label}</Label>
            <Combobox
                value={value}
                onOptionSelect={(_, data) => onSelect(data.optionText || '')}
                placeholder={t.placeholder}
                appearance='filled-lighter'
                className='rounded-t-lg'
            >
                {loading && <Option key="loading" disabled><Spinner size="tiny" /> {t.loading}</Option>}

                {!loading && suggestions.length > 0 && suggestions.map(s => (
                     <Option key={s.officer} text={s.officer}>
                        <div className="flex justify-between items-center">
                            <span>{s.officer}</span>
                        </div>
                    </Option>
                ))}

                {!loading && suggestions.length === 0 && purpose && (
                    <Option key="no-match" disabled>{t.noMatch}</Option>
                )}
                
                {!loading && allOfficers.map(o => <Option key={o}>{o}</Option>)}
            </Combobox>
        </div>
    );
};

export default OfficerSuggest;