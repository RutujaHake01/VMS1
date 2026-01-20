import React, { useState } from 'react';
import type { Language } from '../App';
import { useAuth } from '../contexts/AuthContext';
import TextInput from '../components/common/TextInput'; // Reusing your existing component

interface AdminLoginProps {
    lang: Language;
    onLoginSuccess: () => void;
}

const content = {
    en: {
        title: 'Irrigation Dept. VMS',
        email: 'User Email',
        password: 'Password',
        login: 'Login',
        error: 'Invalid credentials. Try admin@nic.in / hod@nic.in / clerk@nic.in',
        hint: 'Default Passwords: admin / hod / clerk'
    },
    hi: {
        title: 'सिंचाई विभाग VMS',
        email: 'उपयोगकर्ता ईमेल',
        password: 'पासवर्ड',
        login: 'लॉगिन',
        error: 'अमान्य विवरण। कृपया पुन प्रयास करें।',
        hint: 'डिफ़ॉल्ट पासवर्ड: admin / hod / clerk'
    },
    mr: {
        title: 'जलसंपदा विभाग VMS',
        email: 'वापरकर्ता ईमेल',
        password: 'पासवर्ड',
        login: 'लॉगिन',
        error: 'अवैध तपशील. कृपया पुन्हा प्रयत्न करा.',
        hint: 'डिफॉल्ट पासवर्ड: admin / hod / clerk'
    }
};

const AdminLogin: React.FC<AdminLoginProps> = ({ lang, onLoginSuccess }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('admin@nic.in');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const t = content[lang];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        setTimeout(() => { 
            const success = login(email, password);
            if (success) {
                onLoginSuccess();
            } else {
                setError(t.error);
            }
            setIsLoading(false);
        }, 800);
    };

    return (
        // UPDATED: Modern Centered Glass Layout
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
            <div className="glass-panel w-full max-w-md p-8 rounded-2xl animate-fadeIn">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                         <span className="material-symbols-outlined text-4xl">water_drop</span>
                    </div>
                    <h2 className="text-2xl font-heading font-bold text-primary dark:text-white">
                        {t.title}
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">{t.email}</label>
                        <input
                            type="email"
                            className="w-full px-4 py-2 rounded-lg bg-white/50 border border-neutral-300 dark:border-neutral-600 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">{t.password}</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 rounded-lg bg-white/50 border border-neutral-300 dark:border-neutral-600 focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <div className="p-3 rounded bg-red-50 text-red-600 text-sm border border-red-200">
                            {error}
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                    >
                        {isLoading ? (
                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                        ) : t.login}
                    </button>
                    
                    <p className="text-xs text-center text-neutral-500 dark:text-neutral-400 mt-4">
                        {t.hint}
                    </p>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;