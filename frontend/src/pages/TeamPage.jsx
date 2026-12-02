import React, { useState, useEffect } from "react";
import {
    Users,
    UserPlus,
    Search,
    Filter,
    Shield,
    Mail,
    KeyRound,
    CheckCircle2,
    Clock,
    MoreVertical,
    Activity,
    Award,
    X,
    Check,
    Trash2
} from "lucide-react";
import { teamApi } from "../services/api";

export const TeamPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [showModal, setShowModal] = useState(false);
    const [notification, setNotification] = useState(null);

    // Form sahələri
    const [formName, setFormName] = useState("");
    const [formRole, setFormRole] = useState("Junior Pentester");
    const [formDept, setFormDept] = useState("Offensive Security");
    const [formEmail, setFormEmail] = useState("");
    const [formClearance, setFormClearance] = useState("LEVEL 1 (INTERNAL)");
    const [formCerts, setFormCerts] = useState("CEH, eJPT");
    const [formStatus, setFormStatus] = useState("ONLINE");

    const initialTeam = [
        {
            id: "USR-001",
            dbId: 1,
            name: "Elvin Məmmədov",
            role: "Lead Security Architect",
            dept: "AppSec Lead",
            email: "elvin.m@fintech.az",
            clearance: "LEVEL 3 (TOP SECRET)",
            activeProjects: 4,
            status: "ONLINE",
            certs: ["CISSP", "OSCP"],
            avatarColor: "from-cyan-500 to-blue-600",
        },
        {
            id: "USR-002",
            dbId: 2,
            name: "Aysel Qasımova",
            role: "Senior Pentester (Red Team)",
            dept: "Offensive Security",
            email: "aysel.q@fintech.az",
            clearance: "LEVEL 2 (CONFIDENTIAL)",
            activeProjects: 2,
            status: "ONLINE",
            certs: ["OSWE", "CEH"],
            avatarColor: "from-rose-500 to-pink-600",
        },
        {
            id: "USR-003",
            dbId: 3,
            name: "Rauf Həsənov",
            role: "SOC Incident Responder (Blue Team)",
            dept: "Threat Detection",
            email: "rauf.h@fintech.az",
            clearance: "LEVEL 2 (CONFIDENTIAL)",
            activeProjects: 3,
            status: "ON_DUTY",
            certs: ["GCIH", "CySA+"],
            avatarColor: "from-emerald-500 to-teal-600",
        },
        {
            id: "USR-004",
            dbId: 4,
            name: "Murad Əliyev",
            role: "Cloud Security Specialist",
            dept: "DevSecOps",
            email: "murad.a@fintech.az",
            clearance: "LEVEL 1 (INTERNAL)",
            activeProjects: 1,
            status: "OFFLINE",
            certs: ["AWS Security", "CKA"],
            avatarColor: "from-amber-500 to-orange-600",
        },
    ];

    const [teamMembers, setTeamMembers] = useState(initialTeam);

    // Backend-dən komanda üzvlərini çəkmək
    useEffect(() => {
        const fetchTeam = async () => {
            try {
                if (teamApi && teamApi.getAll) {
                    const data = await teamApi.getAll();
                    if (data && Array.isArray(data) && data.length > 0) {
                        setTeamMembers(data.map(m => ({
                            id: m.memberCode || `USR-${m.id}`,
                            dbId: m.id,
                            name: m.name,
                            role: m.role,
                            dept: m.dept,
                            email: m.email,
                            clearance: m.clearance,
                            activeProjects: m.activeProjects || 0,
                            status: m.status,
                            certs: Array.isArray(m.certs) ? m.certs : (m.certs ? m.certs.split(", ") : []),
                            avatarColor: m.avatarColor || "from-cyan-500 to-blue-600",
                        })));
                    }
                }
            } catch (err) {
                console.warn("Komanda üzvləri backend-dən yüklənmədi (fallback data istifadə olunur):", err);
            }
        };

        fetchTeam();
    }, []);

    // Bildirişin avtomatik bağlanması
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "ONLINE":
                return (
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-soc-emerald/10 border border-soc-emerald/30 text-soc-emerald text-[10px] font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-soc-emerald animate-pulse"></span>
                        Aktiv / Onlayn
                    </span>
                );
            case "ON_DUTY":
                return (
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan text-[10px] font-mono">
                        <Activity className="w-3 h-3 text-soc-cyan animate-pulse" />
                        Növbədə (SOC)
                    </span>
                );
            case "OFFLINE":
                return (
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gray-500/10 border border-gray-500/30 text-gray-400 text-[10px] font-mono">
                        <Clock className="w-3.5 h-3.5" /> Qeyri-Aktiv
                    </span>
                );
            default:
                return status;
        }
    };

    const handleCreateMember = async (e) => {
        e.preventDefault();
        if (!formName.trim() || !formEmail.trim()) return;

        const certsList = formCerts.split(",").map(c => c.trim()).filter(Boolean);
        const newCode = `USR-${Math.floor(100 + Math.random() * 900)}`;

        const newMember = {
            memberCode: newCode,
            name: formName.trim(),
            role: formRole,
            dept: formDept,
            email: formEmail.trim(),
            clearance: formClearance,
            activeProjects: 1,
            status: formStatus,
            certs: formCerts,
        };

        try {
            if (teamApi && teamApi.create) {
                const response = await teamApi.create(newMember);
                if (response && response.id) {
                    newMember.dbId = response.id;
                    if (response.memberCode) newMember.id = response.memberCode;
                }
            }
        } catch (err) {
            console.warn("Backend API bağlantısı mövcud deyil, yerli yaddaşa əlavə olunur:", err);
        }

        setTeamMembers(prev => [
            {
                ...newMember,
                id: newMember.memberCode || newCode,
                certs: certsList,
                avatarColor: "from-purple-500 to-indigo-600",
            },
            ...prev
        ]);

        setShowModal(false);
        setFormName("");
        setFormEmail("");
        setNotification({
            type: "success",
            message: `"${newMember.name}" uğurla komandaya əlavə edildi!`
        });
    };

    const handleDeleteMember = async (dbId, id) => {
        if (!window.confirm("Bu mütəxəssisi komandadan silmək istədiyinizdən əminsiniz?")) return;

        try {
            if (teamApi && teamApi.delete && dbId) {
                await teamApi.delete(dbId);
            }
        } catch (err) {
            console.warn("Silmə zamanı xəta baş verdi:", err);
        }

        setTeamMembers(prev => prev.filter(m => m.dbId !== dbId && m.id !== id));
        setNotification({
            type: "info",
            message: "Mütəxəssis komandadan çıxarıldı."
        });
    };

    const filteredTeam = teamMembers.filter((m) => {
        const matchesSearch =
            m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole =
            filterRole === "all" || m.dept.toLowerCase().includes(filterRole.toLowerCase());
        return matchesSearch && matchesRole;
    });

    const onlineCount = teamMembers.filter(m => m.status === "ONLINE" || m.status === "ON_DUTY").length;
    const redTeamCount = teamMembers.filter(m => m.dept.toLowerCase().includes("offensive") || m.role.toLowerCase().includes("pentester")).length;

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
                            <Users className="w-6 h-6 text-soc-cyan" />
                            Kibertəhlükəsizlik Komandası &amp; İcazələr
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full bg-soc-emerald/10 border border-soc-emerald/30 text-soc-emerald text-xs font-mono">
                            {teamMembers.length} Mütəxəssis Təyin Edilib
                        </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                        SOC əməliyyat mərkəzinin üzvləri, Pentest mühəndisləri və sistem imtiyaz dərəcələri
                    </p>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold text-xs tracking-wide transition-all shadow-lg shadow-soc-cyan/20 cursor-pointer"
                >
                    <UserPlus className="w-4 h-4 stroke-[3]" />
                    Yeni Mütəxəssis Dəvət Et
                </button>
            </div>

            {/* 2. STATİSTİKA XÜLASƏSİ */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                    { label: "Cəmi Komanda Üzvləri", value: teamMembers.length.toString(), change: "Aktiv Ştat", color: "text-soc-cyan" },
                    { label: "Canlı Növbədə Olanlar", value: onlineCount.toString(), change: "24/7 Monitorinq", color: "text-soc-emerald" },
                    { label: "Offensive (Red Team)", value: redTeamCount.toString(), change: "Aktiv Sınaqlar", color: "text-soc-rose" },
                    { label: "2FA / MFA Təsdiqi", value: "100%", change: "Məcburi Siyasət", color: "text-soc-amber" },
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

            {/* 3. AXTARIŞ VƏ FİLTİR BARI */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-soc-card/70 border border-soc-border rounded-2xl p-3">
                <div className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Mütəxəssis adı, vəzifə və ya email axtar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-soc-bg/80 border border-soc-border rounded-xl pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-soc-cyan/50 transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter className="w-4 h-4 text-gray-400" />
                    {[
                        { id: "all", label: "Hamısı" },
                        { id: "appsec", label: "AppSec" },
                        { id: "offensive", label: "Red Team" },
                        { id: "threat", label: "Blue Team" },
                        { id: "devsecops", label: "DevSecOps" }
                    ].map((f) => (
                        <button
                            key={f.id}
                            onClick={() => setFilterRole(f.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
                                filterRole === f.id
                                    ? "bg-soc-cyan text-soc-bg font-bold shadow-md shadow-soc-cyan/20"
                                    : "bg-soc-cardDark border border-soc-border text-gray-400 hover:text-gray-200"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 4. KOMANDA ÜZVLƏRİNİN KARTLARI (GRID) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredTeam.map((m) => (
                    <div
                        key={m.id}
                        className="bg-soc-card/80 border border-soc-border hover:border-soc-cyan/40 rounded-2xl p-5 flex flex-col justify-between transition-all group shadow-xl hover:shadow-soc-cyan/5"
                    >
                        <div>
                            {/* Kartın Yuxarısı: Avatar, Ad və Vəzifə */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${m.avatarColor} p-0.5 shadow-lg`}>
                                        <div className="w-full h-full bg-soc-cardDark rounded-[14px] flex items-center justify-center font-bold font-mono text-white text-base">
                                            {m.name.split(" ").map(n => n[0]).join("")}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white text-sm group-hover:text-soc-cyan transition-colors">
                                            {m.name}
                                        </h3>
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            {m.role} • <span className="text-gray-500">{m.dept}</span>
                                        </div>
                                    </div>
                                </div>
                                {getStatusBadge(m.status)}
                            </div>

                            {/* İcazə Dərəcəsi & Email */}
                            <div className="mt-4 pt-3 border-t border-soc-border/60 flex items-center justify-between text-xs">
                                <span className="text-gray-400 flex items-center gap-1.5 font-mono">
                                    <Mail className="w-3.5 h-3.5 text-gray-500" />
                                    {m.email}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-soc-cardDark border border-soc-border text-[10px] font-mono text-soc-cyan font-semibold">
                                    {m.clearance}
                                </span>
                            </div>

                            {/* Sertifikatlar */}
                            <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                                <Award className="w-3.5 h-3.5 text-soc-amber" />
                                {m.certs && m.certs.map((c, i) => (
                                    <span
                                        key={i}
                                        className="px-2 py-0.5 rounded bg-soc-cardDark/90 border border-soc-border text-[10px] font-mono text-gray-300"
                                    >
                                        {c}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Kartın Aşağısı: Aktiv layihələr və Silmə */}
                        <div className="flex items-center justify-between mt-5 pt-3 border-t border-soc-border/60 text-[11px] text-gray-400">
                            <span className="font-mono flex items-center gap-1">
                                <KeyRound className="w-3.5 h-3.5 text-soc-cyan" />
                                {m.activeProjects} Layihəyə Giriş İcazəsi
                            </span>
                            <button
                                onClick={() => handleDeleteMember(m.dbId, m.id)}
                                title="Mütəxəssisi sil"
                                className="p-1.5 rounded-lg bg-soc-cardDark border border-soc-border hover:border-soc-rose text-gray-400 hover:text-soc-rose transition-all cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>

                    </div>
                ))}
            </div>

            {/* 5. YENİ MÜTƏXƏSSİS DƏVƏT MODALI */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-soc-card border border-soc-cyan/40 rounded-2xl w-full max-w-md shadow-2xl p-6 flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-soc-border pb-3">
                            <h2 className="text-base font-bold text-white flex items-center gap-2">
                                <UserPlus className="w-5 h-5 text-soc-cyan" />
                                Yeni Təhlükəsizlik Mütəxəssisi Dəvət Et
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateMember} className="flex flex-col gap-4 text-xs font-sans">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Ad və Soyad</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="məs: Tural Quliyev"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    className="bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-soc-cyan transition-colors"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Email Ünvanı</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="tural.q@fintech.az"
                                    value={formEmail}
                                    onChange={(e) => setFormEmail(e.target.value)}
                                    className="bg-soc-bg border border-soc-border rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-soc-cyan transition-colors"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Vəzifə / Rol</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="SOC Analyst"
                                        value={formRole}
                                        onChange={(e) => setFormRole(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Departament</label>
                                    <select
                                        value={formDept}
                                        onChange={(e) => setFormDept(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="Offensive Security">Offensive (Red Team)</option>
                                        <option value="Threat Detection">Threat (Blue Team)</option>
                                        <option value="AppSec Lead">AppSec</option>
                                        <option value="DevSecOps">DevSecOps</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">İcazə Dərəcəsi</label>
                                    <select
                                        value={formClearance}
                                        onChange={(e) => setFormClearance(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="LEVEL 1 (INTERNAL)">LEVEL 1 (Daxili)</option>
                                        <option value="LEVEL 2 (CONFIDENTIAL)">LEVEL 2 (Məxfi)</option>
                                        <option value="LEVEL 3 (TOP SECRET)">LEVEL 3 (Tam Məxfi)</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-gray-300 font-mono text-[11px]">Status</label>
                                    <select
                                        value={formStatus}
                                        onChange={(e) => setFormStatus(e.target.value)}
                                        className="bg-soc-bg border border-soc-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-soc-cyan"
                                    >
                                        <option value="ONLINE">Aktiv / Onlayn</option>
                                        <option value="ON_DUTY">Növbədə (SOC)</option>
                                        <option value="OFFLINE">Qeyri-Aktiv</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-gray-300 font-mono text-[11px]">Sertifikatlar (Vergüllə ayırın)</label>
                                <input
                                    type="text"
                                    placeholder="məs: CISSP, OSCP, CEH"
                                    value={formCerts}
                                    onChange={(e) => setFormCerts(e.target.value)}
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
                                    className="px-5 py-2 rounded-xl bg-soc-cyan hover:bg-cyan-400 text-soc-bg font-bold font-mono transition-all shadow-md shadow-soc-cyan/20 cursor-pointer"
                                >
                                    Dəvət Göndər və Qeyd Et
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default TeamPage;
