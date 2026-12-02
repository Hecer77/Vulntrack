import React, { useState, useEffect } from "react";
import { projectApi, findingApi } from "../services/api";
import {
    ExternalLink,
    TrendingUp,
    Bug,
    Flame,
} from 'lucide-react';
import { useTranslation } from "../context/LanguageContext";

export const RightAnalyticsPanel = ({ onNavigate }) => {
    const { t } = useTranslation();
    // İlkin / ehtiyat statistikalar (Backend işləmədiyi hal üçün)
    const [stats, setStats] = useState({
        avgCvss: "7.8",
        riskLevel: "High Risk",
        riskColor: "border-soc-rose text-soc-rose shadow-soc-rose/20",
        total: 60,
        critical: 5,
        high: 14,
        medium: 23,
        fixed: 18,
    });

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                // 1. Bütün layihələri gətir
                const projects = await projectApi.getAll();
                if (projects && Array.isArray(projects) && projects.length > 0) {

                    // 2. Hər layihənin zəifliklərini paralel çək
                    const promises = projects.map(p =>
                        findingApi.getByProject(p.id).catch(() => [])
                    );
                    const results = await Promise.all(promises);
                    const allFindings = results.flat();

                    if (allFindings.length > 0) {
                        // Dərəcələr üzrə sayğaclar
                        const critical = allFindings.filter(f => f.severity === 'CRITICAL').length;
                        const high = allFindings.filter(f => f.severity === 'HIGH').length;
                        const medium = allFindings.filter(f => f.severity === 'MEDIUM').length;
                        const fixed = allFindings.filter(f => f.status === 'FIXED' || f.status === 'CLOSED').length;

                        // Real Orta CVSS Balının hesablanması
                        const scored = allFindings.filter(f => f.cvssScore !== null && f.cvssScore !== undefined);
                        const avg = scored.length > 0
                            ? (scored.reduce((acc, f) => acc + Number(f.cvssScore), 0) / scored.length).toFixed(1)
                            : "0.0";

                        const numAvg = parseFloat(avg);
                        let level = "Low Risk";
                        let color = "border-soc-emerald text-soc-emerald shadow-soc-emerald/20";

                        if (numAvg >= 9.0) {
                            level = "Critical Risk";
                            color = "border-soc-rose text-soc-rose shadow-soc-rose/20";
                        } else if (numAvg >= 7.0) {
                            level = "High Risk";
                            color = "border-soc-rose text-soc-rose shadow-soc-rose/20";
                        } else if (numAvg >= 4.0) {
                            level = "Medium Risk";
                            color = "border-soc-amber text-soc-amber shadow-soc-amber/20";
                        }

                        setStats({
                            avgCvss: avg,
                            riskLevel: level,
                            riskColor: color,
                            total: allFindings.length,
                            critical,
                            high,
                            medium,
                            fixed,
                        });
                    }
                }
            } catch (err) {
                console.warn("Sağ panel statistikası yüklənmədi (fallback data istifadə olunur):", err);
            }
        };

        fetchAnalytics();
    }, []);

    const severityStats = [
        { label: 'Critical', count: stats.critical, color: 'text-soc-rose', bg: 'bg-soc-rose/10', border: 'border-soc-rose/30' },
        { label: 'High', count: stats.high, color: 'text-soc-amber', bg: 'bg-soc-amber/10', border: 'border-soc-amber/30' },
        { label: 'Medium', count: stats.medium, color: 'text-soc-cyan', bg: 'bg-soc-cyan/10', border: 'border-soc-cyan/30' },
        { label: 'Fixed', count: stats.fixed, color: 'text-soc-emerald', bg: 'bg-soc-emerald/10', border: 'border-soc-emerald/30' },
    ];

    const owaspCategories = [
        { name: 'A01: Broken Access Control', percent: 84, color: 'bg-soc-rose' },
        { name: 'A03: Injection (SQLi / XSS)', percent: 68, color: 'bg-soc-amber' },
        { name: 'A07: Identification & Auth', percent: 45, color: 'bg-soc-cyan' },
    ];

    return (
        <aside className="w-80 border-l border-soc-border/60 bg-soc-bg/50 p-5 flex flex-col gap-5 overflow-y-auto min-h-screen">

            {/* 1. BLOK: CVSS Risk Radarı (Spidometr Görünüşü - CANLI) */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl p-4 relative overflow-hidden">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        <Flame className="w-4 h-4 text-soc-rose" />
                        <span>{t('avgCvss')}</span>
                    </div>
                    <button
                        onClick={() => onNavigate && onNavigate('threats')}
                        title={t('threats')}
                        className="p-1 rounded-md hover:bg-soc-cardDark text-gray-500 hover:text-soc-cyan cursor-pointer transition-colors"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                </div>

                {/* Yarım Dairəvi Spidometr Vizualı */}
                <div className="flex flex-col items-center justify-center my-3 relative">
                    <div className="w-36 h-20 border-t-[8px] border-l-[8px] border-r-[8px] border-soc-border rounded-t-full relative flex items-end justify-center">
                        <div className={`absolute inset-0 border-t-[8px] border-l-[8px] rounded-t-full shadow-lg ${stats.riskColor}`}></div>
                        <div className="text-center pb-1">
                            <span className="text-3xl font-bold font-mono text-white tracking-tight">{stats.avgCvss}</span>
                            <p className="text-[10px] uppercase font-semibold tracking-widest text-gray-300">{stats.riskLevel}</p>
                        </div>
                    </div>
                </div>

                <p className="text-center text-[11px] text-gray-400">
                    Aktiv layihələr üzrə canlı risk indeksi
                </p>
            </div>

            {/* 2. BLOK: Zəiflik Dərəcələri Matrisi (Severity Counts - CANLI) */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        <Bug className="w-4 h-4 text-soc-cyan" />
                        <span>{t('severityTitle')}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">{t('totalLabel')}: {stats.total}</span>
                </div>

                {/* 2x2 Şəbəkə Şəklində Sayğaclar */}
                <div className="grid grid-cols-2 gap-2.5">
                    {severityStats.map((s) => (
                        <div
                            key={s.label}
                            className={`p-3 rounded-xl border ${s.border} ${s.bg} flex flex-col justify-between`}
                        >
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                {s.label}
                            </span>
                            <div className="flex items-baseline justify-between mt-1">
                                <span className={`text-2xl font-bold font-mono ${s.color}`}>
                                    {s.count}
                                </span>
                                <span className="text-[10px] text-gray-500 font-mono">xəta</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. BLOK: OWASP Top 10 Dağılımı */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 uppercase tracking-wider">
                        <TrendingUp className="w-4 h-4 text-soc-emerald" />
                        <span>{t('owaspTitle')}</span>
                    </div>
                    <button
                        onClick={() => onNavigate && onNavigate('compliance')}
                        title={t('compliance')}
                        className="p-1 rounded-md hover:bg-soc-cardDark text-gray-500 hover:text-soc-cyan cursor-pointer transition-colors"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                </div>

                <div className="space-y-3.5 mt-3">
                    {owaspCategories.map((item) => (
                        <div key={item.name}>
                            <div className="flex justify-between text-xs mb-1.5">
                                <span className="text-gray-300 text-[11px] truncate">{item.name}</span>
                                <span className="text-gray-400 font-mono text-[11px] font-bold">{item.percent}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-soc-cardDark rounded-full overflow-hidden border border-soc-border">
                                <div
                                    className={`h-full ${item.color} rounded-full transition-all duration-500`}
                                    style={{ width: `${item.percent}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </aside>
    );
};

export default RightAnalyticsPanel;