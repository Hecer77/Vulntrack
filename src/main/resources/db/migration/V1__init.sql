Create table users
(
    Id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE projects
(
    Id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    target     VARCHAR(200) NOT NULL,
    client_id  BIGINT REFERENCES users (Id),
    created_by BIGINT       not null REFERENCES users (id),
    created_at TIMESTAMPTZ  NOT NULL default now()
);

CREATE TABLE findings (
                          id          BIGSERIAL PRIMARY KEY,
                          project_id  BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                          title       VARCHAR(300) NOT NULL,
                          description TEXT,
                          cwe         VARCHAR(20),
                          cvss_score  NUMERIC(3,1),
                          severity    VARCHAR(20) NOT NULL,
                          status      VARCHAR(20) NOT NULL DEFAULT 'OPEN',
                          evidence    TEXT,
                          created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
                            id         BIGSERIAL PRIMARY KEY,
                            user_id    BIGINT REFERENCES users(id),
                            action     VARCHAR(50) NOT NULL,
                            entity     VARCHAR(50) NOT NULL,
                            entity_id  BIGINT,
                            created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


