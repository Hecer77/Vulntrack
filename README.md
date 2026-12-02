<div align="center">
  <img src="frontend/public/vulntrack-logo.jpg" alt="VulnTrack Logo" width="520" />
  <h1>VulnTrack — SOC & Vulnerability Management Platform</h1>
  <p>
    Real-time Security Operations Center (SOC), Vulnerability Tracking, Cloud CSPM, Dynamic Compliance Auditing, and AI Threat Intelligence platform.
  </p>
</div>

---

## Key Features

- **SOC Command Dashboard:**
  - Interactive 3D Cyber Globe visualization
  - **AI Threat Intelligence Assistant** (`/api/ai/analyze`) analyzing real database findings and returning risk level, identified threats, and mitigation steps
  - Live KPI cards & **Right Analytics Panel** (dynamic average CVSS risk gauge, severity matrix, OWASP Top 10 breakdown)
- **Vulnerabilities / Findings Management (`/api/findings`):**
  - Track, filter, create, update status (`OPEN`, `IN_PROGRESS`, `FIXED`, `VERIFIED`, `CLOSED`), and delete findings across projects
- **Projects & Scope Management (`/api/projects`):**
  - Manage target domains, APIs, and infrastructure scopes with a detailed project modal showing linked findings and quick target navigation
- **Dynamic Compliance Engine (`/api/compliance`):**
  - Tracks **OWASP Top 10 (2024)**, **ISO / IEC 27001**, **SOC 2 Type II**, and **PCI-DSS v4.0**
  - Automatically recalculates audit item vulnerability counts, pass rates, and framework scores from active findings in the database
- **Cloud CSPM (`/api/cloud/assets`):** Monitor AWS, Azure, and GCP assets and security posture
- **Team & Reports (`/api/team`, `/api/reports`):** Manage SOC specialists and generate/download security reports
- **Authentication & Audit Notifications (`/api/auth`, `/api/audit-logs`):**
  - Stateless JWT authentication with role-based accounts (`ADMIN`, `PENTESTER`, `CLIENT`)
  - Live notification dropdown fed by backend audit logs
- **Bilingual UI (AZ / EN):** Full Azerbaijani and English language switching with persistent state

---

## Tech Stack

- **Backend:** Java, Spring Boot (`8081`), Spring Security (JWT), Spring Data JPA, Flyway Migrations, PostgreSQL (`5432`)
- **Frontend:** React, Vite (`5173`), Tailwind CSS, Lucide Icons

---

## Getting Started

### 1. Database (PostgreSQL)
Start PostgreSQL (or use `docker-compose.yaml`) and ensure a database named `vulntrack` is running on port `5432`. Check `src/main/resources/application.yml` for datasource settings.

### 2. Run Backend
```powershell
mvn spring-boot:run
```
Backend runs on `http://localhost:8081`.

### 3. Run Frontend
```powershell
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## Default Seeded Accounts

| Email | Password | Role |
| :--- | :--- | :--- |
| `admin@vulntrack.com` | `admin123` | `ADMIN` |
| `secops@vulntrack.com` | `secops123` | `PENTESTER` |
