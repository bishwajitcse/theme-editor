-- ─────────────────────────────────────────────────────────────────────────────
-- Theme Editor — initial schema
-- Stores color themes with 8 token slots.
-- Only one row may have active = TRUE at a time (enforced in service layer).
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE themes
(
    id                   BIGINT          NOT NULL AUTO_INCREMENT,
    name                 VARCHAR(100)    NOT NULL,
    status               ENUM('DRAFT','PUBLISHED') NOT NULL DEFAULT 'DRAFT',
    active               TINYINT(1)      NOT NULL DEFAULT 0,

    -- Color tokens (stored as 7-char hex: #rrggbb)
    primary_color        VARCHAR(7)      NOT NULL DEFAULT '#1a2540',
    menu_text_color      VARCHAR(7)      NOT NULL DEFAULT '#c9d2e3',
    menu_sel_bg_color    VARCHAR(7)      NOT NULL DEFAULT '#27324f',
    menu_sel_text_color  VARCHAR(7)      NOT NULL DEFAULT '#ffffff',
    accent_color         VARCHAR(7)      NOT NULL DEFAULT '#f5b333',
    accent_text_color    VARCHAR(7)      NOT NULL DEFAULT '#2a1f04',
    danger_color         VARCHAR(7)      NOT NULL DEFAULT '#e54848',
    danger_text_color    VARCHAR(7)      NOT NULL DEFAULT '#ffffff',

    created_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                  ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_themes        PRIMARY KEY (id),
    CONSTRAINT uq_theme_name    UNIQUE      (name),
    CONSTRAINT chk_primary_hex  CHECK       (primary_color       REGEXP '^#[0-9a-fA-F]{6}$'),
    CONSTRAINT chk_accent_hex   CHECK       (accent_color        REGEXP '^#[0-9a-fA-F]{6}$'),
    CONSTRAINT chk_danger_hex   CHECK       (danger_color        REGEXP '^#[0-9a-fA-F]{6}$')
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- Index for fast lookup of the currently active theme
CREATE INDEX idx_themes_active ON themes (active);
