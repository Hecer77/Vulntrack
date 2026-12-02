CREATE TABLE team_members (
    id              BIGSERIAL PRIMARY KEY,
    member_code     VARCHAR(50) NOT NULL,
    name            VARCHAR(255) NOT NULL,
    role            VARCHAR(100) NOT NULL,
    dept            VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    clearance       VARCHAR(100) NOT NULL DEFAULT 'LEVEL 1 (INTERNAL)',
    active_projects INT NOT NULL DEFAULT 0,
    status          VARCHAR(50) NOT NULL DEFAULT 'ONLINE',
    certs           VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- İlkin komanda üzvləri
INSERT INTO team_members (member_code, name, role, dept, email, clearance, active_projects, status, certs)
VALUES
    ('USR-001', 'Elvin Məmmədov', 'Lead Security Architect', 'AppSec Lead', 'elvin.m@fintech.az', 'LEVEL 3 (TOP SECRET)', 4, 'ONLINE', 'CISSP, OSCP'),
    ('USR-002', 'Aysel Qasımova', 'Senior Pentester (Red Team)', 'Offensive Security', 'aysel.q@fintech.az', 'LEVEL 2 (CONFIDENTIAL)', 2, 'ONLINE', 'OSWE, CEH'),
    ('USR-003', 'Rauf Həsənov', 'SOC Incident Responder (Blue Team)', 'Threat Detection', 'rauf.h@fintech.az', 'LEVEL 2 (CONFIDENTIAL)', 3, 'ON_DUTY', 'GCIH, CySA+'),
    ('USR-004', 'Murad Əliyev', 'Cloud Security Specialist', 'DevSecOps', 'murad.a@fintech.az', 'LEVEL 1 (INTERNAL)', 1, 'OFFLINE', 'AWS Security, CKA');
