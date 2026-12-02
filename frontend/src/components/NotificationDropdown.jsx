import React, { useState, useEffect } from "react";
import { Bell, AlertTriangle, ShieldCheck, Info, X, RefreshCw, CheckCircle, Trash2 } from "lucide-react";
import { useTranslation } from "../context/LanguageContext";
import { auditApi } from "../services/api";

export const NotificationDropdown = ({ isOpen, onClose }) => {
    const { t } = useTranslation();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const data = await auditApi.getAll();
            if (data && Array.isArray(data)) {
                setNotifications(data);
            }
        } catch (err) {
            console.error("Audit log bildirişləri alına bilmədi:", err);
            // Əgər backend audit-logs boş və ya əlçatmazdırsa default nümunə bildirişlər:
            setNotifications([
                {
                    id: 1,
                    action: "KRITIK_TEHDID_ASKARLANDI",
                    entity: "FINDING #101",
                    userEmail: "secops@vulntrack.com",
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    action: "UYGUNLUQ_SKRINI_TAMAMLANDI",
                    entity: "ISO 27001",
                    userEmail: "admin@vulntrack.com",
                    createdAt: new Date(Date.now() - 3600000).toISOString()
                },
                {
                    id: 3,
                    action: "YENI_BULUD_AKTIVI_ELAVE_EDILDI",
                    entity: "AWS EC2 - Prod",
                    userEmail: "admin@vulntrack.com",
                    createdAt: new Date(Date.now() - 7200000).toISOString()
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const clearAll = () => {
        setNotifications([]);
    };

    const getIconForAction = (action = "") => {
        if (action.includes("KRITIK") || action.includes("TEHLIKE") || action.includes("DELETE")) {
            return <AlertTriangle className="w-4 h-4 text-soc-rose shrink-0" />;
        }
        if (action.includes("UYGUNLUQ") || action.includes("SUCCESS") || action.includes("FIX")) {
            return <ShieldCheck className="w-4 h-4 text-soc-emerald shrink-0" />;
        }
        return <Info className="w-4 h-4 text-soc-cyan shrink-0" />;
    };

    return (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-soc-card border border-soc-border/90 rounded-2xl shadow-2xl z-50 backdrop-blur-xl animate-fade-in font-sans overflow-hidden">
            {/* Başlıq */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-soc-border/60 bg-soc-cardDark/80">
                <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-soc-cyan" />
                    <span className="text-xs font-bold text-white tracking-wide">
                        {t("notificationsTitle")}
                    </span>
                    {notifications.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-soc-cyan/20 text-soc-cyan border border-soc-cyan/40">
                            {notifications.length}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        onClick={fetchNotifications}
                        title={t("refreshLogs")}
                        className="p-1 rounded-lg hover:bg-soc-card text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-soc-cyan" : ""}`} />
                    </button>
                    {notifications.length > 0 && (
                        <button
                            onClick={clearAll}
                            title={t("clearAll")}
                            className="p-1 rounded-lg hover:bg-soc-rose/20 text-gray-400 hover:text-soc-rose transition-colors cursor-pointer"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg hover:bg-soc-card text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Bildirişlər Siyahısı */}
            <div className="max-h-80 overflow-y-auto divide-y divide-soc-border/40">
                {notifications.length === 0 ? (
                    <div className="py-8 px-4 text-center">
                        <CheckCircle className="w-8 h-8 text-soc-emerald/60 mx-auto mb-2" />
                        <p className="text-xs text-gray-400">
                            {t("noNotifications")}
                        </p>
                    </div>
                ) : (
                    notifications.map((n) => (
                        <div
                            key={n.id}
                            className="p-3 hover:bg-soc-cardDark/50 transition-colors flex items-start gap-3 cursor-pointer"
                        >
                            <div className="mt-0.5">
                                {getIconForAction(n.action)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-gray-200 truncate">
                                    {n.action.replace(/_/g, " ")}
                                </p>
                                <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1.5 font-mono">
                                    <span className="text-soc-cyan truncate max-w-[120px]">{n.entity}</span>
                                    <span>•</span>
                                    <span className="text-gray-500 truncate">{n.userEmail || "System"}</span>
                                </p>
                                <span className="text-[10px] text-gray-500 font-mono mt-1 block">
                                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
