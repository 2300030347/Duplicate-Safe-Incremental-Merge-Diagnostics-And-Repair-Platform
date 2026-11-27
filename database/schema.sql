-- Database Schema for Duplicate-Safe Incremental Merge Platform
-- Updated for Amazon product datasets

-- Processing runs table
CREATE TABLE IF NOT EXISTS processing_runs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    old_record_count INT NOT NULL,
    new_record_count INT NOT NULL,
    changed_record_count INT NOT NULL,
    duplicate_count INT NOT NULL,
    similar_record_count INT NOT NULL,
    diagnosis_count INT NOT NULL,
    repaired_count INT NOT NULL,
    quarantined_count INT NOT NULL,
    inconsistency_count INT NOT NULL DEFAULT 0,
    reconciliation_status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Complete per-run API results, including validation, matching, diagnosis,
-- reconciliation checks, and the full merged dataset used by CSV export.
CREATE TABLE IF NOT EXISTS processing_run_details (
    run_id INT PRIMARY KEY,
    results_json LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES processing_runs(id) ON DELETE CASCADE
);

-- Duplicate records table (generic, works with any key field)
CREATE TABLE IF NOT EXISTS duplicate_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    run_id INT NOT NULL,
    record_id VARCHAR(255) NOT NULL,
    issue TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES processing_runs(id) ON DELETE CASCADE
);

-- Repaired records table (generic)
CREATE TABLE IF NOT EXISTS repaired_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    run_id INT NOT NULL,
    record_id VARCHAR(255) NOT NULL,
    repair_status VARCHAR(50) DEFAULT 'Repaired',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES processing_runs(id) ON DELETE CASCADE
);

-- Quarantined records table (generic)
CREATE TABLE IF NOT EXISTS quarantined_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    run_id INT NOT NULL,
    record_id VARCHAR(255) NOT NULL,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'Quarantined',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES processing_runs(id) ON DELETE CASCADE
);

-- Inconsistency records table (NEW)
CREATE TABLE IF NOT EXISTS inconsistency_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    run_id INT NOT NULL,
    record_id VARCHAR(255) NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    old_value TEXT,
    new_value TEXT,
    inconsistency_type VARCHAR(100),
    severity VARCHAR(20) DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES processing_runs(id) ON DELETE CASCADE
);

-- Reconciliation results table
CREATE TABLE IF NOT EXISTS reconciliation_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    run_id INT NOT NULL,
    total_records INT NOT NULL,
    duplicate_ids_count INT NOT NULL,
    missing_ids_count INT NOT NULL,
    checks_passed BOOLEAN NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES processing_runs(id) ON DELETE CASCADE
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_processing_runs_created_at ON processing_runs(created_at);
CREATE INDEX IF NOT EXISTS idx_duplicate_records_run_id ON duplicate_records(run_id);
CREATE INDEX IF NOT EXISTS idx_duplicate_records_record_id ON duplicate_records(record_id);
CREATE INDEX IF NOT EXISTS idx_repaired_records_run_id ON repaired_records(run_id);
CREATE INDEX IF NOT EXISTS idx_quarantined_records_run_id ON quarantined_records(run_id);
CREATE INDEX IF NOT EXISTS idx_inconsistency_records_run_id ON inconsistency_records(run_id);
CREATE INDEX IF NOT EXISTS idx_inconsistency_records_record_id ON inconsistency_records(record_id);
CREATE INDEX IF NOT EXISTS idx_reconciliation_results_run_id ON reconciliation_results(run_id);