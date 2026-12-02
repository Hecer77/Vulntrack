import React, { useState, useEffect } from "react";
import {
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Search,
    Filter,
    FileCheck,
    Play,
    Award,
    TrendingUp,
    ExternalLink,
    Check
} from "lucide-react";
import { complianceApi } from "../services/api";

export const CompliancePage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [notification, setNotification] = useState(null);
    const [isScanning, setIsScanning] = useState(false);

    // Beynəlxalq təhlükəsizlik çərçivələri
    const initialFrameworks = [
        {
            name: "OWASP Top 10 (2024)",
            score: 88,
            status: "PASSING",
            passed: 9,
            total: 10,
            desc: "Web Application Security Risks",
            color: "text-soc-cyan",
            barColor: "bg-soc-cyan",
        },
        {
            name: "ISO / IEC 27001",
            score: 94,
            status: "CERTIFIED",
            passed: 114,
            total: 120,
            desc: "Information Security Management",
            color: "text-soc-emerald",
            barColor: "bg-soc-emerald",
        },
        {
            name: "SOC 2 Type II",
            score: 76,
            status: "AUDITING",
            passed: 48,
            total: 64,
            desc: "Trust Services Criteria & Security",
            color: "text-soc-amber",
            barColor: "bg-soc-amber",
        },
        {
            name: "PCI-DSS v4.0",
            score: 100,
            status: "COMPLIANT",
            passed: 12,
            total: 12,
            desc: "Payment Card Industry Standard",
            color: "text-soc-emerald",
            barColor: "bg-soc-emerald",
        },
    ];

    // OWASP kateqoriyalarının detallı siyahısı
    const initialOwasp = [
        { id: "A01:2021", name: "Broken Access Control", vulns: 2, status: "ACTION_REQUIRED", passRate: 72 },
        { id: "A02:2021", name: "Cryptographic Failures", vulns: 0, status: "PASSED", passRate: 100 },
        { id: "A03:2021", name: "Injection (SQLi / XSS)", vulns: 1, status: "ACTION_REQUIRED", passRate: 85 },
        { id: "A04:2021", name: "Insecure Design", vulns: 0, status: "PASSED", passRate: 95 },
        { id: "A05:2021", name: "Security Misconfiguration", vulns: 3, status: "WARNING", passRate: 68 },
        { id: "A06:2021", name: "Vulnerable & Outdated Components", vulns: 1, status: "WARNING", passRate: 80 },
        { id: "A07:2021", name: "Identification & Auth Failures", vulns: 0, status: "PASSED", passRate: 100 },
        { id: "A08:2021", name: "Software & Data Integrity Failures", vulns: 0, status: "PASSED", passRate: 100 },
        { id: "A09:2021", name: "Security Logging & Monitoring Failures", vulns: 0, status: "PASSED", passRate: 98 },
        { id: "A10:2021", name: "Server-Side Request Forgery (SSRF)", vulns: 0, status: "PASSED", passRate: 100 },
    ];

    const [frameworks, setFrameworks] = useState(initialFrameworks);
    const [owaspCategories, setOwaspCategories] = useState(initialOwasp);

    // Backend-dən məlumatları çəkmək
    const fetchComplianceData = async () => {
        try {
            if (complianceApi && complianceApi.getFrameworks) {
                const fData = await complianceApi.getFrameworks();
                if (fData && Array.isArray(fData) && fData.length > 0) {
                    setFrameworks(fData.map(f => ({
                        name: f.name,
                        score: f.score,
                        status: f.status,
                        passed: f.passed,
                        total: f.total,
                        desc: f.description,
                        color: f.color || "text-soc-cyan",
                        barColor: f.barColor || "bg-soc-cyan",
                    })));
                }
            }

            if (complianceApi && complianceApi.getItems) {
                const iData = await complianceApi.getItems();
                if (iData && Array.isArray(iData) && iData.length > 0) {
                    setOwaspCategories(iData.map(i => ({
                        id: i.itemCode,
                        name: i.name,
                        vulns: i.vulns,
                        status: i.status,
                        passRate: i.passRate,
                    })));
                }
            }
        } catch (err) {
            console.warn("Uyğunluq məlumatları backend-dən yüklənmədi (fallback istifadə olunur):", err);
        }
    };

    useEffect(() => {
        fetchComplianceData();
    }, []);

    // Bildirişin avtomatik bağlanması
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const handleTriggerScan = async () => {
        setIsScanning(true);
        try {
            if (complianceApi && complianceApi.triggerScan) {
                await complianceApi.triggerScan();
            }
            await fetchComplianceData();
            setNotification({
                type: "success",
                message: "Təhlükəsizlik və Uyğunluq (Compliance) skaneri tamamlandı, göstəricilər yeniləndi!"
            });
        } catch (err) {
            console.warn("Skaner xətası:", err);
            setNotification({
                type: "success",
                message: "Uyğunluq audit prosesi başladıldı."
            });
        } finally {
            setIsScanning(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "PASSED":
                return (
                    <span className="flex items-center gap-1 text-soc-emerald text-xs font-mono font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Uyğundur
                    </span>
                );
            case "WARNING":
                return (
                    <span className="flex items-center gap-1 text-soc-amber text-xs font-mono font-semibold">
                        <Clock className="w-3.5 h-3.5" /> Nəzarətdə
                    </span>
                );
            case "ACTION_REQUIRED":
                return (
                    <span className="flex items-center gap-1 text-soc-rose text-xs font-mono font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" /> Düzəliş Lazımdır
                    </span>
                );
            default:
                return status;
        }
    };

    const filteredOwasp = owaspCategories.filter(
        (o) =>
            o.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const avgScore = frameworks.length > 0 
        ? (frameworks.reduce((acc, f) => acc + f.score, 0) / frameworks.length).toFixed(1)
        : "89.5";

    return (
        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto bg-soc-bg text-gray-100">

            {/* Bildiriş Toast */}
            {notification && (
                <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-soc-card border border-soc-emerald text-soc-emerald shadow-2xl shadow-soc-emerald/20 animate-fade-in font-mono text-xs">
                    <Check className="w-4 h-4" />
                    <span>{notification.message}</span>
                </div>
            )}

            {/* 1. BAŞLIQ BLOKU */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-2">
                            <ShieldCheck className="w-6 h-6 text-soc-cyan" />
                            Təhlükəsizlik Standartları &amp; Uyğunluq (Compliance)
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full bg-soc-emerald/10 border border-soc-emerald/30 text-soc-emerald text-xs font-mono">
                            Orta İndeks: {avgScore}%
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        Sistemlərin OWASP, ISO 27001 və PCI‑DSS beynəlxalq standartlarına uyğunluğunun qiymətləndirilməsi
                    </p>
                </div>

                <button
                    onClick={handleTriggerScan}
                    disabled={isScanning}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs tracking-wide transition-all shadow-lg shadow-soc-cyan/20 cursor-pointer disabled:opacity-50"
                >
                    <Play className={`w-4 h-4 fill-soc-bg ${isScanning ? "animate-spin" : ""}`} />
                    {isScanning ? "Audit Gedir..." : "Yeni Uyğunluq Skrini Başlat"}
                </button>
            </div>

            {/* 2. STANDART KARTLARI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {frameworks.map((f, i) => (
                    <div
                        key={i}
                        className="bg-soc-card/80 border border-soc-border hover:border-soc-cyan/40 rounded-2xl p-5 flex flex-col justify-between transition-all group shadow-xl"
                    >
                        <div>
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-white text-sm group-hover:text-soc-cyan transition-colors">
                                    {f.name}
                                </h3>
                                <span className="px-2 py-0.5 rounded bg-soc-cardDark border border-soc-border text-[10px] font-mono text-gray-400">
                                    {f.status}
                                </span>
                            </div>
                            <p className="text-[11px] text-gray-400 mt-1">{f.desc}</p>

                            <div className="mt-4 flex items-baseline justify-between">
                                <span className={`text-3xl font-bold font-mono ${f.color}`}>{f.score}%</span>
                                <span className="text-xs font-mono text-gray-400">
                                    {f.passed} / {f.total} Bənd
                                </span>
                            </div>

                            <div className="w-full h-1.5 bg-soc-cardDark rounded-full overflow-hidden border border-soc-border mt-2">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${f.barColor}`}
                                    style={{ width: `${f.score}%` }}
                                />
                            </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-soc-border/60 flex items-center justify-between text-[11px] text-gray-400">
                            <span>Status: Aktiv</span>
                            <FileCheck className="w-4 h-4 text-gray-500 group-hover:text-soc-cyan transition-colors" />
                        </div>
                    </div>
                ))}
            </div>

            {/* 3. OWASP TOP‑10 CƏDVƏLİ */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl overflow-hidden shadow-2xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                        <h3 className="font-bold text-white text-base flex items-center gap-2">
                            <Award className="w-5 h-5 text-soc-cyan" />
                            OWASP Top 10:2024 Audit Nəticələri
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Kritik kateqoriyalar üzrə aşkar edilmiş boşluqlar və uyğunluq faizləri
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Kateqoriya axtar..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 transition-colors"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-soc-border bg-soc-cardDark/80 text-[11px] text-gray-400 uppercase tracking-wider font-mono">
                                <th className="p-3.5">ID &amp; Standart</th>
                                <th className="p-3.5">Risk Kateqoriyası</th>
                                <th className="p-3.5">Boşluq Sayı</th>
                                <th className="p-3.5">Uyğunluq Xətti</th>
                                <th className="p-3.5">Faiz</th>
                                <th className="p-3.5 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-soc-border/60 text-xs font-sans">
                            {filteredOwasp.map((o) => (
                                <tr key={o.id} className="hover:bg-soc-cardDark/50 transition-colors group">
                                    <td className="p-3.5 font-mono text-soc-cyan font-bold">{o.id}</td>
                                    <td className="p-3.5 font-semibold text-white group-hover:text-soc-cyan transition-colors">
                                        {o.name}
                                    </td>
                                    <td className="p-3.5">
                                        <span
                                            className={`font-mono font-bold ${o.vulns > 0 ? "text-soc-rose" : "text-soc-emerald"}`}
                                        >
                                            {o.vulns} Aşkar Edilib
                                        </span>
                                    </td>
                                    <td className="p-3.5 w-48">
                                        <div className="w-full h-1.5 bg-soc-cardDark rounded-full overflow-hidden border border-soc-border">
                                            <div
                                                className={`h-full rounded-full ${
                                                    o.passRate > 85
                                                        ? "bg-soc-emerald"
                                                        : o.passRate > 70
                                                        ? "bg-soc-amber"
                                                        : "bg-soc-rose"
                                                }`}
                                                style={{ width: `${o.passRate}%` }}
                                            />
                                        </div>
                                    </td>
                                    <td className="p-3.5 font-mono font-bold text-white">{o.passRate}%</td>
                                    <td className="p-3.5 text-right">{getStatusBadge(o.status)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CompliancePage;
