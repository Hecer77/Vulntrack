import React, { useState } from "react";
import { Shield, Lock, Mail, AlertCircle, CheckCircle2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../context/LanguageContext";

export const AuthModal = ({ isOpen, onClose }) => {
    const { login, register } = useAuth();
    const { t } = useTranslation();

    const [isLoginMode, setIsLoginMode] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setLoading(true);

        try {
            if (isLoginMode) {
                await login(email, password);
                onClose();
            } else {
                const res = await register(email, password);
                setSuccessMessage(res || "Qeydiyyat uğurla tamamlandı! İndi daxil ola bilərsiniz.");
                setIsLoginMode(true);
            }
        } catch (err) {
            setError(err.message || "Xəta baş verdi");
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsLoginMode(!isLoginMode);
        setError(null);
        setSuccessMessage(null);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
            <div className="relative w-full max-w-md bg-soc-card border border-soc-cyan/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-soc-cyan/10">
                {/* Bağla düyməsi */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Loqo & Başlıq */}
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-44 h-20 rounded-2xl overflow-hidden border border-soc-cyan/40 shadow-lg shadow-soc-cyan/20 mb-3 bg-[#040b18]">
                        <img
                            src="/vulntrack-logo.jpg"
                            alt="VulnTrack"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <h2 className="text-xl font-bold text-white tracking-wide">
                        {isLoginMode ? t("loginTitle") : t("registerTitle")}
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                        {isLoginMode ? t("loginSubtitle") : t("registerSubtitle")}
                    </p>
                </div>

                {/* Xəta Mesajı */}
                {error && (
                    <div className="mb-4 p-3 bg-soc-rose/15 border border-soc-rose/40 rounded-xl flex items-center gap-2.5 text-xs text-soc-rose">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Uğur Mesajı */}
                {successMessage && (
                    <div className="mb-4 p-3 bg-soc-emerald/15 border border-soc-emerald/40 rounded-xl flex items-center gap-2.5 text-xs text-soc-emerald">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{successMessage}</span>
                    </div>
                )}

                {/* Forma */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-300 mb-1.5">
                            {t("emailLabel")}
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="analyst@vulntrack.com"
                                className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-soc-cyan focus:ring-1 focus:ring-soc-cyan transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-300 mb-1.5">
                            {t("passwordLabel")}
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-soc-cyan focus:ring-1 focus:ring-soc-cyan transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-soc-cyan to-soc-emerald hover:opacity-90 active:scale-[0.99] text-soc-bg font-bold text-xs tracking-wide shadow-lg shadow-soc-cyan/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="w-4 h-4 border-2 border-soc-bg border-t-transparent rounded-full animate-spin" />
                        ) : isLoginMode ? (
                            t("loginBtn")
                        ) : (
                            t("registerBtn")
                        )}
                    </button>
                </form>

                {/* Rejim Dəyişdirici */}
                <div className="mt-5 text-center text-xs text-gray-400">
                    <span>
                        {isLoginMode ? t("noAccountPrompt") : t("hasAccountPrompt")}{" "}
                    </span>
                    <button
                        type="button"
                        onClick={switchMode}
                        className="text-soc-cyan hover:underline font-semibold ml-1 cursor-pointer"
                    >
                        {isLoginMode ? t("signUpNow") : t("signInNow")}
                    </button>
                </div>
            </div>
        </div>
    );
};
