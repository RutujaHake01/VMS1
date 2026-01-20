import React, { createContext, useState, useContext, ReactNode } from 'react';

// --- Types ---
export type UserRole = 'admin' | 'hod' | 'clerk';

export interface User {
    name: string;
    email: string;
    role: UserRole;
    department?: string;
}

interface AuthContextType {
    isAuthenticated: boolean;
    user: User | null;
    login: (email: string, password: string) => boolean;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Mock Users (Hardcoded for Demo) ---
const MOCK_USERS: Record<string, User & { password: string }> = {
    'admin@nic.in': { 
        name: 'System Admin', 
        email: 'admin@nic.in', 
        role: 'admin', 
        password: 'admin' 
    },
    'hod@nic.in': { 
        name: 'Chief Engineer (HOD)', 
        email: 'hod@nic.in', 
        role: 'hod', 
        department: 'Irrigation HQ',
        password: 'hod' 
    },
    'clerk@nic.in': { 
        name: 'Reception Desk', 
        email: 'clerk@nic.in', 
        role: 'clerk', 
        password: 'clerk' 
    }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    const login = (email: string, password: string): boolean => {
        const foundUser = MOCK_USERS[email];
        // Simple password check for demo
        if (foundUser && foundUser.password === password) {
            setIsAuthenticated(true);
            setUser({
                name: foundUser.name,
                email: foundUser.email,
                role: foundUser.role,
                department: foundUser.department
            });
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsAuthenticated(false);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};