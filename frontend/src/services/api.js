const BASE_URL = 'http://localhost:8081/api';

// Ümumi sorğu göndərən köməkçi funksiya (Avtomatik JWT Token əlavə edir)
async function request(endpoint, options = {}) {
    const token = localStorage.getItem("vulntrack_token");

    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || `Xəta baş verdi: ${response.status}`);
        }

        if (response.status === 204) return null;
        return await response.json();
    } catch (error) {
        console.error(`API Xətası [${endpoint}]:`, error);
        throw error;
    }
}

// 1. Autentifikasiya Xidmətləri
export const authApi = {
    login: async (email, password) => {
        const data = await request("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        if (data.token) {
            localStorage.setItem("vulntrack_token", data.token);
            localStorage.setItem("vulntrack_user", JSON.stringify(data));
        }
        return data;
    },
    register: async (email, password) => {
        return await request("/auth/register", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
    },
    logout: () => {
        localStorage.removeItem("vulntrack_token");
        localStorage.removeItem("vulntrack_user");
    },
    getCurrentUser: () => {
        const user = localStorage.getItem("vulntrack_user");
        return user ? JSON.parse(user) : null;
    }
};

// 2. Layihələr (Projects) Xidmətləri
export const projectApi = {
    getAll: async () => {
        return await request("/projects");
    },
    getById: async (id) => {
        return await request(`/projects/${id}`);
    },
    create: async (projectData) => {
        return await request("/projects", {
            method: "POST",
            body: JSON.stringify(projectData),
        });
    },
    delete: async (id) => {
        return await request(`/projects/${id}`, {
            method: "DELETE",
        });
    },
    update: async (id, projectData) => {
        return await request(`/projects/${id}`, {
            method: "PUT",
            body: JSON.stringify(projectData),
        });
    }
};

// 3. Zəifliklər (Findings) Xidmətləri
export const findingApi = {
    getByProject: async (projectId) => {
        return await request(`/findings/project/${projectId}`);
    },
    getById: async (id) => {
        return await request(`/findings/${id}`);
    },
    create: async (projectId, findingData) => {
        return await request(`/findings/project/${projectId}`, {
            method: "POST",
            body: JSON.stringify(findingData),
        });
    },
    updateStatus: async (id, status) => {
        return await request(`/findings/${id}/status?status=${status}`, {
            method: "PATCH",
        });
    },
    delete: async (id) => {
        return await request(`/findings/${id}`, {
            method: "DELETE",
        });
    }
};

// 4. Bulud Resursları (Cloud) Xidmətləri
export const cloudApi = {
    getAll: async () => {
        return await request("/cloud/assets");
    },
    create: async (assetData) => {
        return await request("/cloud/assets", {
            method: "POST",
            body: JSON.stringify(assetData),
        });
    }
};

// 5. Komanda (Team) Xidmətləri
export const teamApi = {
    getAll: async () => {
        return await request("/team");
    },
    create: async (memberData) => {
        return await request("/team", {
            method: "POST",
            body: JSON.stringify(memberData),
        });
    },
    delete: async (id) => {
        return await request(`/team/${id}`, {
            method: "DELETE",
        });
    }
};

// 6. Audit Jurnalları (Audit Logs) Xidmətləri
export const auditApi = {
    getAll: async () => {
        return await request("/audit-logs");
    },
    getByEntity: async (entity, entityId) => {
        return await request(`/audit-logs/${entity}/${entityId}`);
    }
};

// 7. Hesabatlar (Reports) Xidmətləri
export const reportApi = {
    getAll: async () => {
        return await request("/reports");
    },
    create: async (reportData) => {
        return await request("/reports", {
            method: "POST",
            body: JSON.stringify(reportData),
        });
    },
    delete: async (id) => {
        return await request(`/reports/${id}`, {
            method: "DELETE",
        });
    }
};

// 8. Uyğunluq və Standartlar (Compliance) Xidmətləri
export const complianceApi = {
    getFrameworks: async () => {
        return await request("/compliance/frameworks");
    },
    getItems: async () => {
        return await request("/compliance/items");
    },
    triggerScan: async () => {
        return await request("/compliance/scan", {
            method: "POST",
        });
    }
};

// 9. AI Threat Intelligence Xidmətləri
export const aiApi = {
    analyze: async (prompt) => {
        return await request("/ai/analyze", {
            method: "POST",
            body: JSON.stringify({ prompt }),
        });
    }
};
