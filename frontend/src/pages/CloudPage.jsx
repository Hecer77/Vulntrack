import React, { useState, useEffect } from "react";
import {
    Cloud,
    Plus,
    Search,
    Filter,
    Server,
    Database,
    ShieldAlert,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Layers,
    Globe,
    Cpu,
    X,
    Check
} from "lucide-react";
import { cloudApi } from "../services/api";

export const CloudPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterProvider, setFilterProvider] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [showModal, setShowModal] = useState(false);
    const [notification, setNotification] = useState(null);

    // Form Sahələri
    const [formName, setFormName] = useState("");
    const [formProvider, setFormProvider] = useState("AWS");
    const [formType, setFormType] = useState("S3 Bucket");
    const [formRegion, setFormRegion] = useState("eu-central-1");
    const [formRisk, setFormRisk] = useState("CLEAN");
    const [formIssue, setFormIssue] = useState("No misconfigurations detected");

    // Bulud Provayderləri İcmalı
    const initialProviders = [
        {
            name: "Amazon Web Services",
            code: "AWS",
            resources: 42,
            healthy: 38,
            issues: 4,
            regions: ["us-east-1", "eu-central-1"],
            color: "text-amber-400",
            borderColor: "hover:border-amber-400/40",
        },
        {
            name: "Microsoft Azure",
            code: "AZURE",
            resources: 28,
            healthy: 26,
            issues: 2,
            regions: ["westeurope", "northeurope"],
            color: "text-soc-cyan",
            borderColor: "hover:border-soc-cyan/40",
        },
        {
            name: "Google Cloud Platform",
            code: "GCP",
            resources: 14,
            healthy: 14,
            issues: 0,
            regions: ["europe-west3"],
            color: "text-soc-emerald",
            borderColor: "hover:border-soc-emerald/40",
        },
    ];

    // İzlənilən Bulud Aktivləri
    const initialAssets = [
        {
            id: "AWS-S3-01",
            name: "fintech-customer-kyc-documents",
            type: "S3 Bucket",
            provider: "AWS",
            region: "eu-central-1",
            risk: "CRITICAL",
            issue: "Public Read Access Enabled (CWE-732)",
            status: "ACTION_REQUIRED",
            lastCheck: "10 dəq əvvəl",
        },
        {
            id: "AZ-VM-04",
            name: "prod-auth-microservice-vm",
            type: "Virtual Machine",
            provider: "AZURE",
            region: "westeurope",
            risk: "HIGH",
            issue: "Port 22 (SSH) open to 0.0.0.0/0",
            status: "ACTION_REQUIRED",
            lastCheck: "25 dəq əvvəl",
        },
        {
            id: "AWS-RDS-02",
            name: "core-banking-primary-postgres",
            type: "Relational DB",
            provider: "AWS",
            region: "eu-central-1",
            risk: "LOW",
            issue: "Automated backup retention < 7 days",
            status: "WARNING",
            lastCheck: "1 saat əvvəl",
        },
        {
            id: "GCP-K8S-01",
            name: "gke-production-cluster-prod",
            type: "Kubernetes (GKE)",
            provider: "GCP",
            region: "europe-west3",
            risk: "CLEAN",
            issue: "No misconfigurations detected",
            status: "COMPLIANT",
            lastCheck: "30 dəq əvvəl",
        },
    ];

    const [cloudAssets, setCloudAssets] = useState(initialAssets);
    const [cloudProviders, setCloudProviders] = useState(initialProviders);

    // Backend-dən aktivləri yükləmək
    useEffect(() => {
        const fetchAssets = async () => {
            try {
                if (cloudApi && cloudApi.getAll) {
                    const data = await cloudApi.getAll();
                    if (data && Array.isArray(data) && data.length > 0) {
                        setCloudAssets(data.map(item => ({
                            id: item.assetId || `AST-${item.id}`,
                            dbId: item.id,
                            name: item.name,
                            type: item.type,
                            provider: item.provider,
                            region: item.region,
                            risk: item.risk,
                            issue: item.issue,
                            status: item.status,
                            lastCheck: item.lastCheck || "İndicə",
                        })));
                    }
                }
            } catch (err) {
                console.warn("Bulud aktivləri backend-dən yüklənmədi (fallback data istifadə olunur):", err);
            }
        };

        fetchAssets();
    }, []);

    // Bildirişin avtomatik bağlanması
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const getRiskBadge = (risk) => {
        switch (risk) {
            case "CRITICAL":
                return "bg-soc-rose/15 text-soc-rose border-soc-rose/30";
            case "HIGH":
                return "bg-orange-500/15 text-orange-400 border-orange-500/30";
            case "LOW":
                return "bg-soc-cyan/15 text-soc-cyan border-soc-cyan/30";
            case "CLEAN":
                return "bg-soc-emerald/15 text-soc-emerald border-soc-emerald/30";
            default:
                return "bg-gray-500/15 text-gray-400 border-gray-500/30";
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "COMPLIANT":
                return (
                    <span className="flex items-center gap-1 text-soc-emerald text-xs font-mono font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Təhlükəsiz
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
                        <AlertTriangle className="w-3.5 h-3.5" /> Dərhal Bağla
                    </span>
                );
            default:
                return status;
        }
    };

    const handleCreateAsset = async (e) => {
        e.preventDefault();
        if (!formName.trim()) return;

        const newId = `${formProvider}-${formType.substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;
        const statusMap = {
            CRITICAL: "ACTION_REQUIRED",
            HIGH: "ACTION_REQUIRED",
            LOW: "WARNING",
            CLEAN: "COMPLIANT"
        };

        const newAsset = {
            id: newId,
            name: formName.trim(),
            type: formType,
            provider: formProvider,
            region: formRegion,
            risk: formRisk,
            issue: formIssue || "Konfiqurasiya yoxlanışı tamamlandı",
            status: statusMap[formRisk] || "COMPLIANT",
            lastCheck: "İndicə",
        };

        try {
            if (cloudApi && cloudApi.create) {
                await cloudApi.create(newAsset).catch((err) => {
                    console.warn("Backend API bağlantısı mövcud deyil, yerli yaddaşa əlavə olunur:", err);
                });
            }
        } catch (err) {
            console.warn(err);
        }

        setCloudAssets((prev) => [newAsset, ...prev]);
        setCloudProviders((prev) =>
            prev.map((p) => {
                if (p.code === formProvider) {
                    return {
                        ...p,
                        resources: p.resources + 1,
                        healthy: formRisk === "CLEAN" ? p.healthy + 1 : p.healthy,
                        issues: formRisk !== "CLEAN" ? p.issues + 1 : p.issues,
                    };
                }
                return p;
            })
        );

        setShowModal(false);
        setFormName("");
        setNotification({
            type: "success",
            message: `"${newAsset.name}" bulud hesabı uğurla bağlandı və analizə daxil edildi!`
        });
    };

    const filteredAssets = cloudAssets.filter((a) => {
        const matchesSearch =
            a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.issue.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesProvider =
            filterProvider === "all" || a.provider === filterProvider;
        const matchesStatus =
            filterStatus === "all" || a.status === filterStatus;
        return matchesSearch && matchesProvider && matchesStatus;
    });

    const totalResources = cloudProviders.reduce((acc, p) => acc + p.resources, 0);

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
                            <Cloud className="w-6 h-6 text-soc-cyan" />
                            Bulud Resursları &amp; Təhlükəsizliyi (CSPM)
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan text-xs font-mono">
                            {totalResources} Aktiv Resurs
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        AWS, Azure və GCP infrastrukturundakı konfiqurasiya xətaları və açıq giriş nöqtələri
                    </p>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs tracking-wide transition-all shadow-lg shadow-soc-cyan/20 cursor-pointer"
                >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    Yeni Bulud Hesabı Bağla
                </button>
            </div>

            {/* 2. BULUD PROVAYDERLƏRİ KARTLARI */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cloudProviders.map((p, i) => (
                    <div
                        key={i}
                        className={`bg-soc-card/80 border border-soc-border ${p.borderColor} rounded-2xl p-5 flex flex-col justify-between transition-all group shadow-xl`}
                    >
                        <div>
                            <div className="flex items-center justify-between">
                                <h3 className={`font-bold font-mono text-base ${p.color}`}>
                                    {p.name}
                                </h3>
                                <span className="px-2 py-0.5 rounded bg-soc-cardDark border border-soc-border text-[10px] font-mono text-gray-400">
                                    {p.code}
                                </span>
                            </div>

                            <div className="mt-4 flex items-baseline justify-between">
                                <div>
                                    <span className="text-2xl font-bold font-mono text-white">
                                        {p.resources}
                                    </span>
                                    <span className="text-xs text-gray-400 ml-1.5">Resurs</span>
                                </div>
                                <span className={`text-xs font-mono font-bold ${p.issues > 0 ? "text-soc-rose" : "text-soc-emerald"}`}>
                                    {p.issues > 0 ? `${p.issues} Konfiqurasiya Xətası` : "Tam Təhlükəsiz"}
                                </span>
                            </div>

                            <div className="w-full h-1.5 bg-soc-cardDark rounded-full overflow-hidden border border-soc-border mt-3">
                                <div
                                    className="h-full bg-soc-emerald rounded-full transition-all duration-500"
                                    style={{ width: `${p.resources > 0 ? (p.healthy / p.resources) * 100 : 100}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-soc-border/60 flex items-center justify-between text-[11px] text-gray-400 font-mono">
                            <span>Regionlar: {p.regions.join(", ")}</span>
                            <span className="text-soc-cyan">Canlı</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* 3. AXTARIŞ VƏ FİLTRLƏR (Provayder + Status) */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-soc-card/70 border border-soc-border rounded-2xl p-3">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Aktiv adı, ID, tip və ya problem üzrə axtar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 transition-colors"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Provayder Filteri */}
                    <div className="flex items-center gap-1.5 bg-soc-cardDark/80 p-1 rounded-xl border border-soc-border">
                        <span className="text-[11px] font-mono text-gray-400 px-2 flex items-center gap-1">
                            <Filter className="w-3 h-3 text-soc-cyan" /> Provayder:
                        </span>
                        {[
                            { id: "all", label: "Hamısı" },
                            { id: "AWS", label: "AWS" },
                            { id: "AZURE", label: "Azure" },
                            { id: "GCP", label: "GCP" }
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setFilterProvider(f.id)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                                    filterProvider === f.id
                                        ? "bg-soc-cyan text-soc-bg font-bold shadow-md shadow-soc-cyan/20"
                                        : "text-gray-400 hover:text-gray-200"
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {/* Status Filteri */}
                    <div className="flex items-center gap-1.5 bg-soc-cardDark/80 p-1 rounded-xl border border-soc-border">
                        <span className="text-[11px] font-mono text-gray-400 px-2">Status:</span>
                        {[
                            { id: "all", label: "Hamısı" },
                            { id: "COMPLIANT", label: "Təhlükəsiz" },
                            { id: "WARNING", label: "Nəzarətdə" },
                            { id: "ACTION_REQUIRED", label: "Kritik" }
                        ].map((s) => (
                            <button
                                key={s.id}
                                onClick={() => setFilterStatus(s.id)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                                    filterStatus === s.id
                                        ? "bg-soc-emerald text-soc-bg font-bold shadow-md shadow-soc-emerald/20"
                                        : "text-gray-400 hover:text-gray-200"
                                }`}
                            >
                                {s.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* 4. BULUD AKTİVLƏRİ CƏDVƏLİ */}
            <div className="bg-soc-card/70 border border-soc-border rounded-2xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="border-b border-soc-border bg-soc-cardDark/80 text-[11px] text-gray-400 uppercase tracking-wider font-mono">
                        <th className="p-4">Aktiv Adı &amp; ID</th>
                        <th className="p-4">Tip</th>
                        <th className="p-4">Provayder &amp; Region</th>
                        <th className="p-4">Risk Dərəcəsi</th>
                        <th className="p-4">Konfiqurasiya Boşluğu</th>
                        <th className="p-4 text-right">Status</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-soc-border/60 text-xs font-sans">
                    {filteredAssets.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="p-8 text-center text-gray-400 font-mono">
                                Axtarış kriteriyalarına uyğun heç bir bulud aktivi tapılmadı.
                            </td>
                        </tr>
                    ) : (
                        filteredAssets.map((a) => (
                            <tr
                                key={a.id}
                                className="hover:bg-soc-cardDark/50 transition-colors group"
                            >
                                <td className="p-4">
                                    <div className="font-semibold text-white group-hover:text-soc-cyan transition-colors">
                                        {a.name}
                                    </div>
                                    <div className="text-[11px] font-mono text-gray-500 mt-0.5">
                                        {a.id}
                                    </div>
                                </td>
                                <td className="p-4 text-gray-300 font-mono">{a.type}</td>
                                <td className="p-4">
                                    <span className="font-mono font-bold text-white block">
                                        {a.provider}
                                    </span>
                                    <span className="text-[11px] font-mono text-gray-500">
                                        {a.region}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <span
                                        className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-bold ${getRiskBadge(
                                            a.risk
                                        )}`}
                                    >
                                        {a.risk}
                                    </span>
                                </td>
                                <td className="p-4 text-gray-300 max-w-xs truncate">
                                    {a.issue}
                                </td>
                                <td className="p-4 text-right">
                                    {getStatusBadge(a.status)}
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            {/* 5. YENİ BULUD HESABI / AKTİV MODALI */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-soc-card border border-soc-cyan/40 rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-soc-border pb-3">
                            <h2 className="text-base font-bold text-white flex items-center gap-2">
                                <Cloud className="w-5 h-5 text-soc-cyan" />
                                Yeni Bulud Hesabı / Aktiv Bağla
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateAsset} className="flex flex-col gap-4 text-xs font-sans">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Resurs / Aktiv Adı</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="məs: prod-payment-gateway-s3"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    className="bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-soc-cyan transition-colors"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Provayder</label>
                                    <select
                                        value={formProvider}
                                        onChange={(e) => setFormProvider(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="AWS">AWS</option>
                                        <option value="AZURE">Microsoft Azure</option>
                                        <option value="GCP">Google Cloud (GCP)</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Resurs Tipi</label>
                                    <select
                                        value={formType}
                                        onChange={(e) => setFormType(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="S3 Bucket">S3 Bucket</option>
                                        <option value="Virtual Machine">Virtual Machine</option>
                                        <option value="Relational DB">Relational DB</option>
                                        <option value="Kubernetes (GKE/EKS)">Kubernetes Cluster</option>
                                        <option value="IAM Role/Policy">IAM Policy</option>
                                        <option value="Load Balancer">Load Balancer</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Region</label>
                                    <input
                                        type="text"
                                        placeholder="eu-central-1"
                                        value={formRegion}
                                        onChange={(e) => setFormRegion(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Risk Vəziyyəti</label>
                                    <select
                                        value={formRisk}
                                        onChange={(e) => setFormRisk(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="CLEAN">CLEAN (Təhlükəsiz)</option>
                                        <option value="LOW">LOW (Aşağı)</option>
                                        <option value="HIGH">HIGH (Yüksək)</option>
                                        <option value="CRITICAL">CRITICAL (Kritik)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Aşkar Edilən Problem / Qeyd</label>
                                <input
                                    type="text"
                                    placeholder="məs: No misconfigurations detected"
                                    value={formIssue}
                                    onChange={(e) => setFormIssue(e.target.value)}
                                    className="bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                />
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
                                    className="px-5 py-2 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold font-mono transition-all shadow-md shadow-soc-cyan/20"
                                >
                                    Bağla və Skran et
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default CloudPage;
