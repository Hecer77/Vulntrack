import React from "react";
import {
    LayoutGrid,
    ShieldAlert,
    Database,
    ShieldCheck,
    Users,
    Cloud,
    FileText,
    Settings,
} from 'lucide-react';
import { useTranslation } from "../context/LanguageContext";

export const SlimSidebar = ({ active = 'dashboard', setActive }) => {
    const { t } = useTranslation();

    const navItems = [
        { id: 'dashboard', icon: LayoutGrid, labelKey: 'dashboard' },
        { id: 'threats', icon: ShieldAlert, labelKey: 'threats' },
        { id: 'projects', icon: Database, labelKey: 'projects' },
        { id: 'compliance', icon: ShieldCheck, labelKey: 'compliance' },
        { id: 'team', icon: Users, labelKey: 'team' },
        { id: 'cloud', icon: Cloud, labelKey: 'cloud' },
        { id: 'reports', icon: FileText, labelKey: 'reports' }
    ];

    return (
        <aside className="w-16 bg-soc-card/90 border-r border-soc-border flex flex-col justify-between items-center py-5 min-h-screen z-20 select-none">
            
            {/* 1. YUXARI HİSSƏ: Loqo və Əsas İkonlar */}
            <div className="flex flex-col items-center gap-6 w-full">

                {/* Kiber Loqo */}
                <div 
                    onClick={() => setActive && setActive('dashboard')}
                    title="VulnTrack SOC"
                    className="w-10 h-10 rounded-xl overflow-hidden border border-soc-cyan/40 flex items-center justify-center shadow-lg shadow-soc-cyan/15 cursor-pointer hover:border-soc-cyan transition-all"
                >
                    <img
                        src="/vulntrack-icon.jpg"
                        alt="VulnTrack Logo"
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Şaquli Menyu İkonları */}
                <nav className="flex flex-col items-center gap-3 w-full px-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = active === item.id;
                        const label = t(item.labelKey);

                        return (
                            <button
                                key={item.id}
                                onClick={() => setActive && setActive(item.id)}
                                title={label}
                                className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 group cursor-pointer ${
                                    isActive
                                        ? 'bg-gradient-to-b from-soc-cyan/25 to-soc-cyan/5 text-soc-cyan border border-soc-cyan/40 shadow-lg shadow-soc-cyan/20'
                                        : 'text-gray-400 hover:text-gray-200 hover:bg-soc-border/40'
                                }`}
                            >
                                <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />

                                {/* Aktiv olanda sol tərəfdə kiçik kiber neon xətt */}
                                {isActive && (
                                    <span className="absolute -left-2 w-1 h-5 bg-soc-cyan rounded-r-full shadow-sm shadow-soc-cyan"></span>
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* 2. AŞAĞI HİSSƏ: Tənzimləmələr */}
            <div className="flex flex-col items-center gap-2 w-full px-2">
                <button
                    onClick={() => setActive && setActive('settings')}
                    title={t('settings')}
                    className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 group cursor-pointer ${
                        active === 'settings'
                            ? 'bg-gradient-to-b from-soc-cyan/25 to-soc-cyan/5 text-soc-cyan border border-soc-cyan/40 shadow-lg shadow-soc-cyan/20'
                            : 'text-gray-400 hover:text-gray-200 hover:bg-soc-border/40'
                    }`}
                >
                    <Settings className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                    {active === 'settings' && (
                        <span className="absolute -left-2 w-1 h-5 bg-soc-cyan rounded-r-full shadow-sm shadow-soc-cyan"></span>
                    )}
                </button>
            </div>

        </aside>
    );
};
