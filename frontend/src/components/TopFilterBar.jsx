import React, { useState, useEffect, useRef } from "react";
import {
    ChevronDown,
    Search,
    Share2,
    Bell,
    User,
    Globe,
    Check,
    LogOut,
    LogIn,
    Shield
} from 'lucide-react';
import { useTranslation } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { AuthModal } from "./AuthModal";
import { ShareModal } from "./ShareModal";
import { NotificationDropdown } from "./NotificationDropdown";

export const TopFilterBar = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const { lang, changeLanguage, t } = useTranslation();
    const { user, isAuthenticated, logout } = useAuth();
    
    // Modallar və Dropdown-lar
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    // Seçilmiş Filtrlər
    const [selectedTeam, setSelectedTeam] = useState('teamGlobal');
    const [selectedRegion, setSelectedRegion] = useState('regionBaku');
    const [selectedTime, setSelectedTime] = useState('time24h');
    const [selectedThreat, setSelectedThreat] = useState('threatMitre');

    // Hansı dropdown-un açıq olduğunu izləyir (null | 'team' | 'region' | 'time' | 'threat')
    const [openDropdown, setOpenDropdown] = useState(null);
    const filterBarRef = useRef(null);
    const notificationRef = useRef(null);

    // Kənara kliklədikdə açıq olan dropdown-u bağlamaq
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (filterBarRef.current && !filterBarRef.current.contains(event.target)) {
                setOpenDropdown(null);
                setIsProfileMenuOpen(false);
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filterConfigs = [
        {
            id: 'team',
            label: t('filterTeam'),
            selectedKey: selectedTeam,
            setSelected: setSelectedTeam,
            options: [
                { id: 'teamGlobal', labelKey: 'teamGlobal' },
                { id: 'teamRed', labelKey: 'teamRed' },
                { id: 'teamBlue', labelKey: 'teamBlue' },
                { id: 'teamDevSecOps', labelKey: 'teamDevSecOps' },
            ]
        },
        {
            id: 'region',
            label: t('filterRegion'),
            selectedKey: selectedRegion,
            setSelected: setSelectedRegion,
            options: [
                { id: 'regionBaku', labelKey: 'regionBaku' },
                { id: 'regionEurope', labelKey: 'regionEurope' },
                { id: 'regionUS', labelKey: 'regionUS' },
                { id: 'regionGlobal', labelKey: 'regionGlobal' },
            ]
        },
        {
            id: 'time',
            label: t('filterTime'),
            selectedKey: selectedTime,
            setSelected: setSelectedTime,
            options: [
                { id: 'time24h', labelKey: 'time24h' },
                { id: 'time7d', labelKey: 'time7d' },
                { id: 'time30d', labelKey: 'time30d' },
                { id: 'timeAll', labelKey: 'timeAll' },
            ]
        },
        {
            id: 'threat',
            label: t('filterThreat'),
            selectedKey: selectedThreat,
            setSelected: setSelectedThreat,
            options: [
                { id: 'threatMitre', labelKey: 'threatMitre' },
                { id: 'threatOwasp', labelKey: 'threatOwasp' },
                { id: 'threatNist', labelKey: 'threatNist' },
                { id: 'threatCis', labelKey: 'threatCis' },
            ]
        }
    ];

    return (
        <>
            <header ref={filterBarRef} className="h-16 px-6 flex items-center justify-between border-b border-soc-border/60 bg-soc-bg/80 backdrop-blur-md relative z-30 font-sans">
                
                {/* 1. SOL HİSSƏ: İnteraktiv Dropdown Filtrlər */}
                <div className="flex items-center gap-3">
                    {filterConfigs.map((f) => {
                        const isOpen = openDropdown === f.id;

                        return (
                            <div key={f.id} className="relative">
                                <button
                                    onClick={() => setOpenDropdown(isOpen ? null : f.id)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all duration-200 cursor-pointer ${
                                        isOpen 
                                            ? 'bg-soc-card border-soc-cyan text-white shadow-md shadow-soc-cyan/10' 
                                            : 'bg-soc-card/70 border-soc-border hover:border-soc-borderHover hover:bg-soc-card text-gray-300'
                                    }`}
                                >
                                    <span className="text-gray-500 font-medium">{f.label}:</span>
                                    <span className="text-gray-200 font-semibold">{t(f.selectedKey)}</span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180 text-soc-cyan' : ''}`} />
                                </button>

                                {/* Açılan Dropdown Menyusu */}
                                {isOpen && (
                                    <div className="absolute left-0 mt-2 w-56 bg-soc-card border border-soc-border/90 rounded-2xl p-1.5 shadow-2xl z-50 backdrop-blur-xl animate-fade-in font-sans">
                                        <div className="px-3 py-1.5 text-[10px] uppercase font-mono text-gray-500 border-b border-soc-border/60 mb-1">
                                            {f.label} Seçimi
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            {f.options.map((opt) => {
                                                const isSelected = f.selectedKey === opt.id;
                                                return (
                                                    <button
                                                        key={opt.id}
                                                        onClick={() => {
                                                            f.setSelected(opt.id);
                                                            setOpenDropdown(null);
                                                        }}
                                                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-all cursor-pointer ${
                                                            isSelected
                                                                ? 'bg-soc-cyan/15 text-soc-cyan font-bold border border-soc-cyan/30'
                                                                : 'text-gray-300 hover:text-white hover:bg-soc-cardDark'
                                                        }`}
                                                    >
                                                        <span>{t(opt.labelKey)}</span>
                                                        {isSelected && <Check className="w-3.5 h-3.5 text-soc-cyan" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* 2. SAĞ HİSSƏ: Axtarış, Dil Keçidi, İkonlar və Profil */}
                <div className="flex items-center gap-3">
                    
                    {/* Axtarış Sətri */}
                    <div className="relative">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t('searchPlaceholder')}
                            className="w-52 bg-soc-card/60 border border-soc-border rounded-xl pl-3 pr-9 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 focus:ring-1 focus:ring-soc-cyan/30 transition-all"
                        />
                        <Search className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:text-soc-cyan transition-colors" />
                    </div>

                    {/* Dil Keçidi (AZ | EN) */}
                    <div className="flex items-center bg-soc-cardDark border border-soc-border rounded-xl p-1 text-[11px] font-mono shadow-sm">
                        <Globe className="w-3.5 h-3.5 text-soc-cyan ml-1 mr-1" />
                        <button
                            onClick={() => changeLanguage('az')}
                            className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                                lang === 'az'
                                    ? 'bg-soc-cyan text-soc-bg font-bold shadow-md shadow-soc-cyan/20'
                                    : 'text-gray-400 hover:text-gray-200'
                            }`}
                        >
                            AZ
                        </button>
                        <button
                            onClick={() => changeLanguage('en')}
                            className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                                lang === 'en'
                                    ? 'bg-soc-cyan text-soc-bg font-bold shadow-md shadow-soc-cyan/20'
                                    : 'text-gray-400 hover:text-gray-200'
                            }`}
                        >
                            EN
                        </button>
                    </div>

                    {/* Paylaşım (Share) İkonu və Modalı */}
                    <button
                        onClick={() => setIsShareModalOpen(true)}
                        title={t("shareTitle")}
                        className="w-8 h-8 rounded-lg bg-soc-card border border-soc-border flex items-center justify-center text-gray-400 hover:text-soc-cyan hover:border-soc-cyan/40 transition-all cursor-pointer active:scale-95"
                    >
                        <Share2 className="w-4 h-4" />
                    </button>

                    {/* Bildiriş Zəngi & Canlı Panel */}
                    <div ref={notificationRef} className="relative">
                        <button
                            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                            title={t('notifications')}
                            className={`relative w-8 h-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                                isNotificationOpen
                                    ? "bg-soc-card border-soc-cyan text-soc-cyan shadow-md shadow-soc-cyan/15"
                                    : "bg-soc-card border-soc-border text-gray-400 hover:text-soc-cyan hover:border-soc-cyan/40"
                            }`}
                        >
                            <Bell className="w-4 h-4" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-soc-cyan shadow-sm shadow-soc-cyan animate-pulse"></span>
                        </button>

                        {/* Açılan Bildiriş Paneli */}
                        <NotificationDropdown
                            isOpen={isNotificationOpen}
                            onClose={() => setIsNotificationOpen(false)}
                        />
                    </div>

                    {/* İstifadəçi Avatarı / Profil Dropdown */}
                    <div className="relative pl-2 border-l border-soc-border/60">
                        {isAuthenticated && user ? (
                            <div>
                                <button
                                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                    className="flex items-center gap-2 px-2 py-1 rounded-xl bg-soc-card/80 border border-soc-border hover:border-soc-cyan/50 transition-all cursor-pointer"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-soc-cyan/30 to-soc-emerald/20 border border-soc-cyan/40 flex items-center justify-center overflow-hidden shadow-sm">
                                        <User className="w-3.5 h-3.5 text-soc-cyan" />
                                    </div>
                                    <div className="hidden md:flex flex-col text-left">
                                        <span className="text-[11px] font-semibold text-gray-200 max-w-[120px] truncate leading-tight">
                                            {user.email}
                                        </span>
                                        <span className="text-[9px] font-mono text-soc-cyan uppercase tracking-wider">
                                            {user.role || 'ANALYST'}
                                        </span>
                                    </div>
                                    <ChevronDown className="w-3 h-3 text-gray-500" />
                                </button>

                                {/* Profil Menyusu */}
                                {isProfileMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-soc-card border border-soc-border rounded-2xl p-2 shadow-2xl z-50 backdrop-blur-xl animate-fade-in font-sans">
                                        <div className="px-3 py-2 border-b border-soc-border/60 mb-1">
                                            <p className="text-[10px] text-gray-500 uppercase font-mono">{t("loggedInAs")}</p>
                                            <p className="text-xs font-bold text-white truncate">{user.email}</p>
                                            <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-mono bg-soc-cyan/15 text-soc-cyan border border-soc-cyan/30 uppercase">
                                                {user.role || 'ANALYST'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => {
                                                logout();
                                                setIsProfileMenuOpen(false);
                                            }}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-soc-rose hover:bg-soc-rose/10 transition-colors cursor-pointer"
                                        >
                                            <LogOut className="w-3.5 h-3.5" />
                                            <span>{t("logout")}</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsAuthModalOpen(true)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-soc-cyan/20 to-soc-emerald/10 border border-soc-cyan/50 hover:border-soc-cyan text-soc-cyan text-xs font-semibold shadow-sm hover:shadow-soc-cyan/20 transition-all cursor-pointer"
                            >
                                <LogIn className="w-3.5 h-3.5" />
                                <span>{t("signInBtn")}</span>
                            </button>
                        )}
                    </div>

                </div>

            </header>

            {/* Paylaşım Modalı */}
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
            />

            {/* Giriş / Qeydiyyat Modalı */}
            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
            />
        </>
    );
};
