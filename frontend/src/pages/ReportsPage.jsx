import React, { useState, useEffect } from "react";
import {
    FileText,
    Download,
    Plus,
    Search,
    Filter,
    Shield,
    FileSpreadsheet,
    FileCode,
    Clock,
    CheckCircle2,
    Share2,
    Calendar,
    X,
    Check,
    Trash2
} from "lucide-react";
import { reportApi, projectApi } from "../services/api";

export const ReportsPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [showModal, setShowModal] = useState(false);
    const [notification, setNotification] = useState(null);

    // Form sahələri
    const [formName, setFormName] = useState("");
    const [formProject, setFormProject] = useState("");
    const [formFormat, setFormFormat] = useState("PDF");
    const [formAuthor, setFormAuthor] = useState("SOC Lead");
    const [availableProjects, setAvailableProjects] = useState([]);

    // Hazır hesabat şablonları
    const reportTemplates = [
        {
            title: "Executive Summary",
            desc: "Rəhbərlik və menecerlər üçün ümumi risk və təhlükəsizlik göstəriciləri",
            type: "PDF",
            color: "text-soc-cyan",
            borderColor: "hover:border-soc-cyan/50",
        },
        {
            title: "Technical Pentest Report",
            desc: "Tərtibatçılar və mühəndislər üçün PoC (Proof of Concept) və CVE detalları",
            type: "PDF",
            color: "text-soc-rose",
            borderColor: "hover:border-soc-rose/50",
        },
        {
            title: "OWASP Top 10 Audit",
            desc: "Veb tətbiqin beynəlxalq OWASP standartlarına uyğunluq yoxlanışı",
            type: "CSV",
            color: "text-soc-emerald",
            borderColor: "hover:border-soc-emerald/50",
        },
    ];

    const initialReports = [
        {
            id: "REP-2026-089",
            dbId: 1,
            name: "Core Banking Security Assessment Q4",
            project: "Core Banking API & Gateway",
            format: "PDF",
            size: "4.2 MB",
            author: "SOC Lead",
            date: "2026-11-08 14:30",
            status: "COMPLETED",
        },
        {
            id: "REP-2026-088",
            dbId: 2,
            name: "Customer Web Portal Vulnerability Scan",
            project: "Customer Web Portal",
            format: "PDF",
            size: "2.8 MB",
            author: "Pentest RedTeam",
            date: "2026-11-06 18:15",
            status: "COMPLETED",
        },
        {
            id: "REP-2026-087",
            dbId: 3,
            name: "Mobile API Penetration Test Results",
            project: "Mobile Banking Backend",
            format: "JSON",
            size: "850 KB",
            author: "Security Analyst",
            date: "2026-11-05 11:20",
            status: "COMPLETED",
        },
        {
            id: "REP-2026-086",
            dbId: 4,
            name: "Cloud DMZ Infrastructure Audit Export",
            project: "Cloud DMZ Infrastructure",
            format: "CSV",
            size: "1.4 MB",
            author: "Cloud Sec Engineer",
            date: "2026-11-02 09:45",
            status: "COMPLETED",
        },
    ];

    const [reportsList, setReportsList] = useState(initialReports);

    // Backend-dən hesabatları və layihələri çəkmək
    useEffect(() => {
        const fetchReports = async () => {
            try {
                if (reportApi && reportApi.getAll) {
                    const data = await reportApi.getAll();
                    if (data && Array.isArray(data) && data.length > 0) {
                        setReportsList(data.map(r => ({
                            id: r.reportCode || `REP-2026-${r.id}`,
                            dbId: r.id,
                            name: r.name,
                            project: r.projectName,
                            format: r.format,
                            size: r.fileSize || "1.8 MB",
                            author: r.author || "SOC Analyst",
                            date: r.date || "İndicə",
                            status: r.status || "COMPLETED",
                        })));
                    }
                }

                if (projectApi && projectApi.getAll) {
                    const prjs = await projectApi.getAll().catch(() => []);
                    if (prjs && prjs.length > 0) {
                        setAvailableProjects(prjs);
                        setFormProject(prjs[0].name);
                    } else {
                        setFormProject("Core Banking API");
                    }
                }
            } catch (err) {
                console.warn("Hesabatlar backend-dən yüklənmədi (fallback data istifadə olunur):", err);
            }
        };

        fetchReports();
    }, []);

    // Bildirişin avtomatik bağlanması
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const getFormatBadge = (format) => {
        switch (format) {
            case "PDF":
                return "bg-soc-rose/15 text-soc-rose border-soc-rose/30";
            case "JSON":
                return "bg-soc-amber/15 text-soc-amber border-soc-amber/30";
            case "CSV":
                return "bg-soc-emerald/15 text-soc-emerald border-soc-emerald/30";
            default:
                return "bg-soc-cyan/15 text-soc-cyan border-soc-cyan/30";
        }
    };

    const handleCreateReport = async (e) => {
        e.preventDefault();
        if (!formName.trim()) return;

        const newCode = `REP-2026-${Math.floor(100 + Math.random() * 900)}`;
        const sizeMap = { PDF: "3.2 MB", JSON: "650 KB", CSV: "1.1 MB" };

        const newReport = {
            reportCode: newCode,
            name: formName.trim(),
            projectName: formProject || "General Audit",
            format: formFormat,
            fileSize: sizeMap[formFormat] || "2.0 MB",
            author: formAuthor,
        };

        try {
            if (reportApi && reportApi.create) {
                const response = await reportApi.create(newReport);
                if (response && response.id) {
                    newReport.dbId = response.id;
                    if (response.reportCode) newReport.id = response.reportCode;
                }
            }
        } catch (err) {
            console.warn("Backend API bağlantısı mövcud deyil, yerli yaddaşa əlavə olunur:", err);
        }

        setReportsList(prev => [
            {
                ...newReport,
                id: newReport.reportCode || newCode,
                project: newReport.projectName,
                size: newReport.fileSize,
                date: "İndicə",
                status: "COMPLETED",
            },
            ...prev
        ]);

        setShowModal(false);
        setFormName("");
        setNotification({
            type: "success",
            message: `"${newReport.name}" hesabatı uğurla tərtib edildi və arxivləndi!`
        });
    };

    const handleDeleteReport = async (dbId, id) => {
        if (!window.confirm("Bu hesabatı arxivdən silmək istədiyinizdən əminsiniz?")) return;

        try {
            if (reportApi && reportApi.delete && dbId) {
                await reportApi.delete(dbId);
            }
        } catch (err) {
            console.warn("Hesabat silinərkən xəta baş verdi:", err);
        }

        setReportsList(prev => prev.filter(r => r.dbId !== dbId && r.id !== id));
        setNotification({
            type: "info",
            message: "Hesabat arxivdən silindi."
        });
    };

    const handleDownloadReport = (report) => {
        const content = `VulnTrack Security Report\nID: ${report.id}\nName: ${report.name}\nProject: ${report.project}\nFormat: ${report.format}\nGenerated At: ${new Date().toISOString()}\nStatus: Verified`;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${report.id}_${report.name.replace(/\s+/g, "_")}.${report.format.toLowerCase()}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const applyTemplate = (template) => {
        setFormName(`${template.title} - ${new Date().toLocaleDateString()}`);
        setFormFormat(template.type === "CSV" ? "CSV" : "PDF");
        setShowModal(true);
    };

    const filteredReports = reportsList.filter((r) => {
        const matchesSearch =
            r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType =
            filterType === "all" || r.format === filterType;
        return matchesSearch && matchesType;
    });

    const pdfCount = reportsList.filter(r => r.format === "PDF").length;
    const dataCount = reportsList.filter(r => r.format === "JSON" || r.format === "CSV").length;

    return (
        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto bg-transparent relative z-10 text-gray-100">

            {/* Bildiriş Toast */}
            {notification && (
                <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-soc-card border border-soc-cyan text-soc-cyan shadow-2xl shadow-soc-cyan/20 animate-fade-in font-mono text-xs">
                    <Check className="w-4 h-4" />
                    <span>{notification.message}</span>
                </div>
            )}

            {/* 1. BAŞLIQ BLOKU */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-2">
                            <FileText className="w-6 h-6 text-soc-cyan" />
                            Təhlükəsizlik Hesabatları (Reports)
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan text-xs font-mono">
                            {reportsList.length} Arxivlənmiş Hesabat
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        Sistem auditləri, penetrasiya testlərinin rəsmi nəticələri və təhlükəsizlik sertifikatları
                    </p>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs tracking-wide transition-all shadow-lg shadow-soc-cyan/20 cursor-pointer"
                >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    Yeni Hesabat Tərtib Et
                </button>
            </div>

            {/* 2. STATİSTİKA BLOKU */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                    { label: "Ümumi Hesabatlar", value: reportsList.length.toString(), change: "Arxivdə", color: "text-soc-cyan" },
                    { label: "PDF Formatında İxrac", value: pdfCount.toString(), change: `${Math.round((pdfCount / (reportsList.length || 1)) * 100)}% Pay`, color: "text-soc-rose" },
                    { label: "Data / Raw Export (JSON/CSV)", value: dataCount.toString(), change: `${Math.round((dataCount / (reportsList.length || 1)) * 100)}% Pay`, color: "text-soc-emerald" },
                    { label: "Avtomatik Həftəlik Audit", value: "Aktiv", change: "Hər Bazar 00:00", color: "text-soc-amber" },
                ].map((stat, i) => (
                    <div
                        key={i}
                        className="bg-soc-card/80 border border-soc-border hover:border-soc-borderHover rounded-2xl p-4 transition-all shadow-xl"
                    >
                        <span className="text-xs text-gray-400 font-medium">{stat.label}</span>
                        <div className="flex items-baseline justify-between mt-2">
                            <span className={`text-2xl font-bold font-mono ${stat.color}`}>
                                {stat.value}
                            </span>
                            <span className="text-[11px] font-mono text-gray-500">
                                {stat.change}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* 3. HESABAT ŞABLONLARI KARTLARI */}
            <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-soc-cyan" />
                    Sürətli Hesabat Şablonları
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {reportTemplates.map((t, i) => (
                        <div
                            key={i}
                            className={`bg-soc-card/80 border border-soc-border ${t.borderColor} rounded-2xl p-4 flex flex-col justify-between transition-all group shadow-xl`}
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <h4 className="font-semibold text-white text-sm group-hover:text-soc-cyan transition-colors">
                                        {t.title}
                                    </h4>
                                    <span className="px-2 py-0.5 rounded bg-soc-cardDark border border-soc-border text-[10px] font-mono text-gray-400">
                                        {t.type}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                                    {t.desc}
                                </p>
                            </div>
                            <button
                                onClick={() => applyTemplate(t)}
                                className="mt-4 w-full py-2 rounded-xl bg-soc-cardDark border border-soc-border hover:border-soc-cyan/40 text-xs font-mono text-soc-cyan flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" /> Şablonu İşə Sal
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* 4. AXTARIŞ VƏ FİLTİR BARI */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-soc-card/70 border border-soc-border rounded-2xl p-3">
                <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Hesabat adı, layihə və ya ID üzrə axtar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter className="w-4 h-4 text-gray-400" />
                    {["all", "PDF", "JSON", "CSV"].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
                                filterType === type
                                    ? "bg-soc-cyan text-soc-bg font-bold shadow-md shadow-soc-cyan/20"
                                    : "bg-soc-cardDark border border-soc-border text-gray-400 hover:text-gray-200"
                            }`}
                        >
                            {type.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            {/* 5. ARXİVLƏNMİŞ HESABATLAR CƏDVƏLİ */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="border-b border-soc-border bg-soc-cardDark/80 text-[11px] text-gray-400 uppercase tracking-wider font-mono">
                        <th className="p-4">Hesabat &amp; ID</th>
                        <th className="p-4">Layihə</th>
                        <th className="p-4">Format</th>
                        <th className="p-4">Həcm</th>
                        <th className="p-4">Müəllif</th>
                        <th className="p-4">Tarix</th>
                        <th className="p-4 text-right">Əməliyyat</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-soc-border/60 text-xs font-sans">
                    {filteredReports.map((r) => (
                        <tr
                            key={r.id}
                            className="hover:bg-soc-cardDark/50 transition-colors group"
                        >
                            <td className="p-4">
                                <div className="font-semibold text-white group-hover:text-soc-cyan transition-colors">
                                    {r.name}
                                </div>
                                <div className="text-[11px] font-mono text-gray-500 mt-0.5">
                                    {r.id}
                                </div>
                            </td>
                            <td className="p-4 text-gray-300 font-medium">{r.project}</td>
                            <td className="p-4">
                                <span
                                    className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-bold ${getFormatBadge(
                                        r.format
                                    )}`}
                                >
                                    {r.format}
                                </span>
                            </td>
                            <td className="p-4 font-mono text-gray-400">{r.size}</td>
                            <td className="p-4 text-gray-300">{r.author}</td>
                            <td className="p-4 font-mono text-gray-400 text-[11px]">{r.date}</td>
                            <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                    <button
                                        onClick={() => handleDownloadReport(r)}
                                        title="Faylı Yüklə"
                                        className="p-2 rounded-lg bg-soc-cardDark border border-soc-border hover:border-soc-cyan/50 text-gray-400 hover:text-soc-cyan transition-all cursor-pointer"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteReport(r.dbId, r.id)}
                                        title="Arxivdən Sil"
                                        className="p-2 rounded-lg bg-soc-cardDark border border-soc-border hover:border-soc-rose text-gray-400 hover:text-soc-rose transition-all cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* 6. YENİ HESABAT TƏRTİB MODALI */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-soc-card border border-soc-cyan/40 rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-soc-border pb-3">
                            <h2 className="text-base font-bold text-white flex items-center gap-2">
                                <FileText className="w-5 h-5 text-soc-cyan" />
                                Yeni Təhlükəsizlik Hesabatı Tərtib Et
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateReport} className="flex flex-col gap-4 text-xs font-sans">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Hesabatın Adı</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="məs: Annual Penetration Test Q4"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    className="bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-soc-cyan transition-colors"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Əlaqəli Layihə</label>
                                <select
                                    value={formProject}
                                    onChange={(e) => setFormProject(e.target.value)}
                                    className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                >
                                    {availableProjects.length > 0 ? (
                                        availableProjects.map((p) => (
                                            <option key={p.id} value={p.name}>
                                                {p.name}
                                            </option>
                                        ))
                                    ) : (
                                        <>
                                            <option value="Core Banking API">Core Banking API</option>
                                            <option value="Customer Web Portal">Customer Web Portal</option>
                                            <option value="Cloud DMZ Infrastructure">Cloud DMZ Infrastructure</option>
                                        </>
                                    )}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">İxrac Formatı</label>
                                    <select
                                        value={formFormat}
                                        onChange={(e) => setFormFormat(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="PDF">PDF (Rəsmi Hesabat)</option>
                                        <option value="JSON">JSON (Texniki Data)</option>
                                        <option value="CSV">CSV / Excel (Cədvəl)</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Müəllif / Auditor</label>
                                    <input
                                        type="text"
                                        placeholder="SOC Lead"
                                        value={formAuthor}
                                        onChange={(e) => setFormAuthor(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-soc-border mt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 rounded-xl bg-soc-cardDark border border-soc-border text-gray-300 hover:text-white transition-colors"
                                >
                                    Ləğv et
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold font-mono transition-all shadow-md shadow-soc-cyan/20 cursor-pointer"
                                >
                                    Generasiya Et və Yadda Saxla
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default ReportsPage;
