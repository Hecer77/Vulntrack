import React, { useState, useEffect } from "react";
import { projectApi, findingApi } from "../services/api";
import {
    Database,
    Plus,
    Search,
    Filter,
    Globe,
    Server,
    Smartphone,
    ExternalLink,
    ShieldAlert,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Layers,
    X,
    Loader2,
    Trash2,
    ShieldCheck,
    ChevronRight,
    ArrowUpRight
} from "lucide-react";

// İlkin Nümunə Layihələr (Backend qoşulmadıqda və ya boş olduqda fallback üçün)
const defaultProjects = [
    {
        id: "PRJ-01",
        name: "Core Banking API & Gateway",
        target: "https://api.fintech.az",
        type: "Web API",
        status: "TESTING",
        icon: Server,
        healthScore: 68,
        vulns: { critical: 2, high: 4, medium: 7, low: 3 },
        lastScan: "2 saat əvvəl",
        lead: "SOC Team Alpha",
    },
    {
        id: "PRJ-02",
        name: "Customer Web Portal",
        target: "https://portal.fintech.az",
        type: "Web App",
        icon: Globe,
        status: "ACTIVE",
        healthScore: 84,
        vulns: { critical: 0, high: 2, medium: 5, low: 8 },
        lastScan: "5 saat əvvəl",
        lead: "Pentest RedTeam",
    },
    {
        id: "PRJ-03",
        name: "Mobile Banking Backend",
        target: "https://api-mobile.fintech.internal",
        type: "Mobile API",
        icon: Smartphone,
        status: "ACTIVE",
        healthScore: 92,
        vulns: { critical: 0, high: 1, medium: 2, low: 4 },
        lastScan: "1 gün əvvəl",
        lead: "SecOps Lead",
    },
    {
        id: "PRJ-04",
        name: "Cloud DMZ Infrastructure",
        target: "10.240.0.0/16 (Azure East)",
        type: "Infrastructure",
        icon: Layers,
        status: "RESOLVED",
        healthScore: 98,
        vulns: { critical: 0, high: 0, medium: 1, low: 2 },
        lastScan: "Dünən",
        lead: "Cloud Sec Engineer",
    },
];

export const ProjectsPage = ({ onNavigateToThreats }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [projectList, setProjectList] = useState(defaultProjects);
    const [loading, setLoading] = useState(true);

    // Yeni Layihə Yaratma Modalı üçün State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newProjectName, setNewProjectName] = useState("");
    const [newProjectTarget, setNewProjectTarget] = useState("");
    const [creating, setCreating] = useState(false);

    // Detal Modalı üçün State
    const [selectedProject, setSelectedProject] = useState(null);
    const [projectFindings, setProjectFindings] = useState([]);
    const [loadingFindings, setLoadingFindings] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // 1. Backend-dən Real Layihələri Çəkmək
    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = () => {
        setLoading(true);
        projectApi.getAll()
            .then(data => {
                if (data && Array.isArray(data) && data.length > 0) {
                    setProjectList(data);
                }
            })
            .catch(error => {
                console.warn("Backend-ə qoşulmaq olmadı, nümunə data istifadə olunur:", error);
            })
            .finally(() => setLoading(false));
    };

    // 2. Yeni Layihə Əlavə Etmək (Real Backend POST /api/projects)
    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (!newProjectName.trim() || !newProjectTarget.trim()) return;

        setCreating(true);
        try {
            const created = await projectApi.create({
                name: newProjectName,
                target: newProjectTarget
            });
            setProjectList(prev => [created, ...prev]);
            setIsModalOpen(false);
            setNewProjectName("");
            setNewProjectTarget("");
        } catch (err) {
            alert(`Layihə yaradılarkən xəta: ${err.message}`);
        } finally {
            setCreating(false);
        }
    };

    // 3. Layihə Detalını Açmaq (Həmin ox düyməsinə basdıqda)
    const handleOpenProjectDetails = async (project) => {
        setSelectedProject(project);
        setProjectFindings([]);
        setLoadingFindings(true);

        try {
            // Əgər rəqəmsal ID-dirsə backend-dən bu layihənin zəifliklərini çəkək
            if (project.id && !isNaN(project.id)) {
                const findings = await findingApi.getByProject(project.id);
                setProjectFindings(Array.isArray(findings) ? findings : []);
            } else {
                // Mock nümunə zəifliklər
                setProjectFindings([
                    { id: 101, title: "SQL Injection in /api/v1/users", severity: "CRITICAL", cvssScore: 9.8, status: "OPEN" },
                    { id: 102, title: "Broken Object Level Authorization (BOLA)", severity: "HIGH", cvssScore: 8.2, status: "OPEN" },
                    { id: 103, title: "Missing HTTP Security Headers", severity: "LOW", cvssScore: 3.1, status: "RESOLVED" }
                ]);
            }
        } catch (err) {
            console.warn("Findings fetch error:", err);
            setProjectFindings([]);
        } finally {
            setLoadingFindings(false);
        }
    };

    // 4. Layihəni Silmək
    const handleDeleteProject = async (id) => {
        if (!window.confirm("Bu layihəni və ona bağlı bütün audit məlumatlarını silmək istədiyinizə əminsiniz?")) {
            return;
        }

        setDeleting(true);
        try {
            if (id && !isNaN(id)) {
                await projectApi.delete(id);
            }
            setProjectList(prev => prev.filter(p => p.id !== id));
            setSelectedProject(null);
        } catch (err) {
            alert("Silinərkən xəta: " + err.message);
        } finally {
            setDeleting(false);
        }
    };

    // 5. Hədəf URL-i Yeni Vərəqdə Açmaq
    const openTargetUrl = (target) => {
        if (!target) return;
        const url = target.startsWith("http://") || target.startsWith("https://") 
            ? target 
            : `https://${target}`;
        window.open(url, "_blank", "noopener,noreferrer");
    };

    const getStatusBadge = (status) => {
        const s = status || "ACTIVE";
        switch (s) {
            case "TESTING":
                return (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-soc-amber/10 border border-soc-amber/30 text-soc-amber text-[11px] font-mono">
                        <Clock className="w-3 h-3 animate-spin" /> Pentest Davam Edir
                    </span>
                );
            case "ACTIVE":
                return (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan text-[11px] font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-soc-cyan animate-pulse"></span>
                        Aktiv Monitorinq
                    </span>
                );
            case "RESOLVED":
                return (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-soc-emerald/10 border border-soc-emerald/30 text-soc-emerald text-[11px] font-mono">
                        <CheckCircle2 className="w-3 h-3" /> Təhlükəsiz
                    </span>
                );
            default:
                return (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan text-[11px] font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-soc-cyan animate-pulse"></span>
                        Aktiv
                    </span>
                );
        }
    };

    // Axtarış və Filtr Məntiqi
    const filteredProjects = projectList.filter((p) => {
        const matchesSearch =
            (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (p.target && p.target.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (p.lead && p.lead.toLowerCase().includes(searchTerm.toLowerCase()));

        if (filterStatus === "all") return matchesSearch;
        return matchesSearch && (p.status || "ACTIVE") === filterStatus;
    });

    return (
        <div className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6 font-sans">
            {/* 1. BAŞLIQ VƏ ƏMƏLİYYATLAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-soc-border/60 pb-5">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-xl md:text-2xl font-bold text-white tracking-wide">
                            Hədəf Sistemlər & Layihələr (Scope)
                        </h1>
                        {loading && (
                            <span className="flex items-center gap-1 text-[11px] font-mono text-soc-cyan">
                                <Loader2 className="w-3 h-3 animate-spin" /> Yenilənir...
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        Təhlükəsizlik auditinə cəlb edilmiş domenlər, API-lar və infrastruktur hədəfləri
                    </p>
                </div>

                {/* + Yeni Layihə Düyməsi */}
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs tracking-wide transition-all shadow-lg shadow-soc-cyan/20 cursor-pointer"
                >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    Yeni Layihə Əlavə Et
                </button>
            </div>

            {/* 2. STATİSTİKA KARTLARI */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                    { label: "Ümumi Hədəf Sistemlər", value: projectList.length, change: "Qeydiyyatda", color: "text-soc-cyan" },
                    { label: "Aktiv Pentest Mərhələsində", value: projectList.filter(p => p.status === 'TESTING').length, change: "İcra olunur", color: "text-soc-amber" },
                    { label: "Kritik Riskli Layihələr", value: projectList.filter(p => p.vulns?.critical > 0).length, change: "Təcili tədbir", color: "text-soc-rose" },
                    { label: "Orta Təhlükəsizlik İndeksi", value: "85%", change: "+4.2%", color: "text-soc-emerald" },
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

            {/* 3. AXTARIŞ VƏ STATUS FİLTRİ */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-soc-card/70 border border-soc-border rounded-2xl p-3">
                <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Layihə adı, domen, IP və ya komanda axtar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter className="w-4 h-4 text-gray-400" />
                    {[
                        { id: "all", label: "Hamısı" },
                        { id: "ACTIVE", label: "Aktivlər" },
                        { id: "TESTING", label: "Pentestdə" },
                        { id: "RESOLVED", label: "Həll Olunmuş" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setFilterStatus(tab.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                                filterStatus === tab.id
                                    ? "bg-soc-cyan/15 text-soc-cyan border border-soc-cyan/30"
                                    : "text-gray-400 hover:text-white"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 4. LAYİHƏLƏR ŞƏBƏKƏSİ (GRID CARDS) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredProjects.map((p) => {
                    const TypeIcon = p.icon || Server;
                    const health = p.healthScore ?? 85;
                    const vulns = p.vulns || { critical: 0, high: 0, medium: 0, low: 0 };
                    const lead = p.lead || "SOC Team";
                    const lastScan = p.lastScan || (p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "Yeni");

                    return (
                        <div
                            key={p.id}
                            className="bg-soc-card/80 border border-soc-border hover:border-soc-cyan/40 rounded-2xl p-5 flex flex-col justify-between transition-all group shadow-xl hover:shadow-soc-cyan/5"
                        >
                            <div>
                                {/* Kartın Yuxarısı: İkon, Ad və Status */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="p-3 rounded-xl bg-soc-cardDark border border-soc-border group-hover:border-soc-cyan/30 text-soc-cyan transition-all">
                                            <TypeIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white text-sm group-hover:text-soc-cyan transition-colors">
                                                {p.name}
                                            </h3>
                                            <div className="text-xs font-mono text-gray-400 mt-0.5">
                                                {p.target}
                                            </div>
                                        </div>
                                    </div>
                                    {getStatusBadge(p.status)}
                                </div>

                                {/* Təhlükəsizlik Sağlamlıq İndeksi Xətti */}
                                <div className="mt-5">
                                    <div className="flex items-center justify-between text-xs mb-1.5">
                                        <span className="text-gray-400">Təhlükəsizlik İndeksi</span>
                                        <span className="font-mono font-bold text-white">
                                            {health}%
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 bg-soc-cardDark rounded-full overflow-hidden border border-soc-border">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${
                                                health > 85
                                                    ? "bg-soc-emerald"
                                                    : health > 70
                                                        ? "bg-soc-amber"
                                                        : "bg-soc-rose"
                                            }`}
                                            style={{ width: `${health}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Zəiflik Sayğacları */}
                                <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-soc-border/60 text-center">
                                    <div className="bg-soc-cardDark/80 border border-soc-border rounded-xl p-2">
                                        <span className="text-[10px] text-gray-500 font-mono block">CRIT</span>
                                        <span className="text-xs font-mono font-bold text-soc-rose">
                                            {vulns.critical}
                                        </span>
                                    </div>
                                    <div className="bg-soc-cardDark/80 border border-soc-border rounded-xl p-2">
                                        <span className="text-[10px] text-gray-500 font-mono block">HIGH</span>
                                        <span className="text-xs font-mono font-bold text-orange-400">
                                            {vulns.high}
                                        </span>
                                    </div>
                                    <div className="bg-soc-cardDark/80 border border-soc-border rounded-xl p-2">
                                        <span className="text-[10px] text-gray-500 font-mono block">MED</span>
                                        <span className="text-xs font-mono font-bold text-soc-amber">
                                            {vulns.medium}
                                        </span>
                                    </div>
                                    <div className="bg-soc-cardDark/80 border border-soc-border rounded-xl p-2">
                                        <span className="text-[10px] text-gray-500 font-mono block">LOW</span>
                                        <span className="text-xs font-mono font-bold text-soc-cyan">
                                            {vulns.low}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Kartın Altı: Məsul şəxs, Skan tarixi və Ox İkonu */}
                            <div className="flex items-center justify-between mt-5 pt-3 border-t border-soc-border/60 text-[11px] text-gray-400">
                                <span className="font-mono">Məsul: {lead}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-500">Skan: {lastScan}</span>
                                    
                                    {/* HƏMİN OX DÜYMƏSİ: Detal Modalı Açır */}
                                    <button 
                                        onClick={() => handleOpenProjectDetails(p)}
                                        title="Layihə Təfərrüatları & Zəiflikləri"
                                        className="p-1.5 rounded-lg bg-soc-cardDark border border-soc-border hover:border-soc-cyan hover:bg-soc-card text-gray-400 hover:text-soc-cyan transition-all cursor-pointer shadow-sm active:scale-95 group/btn"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                    </button>
                                </div>
                            </div>

                        </div>
                    );
                })}
            </div>

            {/* 5. LAYİHƏ TƏFƏRRÜATLARI MODALI (Ox basıldıqda açılan pəncərə) */}
            {selectedProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in font-sans">
                    <div className="relative w-full max-w-2xl bg-soc-card border border-soc-cyan/40 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-soc-cyan/10 max-h-[90vh] flex flex-col">
                        
                        {/* Bağla düyməsi */}
                        <button
                            onClick={() => setSelectedProject(null)}
                            className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* Modalin Yuxarısı */}
                        <div className="flex items-start gap-4 mb-5 pb-4 border-b border-soc-border/60">
                            <div className="p-3.5 rounded-2xl bg-soc-cyan/15 border border-soc-cyan/40 text-soc-cyan">
                                <Server className="w-6 h-6" />
                            </div>
                            <div className="flex-1 pr-6">
                                <div className="flex items-center gap-2.5">
                                    <h2 className="text-lg font-bold text-white tracking-wide">
                                        {selectedProject.name}
                                    </h2>
                                    {getStatusBadge(selectedProject.status)}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-mono text-soc-cyan">
                                        {selectedProject.target}
                                    </span>
                                    <button
                                        onClick={() => openTargetUrl(selectedProject.target)}
                                        title="Hədəfi Brauzerdə Aç"
                                        className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                                    >
                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Əsas Detallar & Göstəricilər */}
                        <div className="grid grid-cols-3 gap-3 mb-5">
                            <div className="p-3 rounded-2xl bg-soc-cardDark border border-soc-border">
                                <span className="text-[10px] text-gray-500 font-mono uppercase block">Sistem ID</span>
                                <span className="text-xs font-bold font-mono text-gray-200">
                                    #{selectedProject.id}
                                </span>
                            </div>
                            <div className="p-3 rounded-2xl bg-soc-cardDark border border-soc-border">
                                <span className="text-[10px] text-gray-500 font-mono uppercase block">Məsul Komanda</span>
                                <span className="text-xs font-semibold text-gray-200 truncate block">
                                    {selectedProject.lead || "SOC SOC Team"}
                                </span>
                            </div>
                            <div className="p-3 rounded-2xl bg-soc-cardDark border border-soc-border">
                                <span className="text-[10px] text-gray-500 font-mono uppercase block">Təhlükəsizlik İndeksi</span>
                                <span className="text-xs font-bold font-mono text-soc-emerald">
                                    {selectedProject.healthScore ?? 85}%
                                </span>
                            </div>
                        </div>

                        {/* Bu Layihəyə Aid Zəifliklər Siyahısı */}
                        <div className="flex-1 overflow-y-auto mb-5 pr-1">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                    <ShieldAlert className="w-4 h-4 text-soc-amber" />
                                    Aşkar Edilmiş Zəifliklər (Findings)
                                </span>
                                <span className="text-[10px] font-mono text-gray-500">
                                    {projectFindings.length} Qeyd
                                </span>
                            </div>

                            {loadingFindings ? (
                                <div className="py-8 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-soc-cyan" />
                                    <span>Zəifliklər bazadan oxunur...</span>
                                </div>
                            ) : projectFindings.length === 0 ? (
                                <div className="py-8 text-center p-4 bg-soc-cardDark/50 rounded-2xl border border-soc-border">
                                    <ShieldCheck className="w-7 h-7 text-soc-emerald/70 mx-auto mb-1.5" />
                                    <p className="text-xs text-gray-300 font-medium">Heç bir kritik zəiflik tapılmadı!</p>
                                    <p className="text-[11px] text-gray-500 mt-0.5">Sistem standartlara uyğundur.</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {projectFindings.map((f) => (
                                        <div
                                            key={f.id}
                                            className="p-3 rounded-xl bg-soc-cardDark border border-soc-border flex items-center justify-between hover:border-soc-borderHover transition-colors"
                                        >
                                            <div className="flex-1 min-w-0 pr-3">
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                                        f.severity === "CRITICAL"
                                                            ? "bg-soc-rose/20 text-soc-rose border border-soc-rose/40"
                                                            : f.severity === "HIGH"
                                                                ? "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                                                                : "bg-soc-amber/20 text-soc-amber border border-soc-amber/40"
                                                    }`}>
                                                        {f.severity}
                                                    </span>
                                                    <span className="text-xs font-semibold text-gray-200 truncate">
                                                        {f.title}
                                                    </span>
                                                </div>
                                                <span className="text-[10px] font-mono text-gray-500 mt-1 block">
                                                    CVSS: {f.cvssScore || "N/A"} • Status: {f.status}
                                                </span>
                                            </div>
                                            <button 
                                                onClick={() => {
                                                    setSelectedProject(null);
                                                    if (onNavigateToThreats) onNavigateToThreats();
                                                }}
                                                className="p-1.5 rounded-lg bg-soc-card border border-soc-border hover:border-soc-cyan text-gray-400 hover:text-soc-cyan transition-all cursor-pointer shrink-0"
                                                title="Təhdid Detalına Keç"
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Modalin Alt Əməliyyat Paneli */}
                        <div className="pt-4 border-t border-soc-border/60 flex items-center justify-between">
                            <button
                                onClick={() => handleDeleteProject(selectedProject.id)}
                                disabled={deleting}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-soc-rose/15 border border-soc-rose/40 hover:bg-soc-rose text-soc-rose hover:text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{deleting ? "Silinir..." : "Layihəni Sil"}</span>
                            </button>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => openTargetUrl(selectedProject.target)}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-soc-cardDark border border-soc-border hover:border-soc-cyan text-xs text-gray-200 hover:text-white transition-all cursor-pointer"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Hədəfə Get</span>
                                </button>
                                <button
                                    onClick={() => setSelectedProject(null)}
                                    className="px-4 py-2 rounded-xl bg-soc-cyan text-soc-bg font-bold text-xs shadow-md shadow-soc-cyan/20 hover:opacity-90 transition-all cursor-pointer"
                                >
                                    Bağla
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* 6. YENİ LAYİHƏ ƏLAVƏ ETMƏ MODALI */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in font-sans">
                    <div className="bg-soc-card border border-soc-border rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute right-4 top-4 text-gray-400 hover:text-white cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Plus className="w-5 h-5 text-soc-cyan" />
                            Yeni Layihə Yarat
                        </h3>
                        <p className="text-xs text-gray-400 mt-1 mb-4">
                            Spring Boot backend-inə yeni hədəf sistem əlavə edin
                        </p>

                        <form onSubmit={handleCreateProject} className="flex flex-col gap-4">
                            <div>
                                <label className="text-xs text-gray-300 font-medium block mb-1">
                                    Layihə Adı
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="məs: E-Ticarət Ödəniş Sistemi"
                                    value={newProjectName}
                                    onChange={(e) => setNewProjectName(e.target.value)}
                                    className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-gray-300 font-medium block mb-1">
                                    Hədəf URL / Domen / IP
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="məs: https://pay.shop.az"
                                    value={newProjectTarget}
                                    onChange={(e) => setNewProjectTarget(e.target.value)}
                                    className="w-full bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 mt-2">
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
                                        "Yadda Saxla"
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
