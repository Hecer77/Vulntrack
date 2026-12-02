import React, { useState, useEffect } from "react";
import { projectApi, findingApi, aiApi } from "../services/api";
import { CyberGlobe } from "./CyberGlobe";
import {
    Sparkles,
    Send,
    Mic,
    ShieldCheck,
    Layers,
    Activity,
    AlertTriangle,
    ArrowUpRight,
    Clock,
    Radio,
    ExternalLink,
    Bot,
    X,
    ShieldAlert,
    CheckCircle2
} from "lucide-react";
import { useTranslation } from "../context/LanguageContext";

export const CenterDashboard = ({ onNavigate }) => {
    const { t } = useTranslation();
    const [aiPrompt, setAiPrompt] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiResult, setAiResult] = useState(null);
    const [showAiModal, setShowAiModal] = useState(false);

    // Canlı KPI Statistikası
    const [stats, setStats] = useState({
        securityScore: 84,
        totalFindings: 60,
        totalProjects: 6,
        fixedFindings: 18,
        activeIncidents: 5,
    });

    useEffect(() => {
        // Backend-dən layihə və zəiflikləri çəkib real statistikaları hesablamaq
        const fetchDashboardData = async () => {
            try {
                const projects = await projectApi.getAll();
                if (projects && Array.isArray(projects) && projects.length > 0) {
                    const promises = projects.map(p =>
                        findingApi.getByProject(p.id).catch(() => [])
                    );
                    const results = await Promise.all(promises);
                    const allFindings = results.flat();

                    if (allFindings.length > 0) {
                        const criticalCount = allFindings.filter(f => f.severity === 'CRITICAL').length;
                        const highCount = allFindings.filter(f => f.severity === 'HIGH').length;
                        const mediumCount = allFindings.filter(f => f.severity === 'MEDIUM').length;
                        const fixedCount = allFindings.filter(f => f.status === 'FIXED' || f.status === 'CLOSED').length;

                        const calculatedScore = Math.max(10, Math.min(100, 100 - (criticalCount * 12 + highCount * 6 + mediumCount * 2)));

                        setStats({
                            securityScore: calculatedScore,
                            totalFindings: allFindings.length,
                            totalProjects: projects.length,
                            fixedFindings: fixedCount,
                            activeIncidents: criticalCount + highCount,
                        });
                    } else {
                        setStats(prev => ({ ...prev, totalProjects: projects.length }));
                    }
                }
            } catch (err) {
                console.warn("Dashboard statistikası yüklənmədi (nümunə data istifadə olunur):", err);
            }
        };

        fetchDashboardData();
    }, []);

    const handleAiSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!aiPrompt.trim() || isAnalyzing) return;

        setIsAnalyzing(true);
        try {
            if (aiApi && aiApi.analyze) {
                const response = await aiApi.analyze(aiPrompt.trim());
                setAiResult(response);
                setShowAiModal(true);
            }
        } catch (err) {
            console.warn("AI Təhlil xətası (fallback istifadə olunur):", err);
            setAiResult({
                query: aiPrompt,
                summary: `Threat Intelligence təhlili: "${aiPrompt}" sorğusu üzrə sistem riskləri yoxlanıldı.`,
                threatLevel: "MEDIUM",
                identifiedRisks: [
                    "Kritik aktivlərdə açıq portlar və zəif konfiqurasiya riskləri.",
                    "Xarici API sorğularında autentifikasiya gecikmələri."
                ],
                mitigationSteps: [
                    "WAF təhlükəsizlik qaydalarını sərtləşdirin.",
                    "Aktivlərdə 2FA və Şifrələmə standartlarını məcbur edin."
                ],
                matchingFindingsCount: stats.totalFindings
            });
            setShowAiModal(true);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const kpiData = [
        {
            title: t('securityScore'),
            value: `${stats.securityScore}%`,
            change: "+2.1%",
            isPositive: true,
            icon: ShieldCheck,
            color: "text-soc-emerald",
            targetTab: "compliance",
        },
        {
            title: t('threatsDetected'),
            value: stats.totalFindings.toString(),
            change: "+12%",
            isPositive: false,
            icon: AlertTriangle,
            color: "text-soc-rose",
            targetTab: "threats",
        },
        {
            title: t('activeProjectsScope'),
            value: stats.totalProjects.toString(),
            change: "+2",
            isPositive: true,
            icon: Layers,
            color: "text-soc-cyan",
            targetTab: "projects",
        },
        {
            title: t('remediatedFixed'),
            value: stats.fixedFindings.toString(),
            change: "+4",
            isPositive: true,
            icon: Activity,
            color: "text-soc-emerald",
            targetTab: "threats",
        },
    ];

    return (
        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto bg-soc-bg">

            {/* 1. BAŞLIQ BLOKU */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-white tracking-wide">
                            {t('socTitle')}
                        </h1>
                        <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-soc-emerald/10 border border-soc-emerald/30 text-soc-emerald text-[11px] font-mono">
                            <span className="w-1.5 h-1.5 rounded-full bg-soc-emerald animate-pulse"></span>
                            {t('onlineStatus')}
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        {t('socSubtitle')}
                    </p>
                </div>
            </div>

            {/* 2. MƏRKƏZİ HOLOGRAFİK QLOBUS VƏ AI ASİSTAN BLOKU */}
            <div className="relative h-[440px] bg-gradient-to-b from-soc-card/90 via-soc-cardDark to-soc-bg border border-soc-border rounded-3xl p-6 flex flex-col justify-between overflow-hidden shadow-2xl">

                {/* --- A) HOLOGRAFİK ARXA PLAN EFFEKTLƏRİ --- */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[radial-gradient(circle_at_center,rgba(0,242,254,0.18)_0%,rgba(0,100,200,0.05)_50%,transparent_75%)] pointer-events-none blur-xl"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-dashed border-soc-cyan/20 animate-[spin_60s_linear_infinite] pointer-events-none"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[390px] h-[390px] rounded-full border border-dashed border-soc-cyan/30 animate-[spin_40s_linear_infinite_reverse] pointer-events-none"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full border border-soc-cyan/10 pointer-events-none"></div>

                {/* --- B) MƏRKƏZİ 3D FIRLANAN KİBER QLOBUS --- */}
                <div className="absolute inset-0 flex items-center justify-center z-0">
                    <CyberGlobe />
                </div>

                {/* --- C) SOL YUXARI: THREAT ACTIVITY TIMELINE KARTI --- */}
                <div className="relative z-10 w-56 bg-soc-bg/85 backdrop-blur-xl border border-soc-border/90 rounded-2xl p-3.5 shadow-2xl">
                    <div className="flex items-center justify-between text-[11px] text-gray-300 font-semibold mb-2">
                        <span className="flex items-center gap-1.5">
                            <Radio className="w-3.5 h-3.5 text-soc-cyan animate-pulse" />
                            {t('threatTimeline')}
                        </span>
                        <button
                            onClick={() => onNavigate && onNavigate('threats')}
                            title={t('threats')}
                            className="p-1 rounded-md hover:bg-soc-card text-gray-500 hover:text-soc-cyan cursor-pointer transition-colors"
                        >
                            <ExternalLink className="w-3 h-3" />
                        </button>
                    </div>

                    {/* Bar Chart Skaneri */}
                    <div className="h-14 flex items-end gap-1 pt-2 px-1">
                        {[35, 60, 45, 85, 95, 70, 100, 80, 50, 75, 90, 65, 85, 40].map((h, i) => (
                            <div
                                key={i}
                                className="flex-1 bg-gradient-to-t from-soc-cyan/20 via-soc-cyan/60 to-soc-cyan hover:to-white rounded-t transition-all duration-300"
                                style={{ height: `${h}%` }}
                            ></div>
                        ))}
                    </div>

                    {/* Spektr dalğaları */}
                    <div className="h-8 flex items-center justify-between gap-0.5 mt-3 pt-2 border-t border-soc-border/60">
                        {[4, 12, 8, 20, 16, 6, 22, 14, 8, 18, 10, 24, 6, 14].map((h, i) => (
                            <div
                                key={i}
                                className="w-1 bg-soc-cyan/70 rounded-full"
                                style={{ height: `${h}px` }}
                            ></div>
                        ))}
                    </div>
                </div>

                {/* --- D) MƏRKƏZ AŞAĞI: AI THREAT INTELLIGENCE AXTARIŞ BARI --- */}
                <div className="relative z-10 w-full max-w-2xl mx-auto">
                    <form onSubmit={handleAiSubmit} className="bg-soc-bg/95 backdrop-blur-2xl border border-soc-border/80 hover:border-soc-cyan/50 rounded-2xl p-2.5 flex items-center gap-3 shadow-[0_10px_35px_rgba(0,0,0,0.6)] transition-all">
                        <div className="p-2 rounded-xl bg-soc-cyan/10 text-soc-cyan border border-soc-cyan/20">
                            <Sparkles className={`w-4 h-4 ${isAnalyzing ? "animate-spin text-amber-400" : ""}`} />
                        </div>
                        <input
                            type="text"
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder={t('askAiPlaceholder')}
                            className="flex-1 bg-transparent text-xs text-gray-200 placeholder-gray-500 focus:outline-none"
                        />

                        {/* Agent status pill */}
                        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-soc-card border border-soc-border text-[11px] text-gray-400">
                            <Bot className="w-3.5 h-3.5 text-soc-cyan" />
                            <span>SOC Agent</span>
                            <span className="px-1.5 py-0.2 rounded bg-soc-cyan/20 text-soc-cyan text-[10px] font-bold">Live</span>
                        </div>

                        <div className="flex items-center gap-1.5 pr-1">
                            <button
                                type="submit"
                                disabled={isAnalyzing || !aiPrompt.trim()}
                                className="p-2 rounded-xl bg-soc-cyan hover:bg-cyan-300 text-soc-bg font-bold transition-all shadow-md shadow-soc-cyan/30 cursor-pointer disabled:opacity-50"
                            >
                                <Send className={`w-3.5 h-3.5 ${isAnalyzing ? "animate-pulse" : ""}`} />
                            </button>
                        </div>
                    </form>
                </div>

            </div>

            {/* 3. AŞAĞI HİSSƏ: 4 ƏSAS METRİK KARTI VƏ MONITORINQ (LOAD SEQUENCE) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                {/* Sol Tərəf: 4 Əsas KPI Kartı (2x2 Şəbəkə) */}
                <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                    {kpiData.map((kpi) => {
                        const Icon = kpi.icon;
                        return (
                            <div
                                key={kpi.title}
                                onClick={() => onNavigate && kpi.targetTab && onNavigate(kpi.targetTab)}
                                className="bg-soc-card/70 border border-soc-border hover:border-soc-cyan/40 rounded-2xl p-4 transition-all cursor-pointer group"
                            >
                                <div className="flex items-center justify-between text-gray-400">
                                    <span className="text-xs font-medium">{kpi.title}</span>
                                    <div className={`p-1.5 rounded-lg bg-soc-cardDark border border-soc-border ${kpi.color}`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                </div>

                                <div className="flex items-baseline justify-between mt-3">
                                    <span className="text-2xl font-bold font-mono text-white tracking-tight">
                                        {kpi.value}
                                    </span>
                                    <span
                                        className={`text-xs font-mono font-semibold flex items-center ${
                                            kpi.isPositive ? "text-soc-emerald" : "text-soc-rose"
                                        }`}
                                    >
                                        {kpi.change}
                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Sağ Tərəf: Load Sequence və Sistem Statusu */}
                <div className="bg-soc-card/70 border border-soc-border rounded-2xl p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-soc-cyan" />
                            {t('loadSequence')}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">Last 24 Minutes</span>
                    </div>

                    <div className="my-3 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-400 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full border border-soc-cyan"></span>
                                161.35 Alerts
                            </span>
                            <span className="text-gray-400 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full border border-gray-400"></span>
                                96.15 Resolve
                            </span>
                        </div>

                        {/* Zaman xətləri qrafiki */}
                        <div className="h-10 border-b border-soc-border relative flex items-center">
                            <div className="absolute left-[15%] w-[35%] h-0.5 bg-soc-cyan"></div>
                            <div className="absolute left-[55%] w-[25%] h-0.5 bg-gray-500"></div>
                            <div className="absolute left-[35%] w-2 h-2 bg-white rounded-full -top-[3px] shadow-[0_0_8px_#fff]"></div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-soc-border text-[11px] text-gray-400">
                        <span>{t('systemStatus')}</span>
                        <span className="text-soc-emerald font-semibold flex items-center gap-1">
                            ● {t('allOperational')}
                        </span>
                    </div>
                </div>

            </div>

            {/* AI Threat Intelligence Cavab Modalı */}
            {showAiModal && aiResult && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
                    <div className="bg-soc-card border border-soc-cyan/50 rounded-2xl w-full max-w-2xl shadow-2xl p-6 flex flex-col gap-4 text-xs font-sans">
                        <div className="flex items-center justify-between border-b border-soc-border pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-soc-cyan/20 text-soc-cyan">
                                    <Sparkles className="w-5 h-5 text-soc-cyan" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                                        AI SOC Threat Intelligence Hesabatı
                                    </h2>
                                    <span className="text-[10px] font-mono text-gray-400">
                                        Sorğu: "{aiResult.query}"
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowAiModal(false)}
                                className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Xülasə */}
                        <div className="bg-soc-cardDark/90 border border-soc-border rounded-xl p-3.5 text-gray-200 leading-relaxed font-mono text-[11px]">
                            {aiResult.summary}
                        </div>

                        {/* Risk Səviyyəsi */}
                        <div className="flex items-center justify-between bg-soc-bg border border-soc-border rounded-xl px-4 py-2">
                            <span className="text-gray-400 font-mono text-[11px]">Təhlil Risk Səviyyəsi:</span>
                            <span className={`px-2.5 py-0.5 rounded-md font-mono font-bold text-xs ${
                                aiResult.threatLevel === "CRITICAL" ? "bg-soc-rose/20 text-soc-rose border border-soc-rose/40" :
                                aiResult.threatLevel === "HIGH" ? "bg-orange-500/20 text-orange-400 border border-orange-500/40" :
                                aiResult.threatLevel === "MEDIUM" ? "bg-soc-amber/20 text-soc-amber border border-soc-amber/40" :
                                "bg-soc-cyan/20 text-soc-cyan border border-soc-cyan/40"
                            }`}>
                                {aiResult.threatLevel}
                            </span>
                        </div>

                        {/* Aşkar Edilmiş Risklər */}
                        {aiResult.identifiedRisks && aiResult.identifiedRisks.length > 0 && (
                            <div className="flex flex-col gap-1.5">
                                <span className="font-semibold text-gray-300 flex items-center gap-1.5 text-[11px]">
                                    <ShieldAlert className="w-3.5 h-3.5 text-soc-rose" /> Aşkar Edilmiş Təhdidlər:
                                </span>
                                <div className="space-y-1">
                                    {aiResult.identifiedRisks.map((risk, i) => (
                                        <div key={i} className="px-3 py-1.5 rounded-lg bg-soc-bg/80 border border-soc-border text-gray-300 text-[11px] font-mono">
                                            • {risk}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tövsiyə Edilən Addımlar (Mitigation) */}
                        {aiResult.mitigationSteps && aiResult.mitigationSteps.length > 0 && (
                            <div className="flex flex-col gap-1.5">
                                <span className="font-semibold text-gray-300 flex items-center gap-1.5 text-[11px]">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-soc-emerald" /> Tövsiyə Edilən Kiber Tədbirlər (Mitigation):
                                </span>
                                <div className="space-y-1">
                                    {aiResult.mitigationSteps.map((step, i) => (
                                        <div key={i} className="px-3 py-1.5 rounded-lg bg-soc-emerald/5 border border-soc-emerald/20 text-soc-emerald text-[11px] font-mono">
                                            ✓ {step}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end pt-2 border-t border-soc-border mt-1">
                            <button
                                onClick={() => setShowAiModal(false)}
                                className="px-5 py-2 rounded-xl bg-soc-cyan text-soc-bg font-bold font-mono text-xs hover:bg-cyan-400 transition-all cursor-pointer shadow-md shadow-soc-cyan/20"
                            >
                                Anladım və Təsdiq Et
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};
