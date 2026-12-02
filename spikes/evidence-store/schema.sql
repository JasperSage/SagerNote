PRAGMA foreign_keys = ON;

CREATE TABLE source (
    source_id TEXT PRIMARY KEY,
    current_revision INTEGER NOT NULL CHECK (current_revision >= 1),
    is_deleted INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted IN (0, 1)),
    x INTEGER NOT NULL DEFAULT 0,
    y INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (source_id, current_revision)
        REFERENCES source_revision (source_id, revision)
        DEFERRABLE INITIALLY DEFERRED
);
CREATE TABLE source_revision (
    source_id TEXT NOT NULL REFERENCES source (source_id),
    revision INTEGER NOT NULL CHECK (revision >= 1),
    kind TEXT NOT NULL CHECK (kind IN ('audio', 'image', 'text')),
    extent INTEGER NOT NULL CHECK (extent >= 0),
    PRIMARY KEY (source_id, revision)
);
CREATE TABLE evidence (
    evidence_id TEXT PRIMARY KEY,
    source_id TEXT NOT NULL,
    revision INTEGER NOT NULL,
    locator_json TEXT NOT NULL,
    UNIQUE (evidence_id, source_id, revision),
    FOREIGN KEY (source_id, revision)
        REFERENCES source_revision (source_id, revision)
);

CREATE TABLE run (
    run_id TEXT PRIMARY KEY,
    recipe_version TEXT NOT NULL,
    attempt INTEGER NOT NULL DEFAULT 1 CHECK (attempt >= 1),
    state TEXT NOT NULL CHECK (state IN ('running', 'retryable', 'reviewing'))
);
CREATE TABLE run_source (
    run_id TEXT NOT NULL REFERENCES run (run_id),
    source_id TEXT NOT NULL,
    revision INTEGER NOT NULL,
    PRIMARY KEY (run_id, source_id, revision),
    UNIQUE (run_id, source_id),
    FOREIGN KEY (source_id, revision)
        REFERENCES source_revision (source_id, revision)
);
CREATE TABLE run_evidence (
    run_id TEXT NOT NULL,
    evidence_id TEXT NOT NULL,
    source_id TEXT NOT NULL,
    revision INTEGER NOT NULL,
    PRIMARY KEY (run_id, evidence_id),
    FOREIGN KEY (run_id, source_id, revision)
        REFERENCES run_source (run_id, source_id, revision),
    FOREIGN KEY (evidence_id, source_id, revision)
        REFERENCES evidence (evidence_id, source_id, revision)
);
CREATE TABLE proposal (
    run_id TEXT NOT NULL REFERENCES run (run_id),
    proposal_id TEXT NOT NULL,
    summary TEXT NOT NULL,
    PRIMARY KEY (run_id, proposal_id)
);
CREATE TABLE proposal_evidence (
    run_id TEXT NOT NULL,
    proposal_id TEXT NOT NULL,
    evidence_id TEXT NOT NULL,
    opened INTEGER NOT NULL DEFAULT 0 CHECK (opened IN (0, 1)),
    PRIMARY KEY (run_id, proposal_id, evidence_id),
    FOREIGN KEY (run_id, proposal_id) REFERENCES proposal (run_id, proposal_id),
    FOREIGN KEY (run_id, evidence_id) REFERENCES run_evidence (run_id, evidence_id)
);
CREATE TABLE adoption (
    run_id TEXT NOT NULL,
    proposal_id TEXT NOT NULL,
    active INTEGER NOT NULL CHECK (active IN (0, 1)),
    PRIMARY KEY (run_id, proposal_id),
    FOREIGN KEY (run_id, proposal_id) REFERENCES proposal (run_id, proposal_id)
);
CREATE TABLE canvas_journal (
    sequence INTEGER PRIMARY KEY,
    run_id TEXT NOT NULL,
    proposal_id TEXT NOT NULL,
    operation TEXT NOT NULL CHECK (operation IN ('adopt', 'undo')),
    FOREIGN KEY (run_id, proposal_id) REFERENCES adoption (run_id, proposal_id)
);
