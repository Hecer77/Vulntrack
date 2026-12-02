import React, { useEffect, useState } from "react";
import {
    ShieldAlert,
    Search,
    Filter,
    AlertCircle,
    CheckCircle2,
    Clock,
    Flame,
    Plus,
    X,
    Loader2,
    Trash2
} from "lucide-react";
import { findingApi, projectApi } from "../services/api";

export const VulnerabilitiesPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSeverity, setSelectedSeverity] = useState("all");

    const defaultVulnerabilities = [
        {
            id: 1,
            title: "SQL Injection in Auth Controller",
            cwe: "CVE-2024-3400 (CWE-89)",
            projectName: "Core Banking API & Gateway",
            severity: "CRITICAL",
            cvssScore: 9.8,
            status: "OPEN",
            createdAt: "2026-11-08",
        },
        {
            id: 2,
            title: "Remote Code Execution via File Upload",
            cwe: "CVE-2024-21887 (CWE-434)",
            projectName: "Customer Web Portal",
            severity: "CRITICAL",
            cvssScore: 9.1,
            status: "IN_PROGRESS",
            createdAt: "2026-11-07",
        },
        {
            id: 3,
            title: "Cross-Site Scripting (Reflected)",
            cwe: "CVE-2024-5120 (CWE-79)",
            projectName: "Fintech Mobile Gateway",
            severity: "HIGH",
            cvssScore: 7.5,
            status: "OPEN",
            createdAt: "2026-11-06",
        },
        {
            id: 4,
            title: "Missing Rate Limiting on Login",
            cwe: "CWE-307",
            projectName: "Auth Service",
            severity: "MEDIUM",
            cvssScore: 5.3,
            status: "FIXED",
            createdAt: "2026-11-05",
        },
        {
            id: 5,
            title: "Information Disclosure via Headers",
            cwe: "CWE-200",
            projectName: "Public Landing",
            severity: "LOW",
            cvssScore: 3.1,
            status: "FIXED",
            createdAt: "2026-11-04",
        },
    ];

    const [vulnList, setVulnList] = useState(defaultVulnerabilities);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [creating, setCreating] = useState(false);
    const [newFinding, setNewFinding] = useState({
        projectId: "",
        title: "",
        cwe: "CWE-89",
        severity: "HIGH",
        cvssScore: 7.5,
        status: "OPEN",
        description: "",
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const prjData = await projectApi.getAll();
            if (prjData && prjData.length > 0) {
                setProjects(prjData);
                setNewFinding(prev => ({ ...prev, projectId: prjData[0].id }));

                const promises = prjData.map(p =>
                    findingApi.getByProject(p.id)
                        .then(flist => flist.map(f => ({ ...f, projectName: p.name })))
                        .catch(() => [])
                );
                const results = await Promise.all(promises);
                const all = results.flat();
                if (all.length > 0) {
                    setVulnList(all);
                }
            }
        } catch (error) {
            console.warn("Backend xətası, nümunə data saxlanılır:", error);
        } finally {
            setLoading(false);
        }
    };

    // Yeni Zəiflik Yaratmaq (POST /api/findings/project/{projectId})
    const handleCreateFinding = async (e) => {
        e.preventDefault();
        if (!newFinding.projectId || !newFinding.title.trim()) return;
        setCreating(true);
        try {
            const created = await findingApi.create(newFinding.projectId, {
                title: newFinding.title,
                cwe: newFinding.cwe,
                severity: newFinding.severity,
                cvssScore: parseFloat(newFinding.cvssScore),
                status: newFinding.status,
                description: newFinding.description || "Təhlükəsizlik boşluğu"
            });
            const curPrj = projects.find(p => p.id === Number(newFinding.projectId));
            setVulnList(prev => [{ ...created, projectName: curPrj?.name || "Aktiv Layihə" }, ...prev]);
            setIsModalOpen(false);
            setNewFinding(prev => ({ ...prev, title: "", description: "" }));
        } catch (err) {
            alert(`Xəta: ${err.message}`);
        } finally {
            setCreating(false);
        }
    };

    // Statusu Dəyişmək (PATCH /api/findings/{id}/status)
    const handleStatusChange = async (id, newStatus) => {
        try {
            await findingApi.updateStatus(id, newStatus);
            setVulnList(prev => prev.map(v => v.id === id ? { ...v, status: newStatus } : v));
        } catch (err) {
            console.warn("Status yenilənmədi (lokal dəyişdirilir):", err);
            setVulnList(prev => prev.map(v => v.id === id ? { ...v, status: newStatus } : v));
        }
    };

    // Zəifliyi Silmək (DELETE /api/findings/{id})
    const handleDeleteFinding = async (id) => {
        if (!window.confirm("Bu zəifliyi silmək istədiyinizdən əminsiniz?")) return;
        try {
            await findingApi.delete(id);
            setVulnList(prev => prev.filter(v => v.id !== id));
        } catch (err) {
            console.warn("Silinmədi (lokal silinir):", err);
            setVulnList(prev => prev.filter(v => v.id !== id));
        }
    };

    const getSeverityBadge = (severity) => {
        switch (severity) {
            case "CRITICAL":
                return "bg-soc-rose/15 text-soc-rose border-soc-rose/30 shadow-sm shadow-soc-rose/20";
            case "HIGH":
                return "bg-orange-500/15 text-orange-400 border-orange-500/30";
            case "MEDIUM":
                return "bg-soc-amber/15 text-soc-amber border-soc-amber/30";
            case "LOW":
                return "bg-soc-cyan/15 text-soc-cyan border-soc-cyan/30";
            default:
                return "bg-gray-500/15 text-gray-400 border-gray-500/30";
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "OPEN":
                return (
                    <span className="flex items-center gap-1.5 text-soc-rose text-xs font-mono font-semibold">
                        <AlertCircle className="w-3.5 h-3.5" /> Açıq
                    </span>
                );
            case "IN_PROGRESS":
                return (
                    <span className="flex items-center gap-1.5 text-soc-amber text-xs font-mono font-semibold">
                        <Clock className="w-3.5 h-3.5" /> Həll edilir
                    </span>
                );
            case "FIXED":
            case "RESOLVED":
            case "CLOSED":
                return (
                    <span className="flex items-center gap-1.5 text-soc-emerald text-xs font-mono font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Bağlandı
                    </span>
                );
            default:
                return status;
        }
    };

    const filteredVulns = vulnList.filter((v) => {
        const title = v.title ? v.title.toLowerCase() : "";
        const cwe = (v.cwe || v.cve) ? (v.cwe || v.cve).toLowerCase() : "";
        const prj = (v.projectName || v.project) ? (v.projectName || v.project).toLowerCase() : "";

        const matchesSearch =
            title.includes(searchTerm.toLowerCase()) ||
            cwe.includes(searchTerm.toLowerCase()) ||
            prj.includes(searchTerm.toLowerCase());
        const matchesSeverity =
            selectedSeverity === "all" || v.severity === selectedSeverity;
        return matchesSearch && matchesSeverity;
    });

    return (
        <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto bg-transparent relative z-10 text-gray-100">

            {/* 1. BAŞLIQ */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-2">
                            <ShieldAlert className="w-6 h-6 text-soc-cyan" />
                            Aşkar Edilmiş Zəifliklər (Findings)
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan text-xs font-mono">
                            {vulnList.length} Qeyd
                        </span>
                        {loading && (
                            <span className="flex items-center gap-1 text-[11px] font-mono text-soc-cyan">
                                <Loader2 className="w-3 h-3 animate-spin" /> Yenilənir...
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        Sistemlər üzrə aşkar edilmiş bütün təhlükəsizlik boşluqları və CVSS v3 balları
                    </p>
                </div>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs tracking-wide transition-all shadow-lg shadow-soc-cyan/20 cursor-pointer"
                >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    Yeni Zəiflik Əlavə Et
                </button>
            </div>

            {/* 2. SEVERITY XÜLASƏ KARTLARI */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                    { label: "Kritik (Critical)", count: vulnList.filter(v => v.severity === 'CRITICAL').length, color: "text-soc-rose", border: "hover:border-soc-rose/50", glow: "shadow-soc-rose/10" },
                    { label: "Yüksək (High)", count: vulnList.filter(v => v.severity === 'HIGH').length, color: "text-orange-400", border: "hover:border-orange-500/50", glow: "shadow-orange-500/10" },
                    { label: "Orta (Medium)", count: vulnList.filter(v => v.severity === 'MEDIUM').length, color: "text-soc-amber", border: "hover:border-soc-amber/50", glow: "shadow-soc-amber/10" },
                    { label: "Aşağı (Low)", count: vulnList.filter(v => v.severity === 'LOW').length, color: "text-soc-cyan", border: "hover:border-soc-cyan/50", glow: "shadow-soc-cyan/10" },
                ].map((stat, i) => (
                    <div
                        key={i}
                        className={`bg-soc-card/80 border border-soc-border ${stat.border} rounded-2xl p-4 transition-all shadow-lg ${stat.glow}`}
                    >
                        <span className="text-xs text-gray-400 font-medium">{stat.label}</span>
                        <div className="flex items-baseline justify-between mt-2">
                            <span className={`text-2xl font-bold font-mono ${stat.color}`}>
                                {stat.count}
                            </span>
                            <Flame className={`w-4 h-4 ${stat.color} opacity-80`} />
                        </div>
                    </div>
                ))}
            </div>

            {/* 3. AXTARIŞ VƏ FİLTER BARI */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-soc-card/70 border border-soc-border rounded-2xl p-3">
                <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Zəiflik adı, CWE və ya layihə axtar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter className="w-4 h-4 text-gray-400" />
                    {["all", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map((sev) => (
                        <button
                            key={sev}
                            onClick={() => setSelectedSeverity(sev)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
                                selectedSeverity === sev
                                    ? "bg-soc-cyan text-soc-bg font-bold shadow-md shadow-soc-cyan/20"
                                    : "bg-soc-cardDark border border-soc-border text-gray-400 hover:text-gray-200"
                            }`}
                        >
                            {sev.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            {/* 4. ƏSAS KİBER CƏDVƏL */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-soc-border bg-soc-cardDark/80 text-[11px] text-gray-400 uppercase tracking-wider font-mono">
                            <th className="p-4">Zəiflik &amp; CWE</th>
                            <th className="p-4">Layihə</th>
                            <th className="p-4">Severity</th>
                            <th className="p-4">CVSS</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Tarix</th>
                            <th className="p-4 text-right">Əməliyyat</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-soc-border/60 text-xs font-sans">
                        {filteredVulns.map((v) => (
                            <tr
                                key={v.id}
                                className="hover:bg-soc-cardDark/50 transition-colors group"
                            >
                                <td className="p-4">
                                    <div className="font-semibold text-white group-hover:text-soc-cyan transition-colors">
                                        {v.title}
                                    </div>
                                    <div className="text-[11px] font-mono text-gray-500 mt-0.5">
                                        {v.cwe || v.cve || "CWE-Unassigned"} • #{v.id}
                                    </div>
                                </td>
                                <td className="p-4 text-gray-300 font-medium">
                                    {v.projectName || v.project || "Əsas Sistem"}
                                </td>
                                <td className="p-4">
                                    <span
                                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold ${getSeverityBadge(
                                            v.severity
                                        )}`}
                                    >
                                        {v.severity}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span className="font-mono font-bold text-white text-sm">
                                        {v.cvssScore ?? v.cvss ?? 7.0}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <select
                                        value={v.status}
                                        onChange={(e) => handleStatusChange(v.id, e.target.value)}
                                        className="bg-soc-cardDark border border-soc-border text-xs rounded-lg px-2 py-1 text-gray-200 focus:outline-none focus:border-soc-cyan font-mono"
                                    >
                                        <option value="OPEN">🔴 OPEN</option>
                                        <option value="IN_PROGRESS">🟡 IN_PROGRESS</option>
                                        <option value="FIXED">🟢 FIXED</option>
                                        <option value="CLOSED">⚪ CLOSED</option>
                                    </select>
                                </td>
                                <td className="p-4 font-mono text-gray-400 text-[11px]">
                                    {v.createdAt ? new Date(v.createdAt).toLocaleDateString() : v.date || "Bu gün"}
                                </td>
                                <td className="p-4 text-right">
                                    <button
                                        onClick={() => handleDeleteFinding(v.id)}
                                        title="Zəifliyi Sil"
                                        className="p-2 rounded-lg bg-soc-cardDark border border-soc-border hover:border-soc-rose text-gray-400 hover:text-soc-rose transition-all cursor-pointer"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 5. YENİ ZƏİFLİK ƏLAVƏ ETMƏ MODALI */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                    <div className="bg-soc-card border border-soc-border rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute right-4 top-4 text-gray-400 hover:text-white cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-soc-cyan" />
                            Yeni Zəiflik Qeyd Et (Finding)
                        </h3>
                        <p className="text-xs text-gray-400 mt-1 mb-4">
                            Spring Boot backend-inə yeni təhlükəsizlik boşluğu əlavə edin
                        </p>

                        <form onSubmit={handleCreateFinding} className="flex flex-col gap-3.5">
                            {/* Layihə Seçimi */}
                            <div>
                                <label className="text-xs text-gray-300 font-medium block mb-1">
                                    Aid Olduğu Layihə
                                </label>
                                <select
                                    required
                                    value={newFinding.projectId}
                                    onChange={(e) => setNewFinding({ ...newFinding, projectId: e.target.value })}
                                    className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan"
                                >
                                    {projects.length > 0 ? (
                                        projects.map(p => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} ({p.target})
                                            </option>
                                        ))
                                    ) : (
                                        <option value="1">Core Banking API (Nümunə)</option>
                                    )}
                                </select>
                            </div>

                            {/* Zəiflik Başlığı */}
                            <div>
                                <label className="text-xs text-gray-300 font-medium block mb-1">
                                    Zəifliyin Adı
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="məs: SQL Injection in Login API"
                                    value={newFinding.title}
                                    onChange={(e) => setNewFinding({ ...newFinding, title: e.target.value })}
                                    className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan"
                                />
                            </div>

                            {/* CWE və CVSS */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-300 font-medium block mb-1">
                                        CWE / CVE Kodu
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="məs: CWE-89 və ya CVE-2024"
                                        value={newFinding.cwe}
                                        onChange={(e) => setNewFinding({ ...newFinding, cwe: e.target.value })}
                                        className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-300 font-medium block mb-1">
                                        CVSS Balı (0.0 - 10.0)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max="10"
                                        value={newFinding.cvssScore}
                                        onChange={(e) => setNewFinding({ ...newFinding, cvssScore: e.target.value })}
                                        className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan"
                                    />
                                </div>
                            </div>

                            {/* Severity və Status */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-300 font-medium block mb-1">
                                        Təhlükə Dərəcəsi (Severity)
                                    </label>
                                    <select
                                        value={newFinding.severity}
                                        onChange={(e) => setNewFinding({ ...newFinding, severity: e.target.value })}
                                        className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="CRITICAL">CRITICAL (Kritik)</option>
                                        <option value="HIGH">HIGH (Yüksək)</option>
                                        <option value="MEDIUM">MEDIUM (Orta)</option>
                                        <option value="LOW">LOW (Aşağı)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-300 font-medium block mb-1">
                                        İlkin Status
                                    </label>
                                    <select
                                        value={newFinding.status}
                                        onChange={(e) => setNewFinding({ ...newFinding, status: e.target.value })}
                                        className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="OPEN">OPEN (Açıq)</option>
                                        <option value="IN_PROGRESS">IN_PROGRESS (Həll edilir)</option>
                                        <option value="FIXED">FIXED (Bağlandı)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-soc-border">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-soc-cardDark border border-soc-border text-xs text-gray-400 hover:text-white cursor-pointer"
                                >
                                    Ləğv et
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="px-4 py-2 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-soc-cyan/20 cursor-pointer"
                                >
                                    {creating ? (
                                        <>
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            Yaradılır...
                                        </>
                                    ) : (
                                        "Zəifliyi Qeyd Et"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};
