CREATE TABLE reports (
    id           BIGSERIAL PRIMARY KEY,
    report_code  VARCHAR(50) NOT NULL,
    name         VARCHAR(255) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    format       VARCHAR(20) NOT NULL DEFAULT 'PDF',
    file_size    VARCHAR(50) NOT NULL DEFAULT '2.4 MB',
    author       VARCHAR(100) NOT NULL DEFAULT 'SOC Analyst',
    status       VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- İlkin hesabatlar
INSERT INTO reports (report_code, name, project_name, format, file_size, author, status)
VALUES
    ('REP-2026-089', 'Core Banking Security Assessment Q4', 'Core Banking API & Gateway', 'PDF', '4.2 MB', 'SOC Lead', 'COMPLETED'),
    ('REP-2026-088', 'Customer Web Portal Vulnerability Scan', 'Customer Web Portal', 'PDF', '2.8 MB', 'Pentest RedTeam', 'COMPLETED'),
    ('REP-2026-087', 'Mobile API Penetration Test Results', 'Mobile Banking Backend', 'JSON', '850 KB', 'Security Analyst', 'COMPLETED'),
    ('REP-2026-086', 'Cloud DMZ Infrastructure Audit Export', 'Cloud DMZ Infrastructure', 'CSV', '1.4 MB', 'Cloud Sec Engineer', 'COMPLETED');
