CREATE TABLE compliance_frameworks (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    score       INT NOT NULL DEFAULT 88,
    status      VARCHAR(50) NOT NULL DEFAULT 'PASSING',
    passed      INT NOT NULL DEFAULT 9,
    total       INT NOT NULL DEFAULT 10,
    description VARCHAR(255),
    color       VARCHAR(50) DEFAULT 'text-soc-cyan',
    bar_color   VARCHAR(50) DEFAULT 'bg-soc-cyan'
);

CREATE TABLE compliance_audit_items (
    id         BIGSERIAL PRIMARY KEY,
    item_code  VARCHAR(50) NOT NULL,
    name       VARCHAR(255) NOT NULL,
    vulns      INT NOT NULL DEFAULT 0,
    status     VARCHAR(50) NOT NULL DEFAULT 'PASSED',
    pass_rate  INT NOT NULL DEFAULT 100
);

-- İlkin Standartlar
INSERT INTO compliance_frameworks (name, score, status, passed, total, description, color, bar_color)
VALUES
    ('OWASP Top 10 (2024)', 88, 'PASSING', 9, 10, 'Web Application Security Risks', 'text-soc-cyan', 'bg-soc-cyan'),
    ('ISO / IEC 27001', 94, 'CERTIFIED', 114, 120, 'Information Security Management', 'text-soc-emerald', 'bg-soc-emerald'),
    ('SOC 2 Type II', 76, 'AUDITING', 48, 64, 'Trust Services Criteria & Security', 'text-soc-amber', 'bg-soc-amber'),
    ('PCI-DSS v4.0', 100, 'COMPLIANT', 12, 12, 'Payment Card Industry Standard', 'text-soc-emerald', 'bg-soc-emerald');

-- İlkin OWASP Audit Maddələri
INSERT INTO compliance_audit_items (item_code, name, vulns, status, pass_rate)
VALUES
    ('A01:2021', 'Broken Access Control', 2, 'ACTION_REQUIRED', 72),
    ('A02:2021', 'Cryptographic Failures', 0, 'PASSED', 100),
    ('A03:2021', 'Injection (SQLi / XSS)', 1, 'ACTION_REQUIRED', 85),
    ('A04:2021', 'Insecure Design', 0, 'PASSED', 95),
    ('A05:2021', 'Security Misconfiguration', 3, 'WARNING', 68),
    ('A06:2021', 'Vulnerable & Outdated Components', 1, 'WARNING', 80),
    ('A07:2021', 'Identification & Auth Failures', 0, 'PASSED', 100),
    ('A08:2021', 'Software & Data Integrity Failures', 0, 'PASSED', 100),
    ('A09:2021', 'Security Logging & Monitoring Failures', 0, 'PASSED', 98),
    ('A10:2021', 'Server-Side Request Forgery (SSRF)', 0, 'PASSED', 100);
