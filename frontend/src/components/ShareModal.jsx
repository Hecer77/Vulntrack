import React, { useState } from "react";
import { Share2, Copy, Check, Mail, Send, MessageSquare, Globe, X, ExternalLink } from "lucide-react";
import { useTranslation } from "../context/LanguageContext";

export const ShareModal = ({ isOpen, onClose }) => {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);

    if (!isOpen) return null;

    const currentUrl = window.location.href;
    const subject = encodeURIComponent("VulnTrack SOC Security Intelligence Dashboard");
    const body = encodeURIComponent(`VulnTrack SOC platformasındakı cari monitorinq hesabatını nəzərdən keçirin:\n\n${currentUrl}`);

    const handleCopy = () => {
        navigator.clipboard.writeText(currentUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    // 1. Standart Əməliyyat Sistemi Poçt Proqramı (Outlook, Apple Mail, Thunderbird və s.)
    const handleNativeMailShare = () => {
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    };

    // 2. Birbaşa Brauzerdə Gmail ilə açmaq (Brauzerdə poçt istifadə edənlər üçün 100% zəmanətli)
    const handleGmailShare = () => {
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
        window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    };

    // 3. Slack ilə paylaşım
    const handleSlackShare = () => {
        window.open(`https://slack.com/`, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
            <div className="relative w-full max-w-md bg-soc-card border border-soc-cyan/40 rounded-3xl p-6 shadow-2xl shadow-soc-cyan/10">
                {/* Bağla düyməsi */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Başlıq */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-soc-cyan/10 border border-soc-cyan/40 flex items-center justify-center text-soc-cyan">
                        <Share2 className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-white tracking-wide">
                            {t("shareTitle")}
                        </h3>
                        <p className="text-xs text-gray-400">
                            {t("shareSubtitle")}
                        </p>
                    </div>
                </div>

                {/* Keçid Kopyalama Sahəsi */}
                <div className="mb-5">
                    <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1.5">
                        {t("copyLink")}
                    </label>
                    <div className="flex items-center gap-2 bg-soc-cardDark border border-soc-border rounded-xl p-1.5">
                        <input
                            type="text"
                            readOnly
                            value={currentUrl}
                            className="bg-transparent flex-1 text-xs text-gray-300 px-2 font-mono truncate focus:outline-none"
                        />
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-soc-cyan text-soc-bg font-bold text-xs shadow-md shadow-soc-cyan/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer shrink-0"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{t("copied")}</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>{t("copyLink")}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Sürətli Paylaşım İnteqrasiyaları */}
                <div>
                    <span className="block text-[11px] font-mono text-gray-400 uppercase mb-2">
                        {t("shareOptions")}
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                        {/* 1. Gmail Web */}
                        <button
                            onClick={handleGmailShare}
                            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl bg-soc-cardDark border border-soc-border hover:border-soc-rose/60 hover:bg-soc-card text-xs text-gray-300 hover:text-white transition-all cursor-pointer group"
                        >
                            <Mail className="w-4 h-4 text-soc-rose group-hover:scale-110 transition-transform" />
                            <span className="text-[11px] font-medium">{t("shareGmail")}</span>
                        </button>

                        {/* 2. Sistem Maili (Outlook/Default) */}
                        <button
                            onClick={handleNativeMailShare}
                            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl bg-soc-cardDark border border-soc-border hover:border-soc-cyan/60 hover:bg-soc-card text-xs text-gray-300 hover:text-white transition-all cursor-pointer group"
                        >
                            <Send className="w-4 h-4 text-soc-cyan group-hover:scale-110 transition-transform" />
                            <span className="text-[11px] font-medium">{t("shareEmail")}</span>
                        </button>

                        {/* 3. Slack */}
                        <button
                            onClick={handleSlackShare}
                            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl bg-soc-cardDark border border-soc-border hover:border-soc-emerald/60 hover:bg-soc-card text-xs text-gray-300 hover:text-white transition-all cursor-pointer group"
                        >
                            <MessageSquare className="w-4 h-4 text-soc-emerald group-hover:scale-110 transition-transform" />
                            <span className="text-[11px] font-medium">{t("shareSlack")}</span>
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
export default ShareModal;
