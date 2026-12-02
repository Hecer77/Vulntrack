CREATE TABLE cloud_assets (
    id              BIGSERIAL PRIMARY KEY,
    asset_id        VARCHAR(50) NOT NULL,
    name            VARCHAR(255) NOT NULL,
    type            VARCHAR(100) NOT NULL,
    provider        VARCHAR(50) NOT NULL,
    region          VARCHAR(100),
    risk            VARCHAR(20) NOT NULL DEFAULT 'CLEAN',
    issue           VARCHAR(500),
    status          VARCHAR(50) NOT NULL DEFAULT 'COMPLIANT',
    last_checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- İlkin nümunə bulud aktivləri
INSERT INTO cloud_assets (asset_id, name, type, provider, region, risk, issue, status)
VALUES
    ('AWS-S3-01', 'fintech-customer-kyc-documents', 'S3 Bucket', 'AWS', 'eu-central-1', 'CRITICAL', 'Public Read Access Enabled (CWE-732)', 'ACTION_REQUIRED'),
    ('AZ-VM-04', 'prod-auth-microservice-vm', 'Virtual Machine', 'AZURE', 'westeurope', 'HIGH', 'Port 22 (SSH) open to 0.0.0.0/0', 'ACTION_REQUIRED'),
    ('AWS-RDS-02', 'core-banking-primary-postgres', 'Relational DB', 'AWS', 'eu-central-1', 'LOW', 'Automated backup retention < 7 days', 'WARNING'),
    ('GCP-K8S-01', 'gke-production-cluster-prod', 'Kubernetes (GKE)', 'GCP', 'europe-west3', 'CLEAN', 'No misconfigurations detected', 'COMPLIANT');
