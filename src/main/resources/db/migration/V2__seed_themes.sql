-- ─────────────────────────────────────────────────────────────────────────────
-- Seed four starter themes.  "Default" is active and published.
-- ─────────────────────────────────────────────────────────────────────────────

INSERT INTO themes (name, status, active,
                    primary_color, menu_text_color, menu_sel_bg_color, menu_sel_text_color,
                    accent_color, accent_text_color, danger_color, danger_text_color)
VALUES
-- Default — dark navy + amber CTA (active)
('Default', 'PUBLISHED', 1,
 '#1a2540', '#c9d2e3', '#27324f', '#ffffff',
 '#f5b333', '#2a1f04', '#e54848', '#ffffff'),

-- Midnight — very dark navy + blue CTA
('Midnight', 'DRAFT', 0,
 '#0b1424', '#7d8aa6', '#13203a', '#ffffff',
 '#4a86ff', '#ffffff', '#e54848', '#ffffff'),

-- Sunrise — deep purple + orange CTA
('Sunrise', 'DRAFT', 0,
 '#3a1f3d', '#e8c8d4', '#5a2e58', '#ffffff',
 '#ff7849', '#ffffff', '#d4365c', '#ffffff'),

-- Forest — deep green + amber CTA
('Forest', 'DRAFT', 0,
 '#1a3a2e', '#b8d4c5', '#26513f', '#ffffff',
 '#e8a838', '#2a1f04', '#c8523c', '#ffffff');
