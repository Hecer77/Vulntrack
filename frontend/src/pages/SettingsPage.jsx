import React, { useState } from "react";
import {
    Settings as SettingsIcon,
    Shield,
    Server,
    Bell,
    Key,
    Database,
    Cpu,
    Check,
    AlertTriangle,
    Save,
    RotateCcw,
    Lock,
    Globe
} from "lucide-react";
import { useTranslation } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export const SettingsPage = () => {
    const { t, lang, changeLanguage } = useTranslation();
    const { user, logout } = useAuth();

    const [activeTab, setActiveTab] = useState("general");
    const [platformName, setPlatformName] = useState("VulnTrack SOC Defense");
    const [environment, setEnvironment] = useState("prod");
    const [refreshRate, setRefreshRate] = useState("30s");
    const [twoFactor, setTwoFactor] = useState(true);
    const [aiModel, setAiModel] = useState("gemini-1.5-pro-cyber");
    const [apiUrl, setApiUrl] = useState("http://localhost:8081/api");
    const [savedSuccess, setSavedSuccess] = useState(false);

    const handleSave = (e) => {
        e.preventDefault();
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
    };

    const handleClearCache = () => {
        if (window.confirm("Bütün keş məlumatları təmizlənsin?")) {
            localStorage.removeItem("vulntrack_token");
            localStorage.removeItem("vulntrack_user");
            setSavedSuccess(true);
            setTimeout(() => setSavedSuccess(false), 2500);
        }
    };

    const tabs = [
        { id: "general", label: t("generalTab"), icon: Server },
        { id: "security", label: t("securityTab"), icon: Shield },
        { id: "api", label: t("apiTab"), icon: Cpu },
        { id: "notifications", label: t("notificationsTab"), icon: Bell },
    ];

    return (
        <div className="flex-1 p-6 md:p-8 overflow-y-auto font-sans text-gray-200">
            {/* Başlıq */}
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-soc-border/60 pb-5">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-soc-cyan/15 border border-soc-cyan/40 flex items-center justify-center text-soc-cyan shadow-sm">
                            <SettingsIcon className="w-5 h-5 animate-spin-slow" />
                        </div>
                        <h1 className="text-xl md:text-2xl font-bold text-white tracking-wide">
                            {t("settingsTitle")}
                        </h1>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        {t("settingsSubtitle")}
                    </p>
                </div>

                {savedSuccess && (
                    <div className="px-4 py-2 bg-soc-emerald/15 border border-soc-emerald/40 rounded-xl flex items-center gap-2 text-xs text-soc-emerald animate-fade-in shadow-md">
                        <Check className="w-4 h-4" />
                        <span>{t("settingsSaved")}</span>
                    </div>
                )}
            </div>

            {/* Əsas Qutu */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                
                {/* Sol Tab Seçimi */}
                <div className="lg:col-span-1 flex flex-col gap-1.5 bg-soc-card/60 border border-soc-border rounded-2xl p-2.5 h-fit backdrop-blur-md">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isCurrent = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                                    isCurrent
                                        ? "bg-soc-cyan/15 text-soc-cyan font-bold border border-soc-cyan/40 shadow-sm shadow-soc-cyan/10"
                                        : "text-gray-400 hover:text-gray-200 hover:bg-soc-card"
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isCurrent ? "text-soc-cyan" : "text-gray-500"}`} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Sağ Tənzimləmə Formu */}
                <div className="lg:col-span-3 bg-soc-card/70 border border-soc-border rounded-3xl p-6 shadow-xl backdrop-blur-md">
                    <form onSubmit={handleSave} className="space-y-6">
                        
                        {/* TAB 1: ÜMUMİ & SOC */}
                        {activeTab === "general" && (
                            <div className="space-y-5 animate-fade-in">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        {t("platformName")}
                                    </label>
                                    <input
                                        type="text"
                                        value={platformName}
                                        onChange={(e) => setPlatformName(e.target.value)}
                                        className="w-full max-w-md bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-soc-cyan transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        {t("socEnvironment")}
                                    </label>
                                    <select
                                        value={environment}
                                        onChange={(e) => setEnvironment(e.target.value)}
                                        className="w-full max-w-md bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan transition-all"
                                    >
                                        <option value="prod">{t("prodEnv")}</option>
                                        <option value="staging">{t("stagingEnv")}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        {t("autoRefreshRate")}
                                    </label>
                                    <select
                                        value={refreshRate}
                                        onChange={(e) => setRefreshRate(e.target.value)}
                                        className="w-full max-w-md bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan transition-all"
                                    >
                                        <option value="30s">{t("seconds30")}</option>
                                        <option value="1m">{t("minute1")}</option>
                                        <option value="5m">{t("minutes5")}</option>
                                        <option value="off">{t("disabled")}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        İnterfeys Dili (System Language)
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => changeLanguage("az")}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                lang === "az"
                                                    ? "bg-soc-cyan text-soc-bg border-soc-cyan shadow-md shadow-soc-cyan/20"
                                                    : "bg-soc-card border-soc-border text-gray-400 hover:text-white"
                                            }`}
                                        >
                                            Azərbaycan (AZ)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => changeLanguage("en")}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                lang === "en"
                                                    ? "bg-soc-cyan text-soc-bg border-soc-cyan shadow-md shadow-soc-cyan/20"
                                                    : "bg-soc-card border-soc-border text-gray-400 hover:text-white"
                                            }`}
                                        >
                                            English (EN)
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: TƏHLÜKƏSİZLİK & AUTH */}
                        {activeTab === "security" && (
                            <div className="space-y-5 animate-fade-in">
                                <div className="p-4 bg-soc-cardDark border border-soc-border rounded-2xl flex items-center justify-between max-w-lg">
                                    <div>
                                        <h4 className="text-xs font-bold text-white flex items-center gap-2">
                                            <Lock className="w-3.5 h-3.5 text-soc-cyan" />
                                            {t("twoFactorAuth")}
                                        </h4>
                                        <p className="text-[11px] text-gray-400 mt-0.5">
                                            {t("twoFactorDesc")}
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={twoFactor}
                                        onChange={(e) => setTwoFactor(e.target.checked)}
                                        className="w-4 h-4 accent-soc-cyan cursor-pointer"
                                    />
                                </div>

                                <div className="max-w-lg">
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        {t("sessionTimeout")}
                                    </label>
                                    <div className="p-3 bg-soc-bg border border-soc-border rounded-xl text-xs text-gray-400 flex items-center justify-between font-mono">
                                        <span>JWT Token Expiration</span>
                                        <span className="text-soc-cyan font-semibold">{t("jwtExpiryDesc")}</span>
                                    </div>
                                </div>

                                {user && (
                                    <div className="max-w-lg p-3 bg-soc-cyan/10 border border-soc-cyan/30 rounded-xl text-xs text-gray-300">
                                        <span className="text-gray-400 block text-[10px] uppercase font-mono">Cari Giriş Hesabı:</span>
                                        <span className="font-bold text-white">{user.email}</span>
                                        <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-mono bg-soc-cyan/20 text-soc-cyan">
                                            {user.role}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 3: API & İNTEQRASİYALAR */}
                        {activeTab === "api" && (
                            <div className="space-y-5 animate-fade-in">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        {t("apiEndpoint")}
                                    </label>
                                    <input
                                        type="text"
                                        value={apiUrl}
                                        onChange={(e) => setApiUrl(e.target.value)}
                                        className="w-full max-w-md bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2 text-xs font-mono text-soc-cyan focus:outline-none focus:border-soc-cyan transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                                        {t("aiModel")}
                                    </label>
                                    <select
                                        value={aiModel}
                                        onChange={(e) => setAiModel(e.target.value)}
                                        className="w-full max-w-md bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan transition-all"
                                    >
                                        <option value="gemini-1.5-pro-cyber">Gemini 1.5 Pro Cyber (Tövsiyə olunur)</option>
                                        <option value="gemini-1.5-flash-soc">Gemini 1.5 Flash SOC (Ultra Sürətli)</option>
                                        <option value="claude-3-sonnet-cyber">Claude 3.5 Sonnet SOC Engine</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* TAB 4: BİLDİRİŞLƏR & ƏLAQƏ */}
                        {activeTab === "notifications" && (
                            <div className="space-y-4 animate-fade-in max-w-lg">
                                <label className="flex items-center justify-between p-3 bg-soc-cardDark border border-soc-border rounded-xl text-xs cursor-pointer">
                                    <span>Kritik Zəiflik Aşkarlananda Email Xəbərdarlığı</span>
                                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-soc-cyan" />
                                </label>
                                <label className="flex items-center justify-between p-3 bg-soc-cardDark border border-soc-border rounded-xl text-xs cursor-pointer">
                                    <span>Uyğunluq (Compliance) İndeksi Düşəndə Bildiriş</span>
                                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-soc-cyan" />
                                </label>
                                <label className="flex items-center justify-between p-3 bg-soc-cardDark border border-soc-border rounded-xl text-xs cursor-pointer">
                                    <span>Yeni Komanda Üzvü Dəvət Olunduqda Loqla</span>
                                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-soc-cyan" />
                                </label>
                            </div>
                        )}

                        {/* Saxla Düyməsi */}
                        <div className="pt-4 border-t border-soc-border/60 flex items-center justify-between">
                            <button
                                type="submit"
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-soc-cyan to-soc-emerald text-soc-bg font-bold text-xs tracking-wide shadow-lg shadow-soc-cyan/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                            >
                                <Save className="w-4 h-4" />
                                <span>{t("saveSettings")}</span>
                            </button>
                        </div>
                    </form>

                    {/* Təhlükəli Zona */}
                    <div className="mt-8 pt-6 border-t border-soc-rose/20">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-soc-rose/10 border border-soc-rose/30 rounded-2xl">
                            <div>
                                <h4 className="text-xs font-bold text-soc-rose flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4" />
                                    {t("dangerZone")}
                                </h4>
                                <p className="text-[11px] text-gray-400 mt-0.5">
                                    {t("clearCache")}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleClearCache}
                                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-soc-rose/20 border border-soc-rose/50 hover:bg-soc-rose hover:text-white text-soc-rose text-xs font-semibold transition-all cursor-pointer shrink-0"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>{t("clearCacheBtn")}</span>
                            </button>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};
export default SettingsPage;
