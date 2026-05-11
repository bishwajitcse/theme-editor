// Main app — Óskalistinn admin shell with the Themes section open.
// Layout:
//   [ Top bar ]
//   [ Sidebar | Themes index → Theme detail (token list + live preview) ]

const { useState: useStateA, useEffect: useEffectA, useRef: useRefA, useMemo: useMemoA, useCallback: useCallbackA } = React;

// ------------------------------------------------------------------
// Theme data
// ------------------------------------------------------------------

const TOKEN_DEFS = [
  { key: 'primary',         label: 'Primary',           hint: 'Sidebar & top-bar background.', group: 'Brand' },
  { key: 'menuText',        label: 'Menu text',         hint: 'Default menu item text.',         group: 'Navigation' },
  { key: 'menuSelectedBg',  label: 'Menu selected — background', hint: 'Background of the active menu item.', group: 'Navigation' },
  { key: 'menuSelectedText',label: 'Menu selected — text',       hint: 'Text of the active menu item.',       group: 'Navigation' },
  { key: 'accent',          label: 'Button — background', hint: 'Primary CTA fill (Save, Add, …).', group: 'Buttons' },
  { key: 'accentText',      label: 'Button — text',     hint: 'Text on the primary CTA.',          group: 'Buttons' },
  { key: 'danger',          label: 'Destructive — background', hint: 'Delete and other dangerous actions.', group: 'Buttons' },
  { key: 'dangerText',      label: 'Destructive — text',       hint: 'Text on destructive buttons.',         group: 'Buttons' },
];

const TOKEN_KEYS = TOKEN_DEFS.map(t => t.key);

function makeTheme(name, status, palette) {
  return { id: 'th_' + Math.random().toString(36).slice(2, 9), name, status, ...palette };
}

const SEED_THEMES = [
  makeTheme('Default', 'published', {
    primary: '#1a2540',
    menuText: '#c9d2e3',
    menuSelectedBg: '#27324f',
    menuSelectedText: '#ffffff',
    accent: '#f5b333',
    accentText: '#2a1f04',
    danger: '#e54848',
    dangerText: '#ffffff',
  }),
  makeTheme('Midnight', 'draft', {
    primary: '#0b1424',
    menuText: '#7d8aa6',
    menuSelectedBg: '#13203a',
    menuSelectedText: '#ffffff',
    accent: '#4a86ff',
    accentText: '#ffffff',
    danger: '#e54848',
    dangerText: '#ffffff',
  }),
  makeTheme('Sunrise', 'draft', {
    primary: '#3a1f3d',
    menuText: '#e8c8d4',
    menuSelectedBg: '#5a2e58',
    menuSelectedText: '#ffffff',
    accent: '#ff7849',
    accentText: '#ffffff',
    danger: '#d4365c',
    dangerText: '#ffffff',
  }),
  makeTheme('Forest', 'draft', {
    primary: '#1a3a2e',
    menuText: '#b8d4c5',
    menuSelectedBg: '#26513f',
    menuSelectedText: '#ffffff',
    accent: '#e8a838',
    accentText: '#2a1f04',
    danger: '#c8523c',
    dangerText: '#ffffff',
  }),
];

// ------------------------------------------------------------------
// Tweak defaults
// ------------------------------------------------------------------

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "activeThemeName": "Default"
}/*EDITMODE-END*/;

// ------------------------------------------------------------------
// Icons (inline SVG, minimal)
// ------------------------------------------------------------------

const Icon = {
  Dashboard:    (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>,
  Wishlist:     (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8a4 4 0 0 0-4-4 4 4 0 0 0-3 1.4A4 4 0 0 0 11 4a4 4 0 0 0-4 4c0 4.5 7 8 7 8s7-3.5 7-8Z"/></svg>,
  Access:       (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Passkey:      (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="12" r="4"/><path d="M12 12h10l-2 2 2 2-3 3"/></svg>,
  Types:        (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  Users:        (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8"/><path d="M22 21a6 6 0 0 0-4-5.7"/></svg>,
  Help:         (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.7-2.5 2.3-2.5 4"/><circle cx="12" cy="17" r=".5"/></svg>,
  Translation:  (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h12"/><path d="M9 3v2c0 5-5 7-5 7"/><path d="M5 9c0 3 4 5 8 5"/><path d="M14 21l4-10 4 10"/><path d="M15.5 17h5"/></svg>,
  Settings:     (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>,
  Logs:         (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/></svg>,
  Themes:       (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="10.5" r="2.5"/><circle cx="8.5" cy="7.5" r="2.5"/><circle cx="6.5" cy="12.5" r="2.5"/><path d="M12 22a9 9 0 0 0 9-9c0-3-2-3-4-3s-3-2-3-4-2-4-5-4a9 9 0 0 0 3 20Z"/></svg>,
  Logout:       (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Chevron:      (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
  Plus:         (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Check:        (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Trash:        (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>,
  Copy:         (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  Star:         (p) => <svg {...p} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><polygon points="12 2 15.1 8.6 22 9.6 17 14.5 18.2 21.4 12 18.1 5.8 21.4 7 14.5 2 9.6 8.9 8.6 12 2"/></svg>,
  Pencil:       (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>,
  Search:       (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Earth:        (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>,
};

// ------------------------------------------------------------------
// App
// ------------------------------------------------------------------

function App() {
  // Tweaks (active theme switcher) — useTweaks returns a [t, setTweak] tuple
  const tweaksHook = window.useTweaks ? window.useTweaks(TWEAK_DEFAULTS) : [TWEAK_DEFAULTS, () => {}];
  const tweakState = tweaksHook[0];
  const setTweak = tweaksHook[1];

  const [themes, setThemes] = useStateA(SEED_THEMES);
  const [activeThemeId, setActiveThemeId] = useStateA(() => {
    const seed = SEED_THEMES.find(t => t.name === (tweakState?.activeThemeName ?? 'Default'));
    return (seed || SEED_THEMES[0]).id;
  });
  const [editingId, setEditingId] = useStateA(() => SEED_THEMES[0].id);
  const [page, setPage] = useStateA('themes-index'); // 'themes-index' | 'themes-edit'
  const [recentColors, setRecentColors] = useStateA([]);

  // Push the active theme into the chrome's CSS vars
  const activeTheme = useMemoA(() => themes.find(t => t.id === activeThemeId) || themes[0], [themes, activeThemeId]);
  useEffectA(() => {
    if (!activeTheme) return;
    const root = document.documentElement;
    root.style.setProperty('--c-primary', activeTheme.primary);
    root.style.setProperty('--c-menu-text', activeTheme.menuText);
    root.style.setProperty('--c-menu-sel-bg', activeTheme.menuSelectedBg);
    root.style.setProperty('--c-menu-sel-text', activeTheme.menuSelectedText);
    root.style.setProperty('--c-accent', activeTheme.accent);
    root.style.setProperty('--c-accent-text', activeTheme.accentText);
    root.style.setProperty('--c-danger', activeTheme.danger);
    root.style.setProperty('--c-danger-text', activeTheme.dangerText);
  }, [activeTheme]);

  // Keep tweak in sync with active theme name
  useEffectA(() => {
    if (activeTheme && tweakState?.activeThemeName !== activeTheme.name) {
      setTweak('activeThemeName', activeTheme.name);
    }
  }, [activeTheme?.name]);

  // External (tweaks) → internal: when the tweak panel changes the active theme name
  useEffectA(() => {
    const name = tweakState?.activeThemeName;
    if (!name) return;
    const match = themes.find(t => t.name === name);
    if (match && match.id !== activeThemeId) setActiveThemeId(match.id);
  }, [tweakState?.activeThemeName]);

  // --- theme operations
  const editingTheme = useMemoA(() => themes.find(t => t.id === editingId) || themes[0], [themes, editingId]);

  const updateTheme = useCallbackA((id, patch) => {
    setThemes(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  }, []);

  const createTheme = useCallbackA(() => {
    const t = makeTheme(uniqueName('New theme', themes.map(x => x.name)), 'draft', {
      primary: '#1a2540',
      menuText: '#c9d2e3',
      menuSelectedBg: '#27324f',
      menuSelectedText: '#ffffff',
      accent: '#f5b333',
      accentText: '#2a1f04',
      danger: '#e54848',
      dangerText: '#ffffff',
    });
    setThemes(prev => [...prev, t]);
    setEditingId(t.id);
    setPage('themes-edit');
  }, [themes]);

  const duplicateTheme = useCallbackA((id) => {
    const src = themes.find(t => t.id === id);
    if (!src) return;
    const copy = makeTheme(uniqueName(src.name + ' copy', themes.map(x => x.name)), 'draft', src);
    setThemes(prev => [...prev, copy]);
    setEditingId(copy.id);
    setPage('themes-edit');
  }, [themes]);

  const deleteTheme = useCallbackA((id) => {
    const t = themes.find(x => x.id === id);
    if (!t) return;
    if (t.id === activeThemeId) {
      alert("You can't delete the active theme. Set a different theme as active first.");
      return;
    }
    if (!confirm(`Delete theme "${t.name}"? This cannot be undone.`)) return;
    setThemes(prev => prev.filter(x => x.id !== id));
    if (editingId === id) {
      const next = themes.find(x => x.id !== id);
      setEditingId(next?.id);
      setPage('themes-index');
    }
  }, [themes, activeThemeId, editingId]);

  const setActive = useCallbackA((id) => {
    setActiveThemeId(id);
    // Auto-promote to published when made active
    setThemes(prev => prev.map(t => t.id === id ? { ...t, status: 'published' } : t));
  }, []);

  const recordColor = useCallbackA((c) => {
    setRecentColors(prev => {
      const next = [c, ...prev.filter(x => x.toLowerCase() !== c.toLowerCase())];
      return next.slice(0, 12);
    });
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        activeRoute="themes"
        onNavigate={(r) => {
          if (r === 'themes') setPage('themes-index');
        }}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopBar />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {page === 'themes-index' ? (
            <ThemesIndex
              themes={themes}
              activeThemeId={activeThemeId}
              onEdit={(id) => { setEditingId(id); setPage('themes-edit'); }}
              onSetActive={setActive}
              onDuplicate={duplicateTheme}
              onDelete={deleteTheme}
              onCreate={createTheme}
            />
          ) : (
            <ThemeEditor
              theme={editingTheme}
              isActive={editingTheme?.id === activeThemeId}
              onBack={() => setPage('themes-index')}
              onUpdate={(patch) => updateTheme(editingTheme.id, patch)}
              onSetActive={() => setActive(editingTheme.id)}
              onDuplicate={() => duplicateTheme(editingTheme.id)}
              onDelete={() => deleteTheme(editingTheme.id)}
              recentColors={recentColors}
              onRecordColor={recordColor}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function uniqueName(base, taken) {
  if (!taken.includes(base)) return base;
  let i = 2;
  while (taken.includes(`${base} ${i}`)) i++;
  return `${base} ${i}`;
}

// ------------------------------------------------------------------
// Chrome — sidebar + top bar
// ------------------------------------------------------------------

function Sidebar({ activeRoute, onNavigate }) {
  const items = [
    { id: 'dashboard',  label: 'Dashboard',     icon: Icon.Dashboard },
    { id: 'wishlists',  label: 'Wishlists',     icon: Icon.Wishlist },
    { id: 'access',     label: 'Wishlist access', icon: Icon.Access, badge: 1 },
    { id: 'passkey',    label: 'PassKey Config', icon: Icon.Passkey },
    { id: 'types',      label: 'Wishlist types', icon: Icon.Types },
    { id: 'users',      label: 'Users',         icon: Icon.Users },
    { id: 'help',       label: 'Help',          icon: Icon.Help },
    { id: 'translation', label: 'Translation',  icon: Icon.Translation },
    { id: 'settings',   label: 'Settings',      icon: Icon.Settings },
    { id: 'themes',     label: 'Themes',        icon: Icon.Themes },
    { id: 'logs',       label: 'Logs',          icon: Icon.Logs },
  ];
  return (
    <aside style={{
      width: 232,
      background: 'var(--c-primary)',
      color: 'var(--c-menu-text)',
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      transition: 'background 200ms, color 200ms',
    }}>
      {/* Brand */}
      <div style={{
        padding: '14px 18px 14px',
        display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 6,
          background: 'var(--c-accent)',
          color: 'var(--c-accent-text)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: 14,
          transition: 'background 200ms, color 200ms',
        }}>Ó</div>
        <div style={{ color: '#fff', fontSize: 16, fontWeight: 700 }}>Óskalistinn</div>
      </div>

      {/* Logged-in user row */}
      <div style={{
        padding: '10px 16px',
        display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: '#5a6c8a', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 600,
        }}>BB</div>
        <div style={{ flex: 1, color: '#fff', fontSize: 13, fontWeight: 500 }}>Bishwajit Barua</div>
        <button type="button" style={{
          background: 'transparent', border: 'none', color: 'var(--c-menu-text)',
          cursor: 'pointer', padding: 4, borderRadius: 4, display: 'flex',
        }} title="Sign out">
          <Icon.Logout width="16" height="16" />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ padding: '8px 0', flex: 1, overflowY: 'auto' }} className="scroll">
        {items.map(item => {
          const Ic = item.icon;
          const selected = item.id === activeRoute;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              style={{
                width: '100%',
                padding: '9px 16px',
                background: selected ? 'var(--c-menu-sel-bg)' : 'transparent',
                color: selected ? 'var(--c-menu-sel-text)' : 'var(--c-menu-text)',
                border: 'none',
                borderLeft: selected ? '3px solid var(--c-accent)' : '3px solid transparent',
                paddingLeft: selected ? 13 : 16,
                display: 'flex', alignItems: 'center', gap: 12,
                fontSize: 13.5,
                fontWeight: selected ? 600 : 400,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 120ms, color 120ms',
              }}
              onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
            >
              <Ic width="17" height="17" style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{
                  background: 'var(--c-accent)', color: 'var(--c-accent-text)',
                  fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 8, minWidth: 16, textAlign: 'center',
                }}>{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

function TopBar() {
  return (
    <header style={{
      height: 52,
      borderBottom: '1px solid var(--c-border)',
      background: 'var(--c-surface)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 16,
      flexShrink: 0,
    }}>
      <div style={{
        flex: 1,
        display: 'flex', alignItems: 'center', gap: 10,
        color: 'var(--c-ink-2)', fontSize: 13,
      }}>
        <span>admin</span>
        <Icon.Chevron width="12" height="12" />
        <span>Settings</span>
        <Icon.Chevron width="12" height="12" />
        <span style={{ color: 'var(--c-ink)', fontWeight: 500 }}>Themes</span>
      </div>
      <button type="button" style={{
        background: 'transparent', border: 'none', cursor: 'pointer',
        color: 'var(--c-ink-2)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13,
      }}>
        <Icon.Earth width="16" height="16" /> EN
      </button>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: 'linear-gradient(135deg, #5a6c8a, #3a4860)',
        color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 600,
      }}>BB</div>
    </header>
  );
}

// ------------------------------------------------------------------
// Themes index page (grid of theme cards)
// ------------------------------------------------------------------

function ThemesIndex({ themes, activeThemeId, onEdit, onSetActive, onDuplicate, onDelete, onCreate }) {
  return (
    <div className="scroll" style={{ flex: 1, overflowY: 'auto', padding: '28px 32px 40px' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 6 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.2 }}>Themes</h1>
            <p style={{ margin: '6px 0 0', color: 'var(--c-ink-2)', fontSize: 13.5, maxWidth: 640 }}>
              Color themes apply to every screen for every user across web and mobile. One theme is active at a time; others can sit as drafts while you experiment.
            </p>
          </div>
          <button type="button" onClick={onCreate} style={primaryBtn()}>
            <Icon.Plus width="15" height="15" />
            New theme
          </button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 16,
          marginTop: 22,
        }}>
          {themes.map(t => (
            <ThemeCard
              key={t.id}
              theme={t}
              isActive={t.id === activeThemeId}
              onEdit={() => onEdit(t.id)}
              onSetActive={() => onSetActive(t.id)}
              onDuplicate={() => onDuplicate(t.id)}
              onDelete={() => onDelete(t.id)}
            />
          ))}

          <button
            type="button"
            onClick={onCreate}
            style={{
              border: '2px dashed var(--c-border)',
              borderRadius: 10,
              padding: 24,
              minHeight: 220,
              background: 'transparent',
              color: 'var(--c-ink-2)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontFamily: 'inherit',
              fontSize: 13,
              transition: 'border-color 120ms, color 120ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--c-ink-3)'; e.currentTarget.style.color = 'var(--c-ink)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--c-border)'; e.currentTarget.style.color = 'var(--c-ink-2)'; }}
          >
            <Icon.Plus width="22" height="22" />
            Create a new theme
          </button>
        </div>
      </div>
    </div>
  );
}

function ThemeCard({ theme, isActive, onEdit, onSetActive, onDuplicate, onDelete }) {
  const [menuOpen, setMenuOpen] = useStateA(false);
  const menuRef = useRefA(null);
  useEffectA(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  return (
    <div style={{
      background: '#fff',
      borderRadius: 10,
      border: isActive ? '1px solid ' + theme.accent : '1px solid var(--c-border)',
      boxShadow: isActive ? '0 0 0 3px ' + withAlpha(theme.accent, 0.18) : '0 1px 2px rgba(15,23,42,0.04)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      transition: 'box-shadow 120ms, transform 120ms',
    }}>
      {/* Mini preview */}
      <div
        onClick={onEdit}
        style={{
          cursor: 'pointer',
          height: 132,
          background: theme.primary,
          padding: 12,
          display: 'flex',
          gap: 10,
          position: 'relative',
        }}
      >
        {/* Mini sidebar */}
        <div style={{ width: 70, display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 4 }}>
          <div style={{ height: 6, background: theme.menuText, opacity: 0.5, borderRadius: 2, marginBottom: 4 }} />
          <div style={{
            background: theme.menuSelectedBg,
            color: theme.menuSelectedText,
            padding: '4px 6px',
            borderRadius: 3,
            fontSize: 8.5,
            fontWeight: 600,
            borderLeft: `2px solid ${theme.accent}`,
            paddingLeft: 4,
          }}>Users</div>
          {['Settings', 'Logs'].map(s => (
            <div key={s} style={{ padding: '3px 6px', fontSize: 8.5, color: theme.menuText }}>{s}</div>
          ))}
        </div>
        {/* Mini form */}
        <div style={{
          flex: 1, background: '#fff', borderRadius: 4,
          padding: 8, display: 'flex', flexDirection: 'column', gap: 5,
        }}>
          <div style={{ height: 6, width: '70%', background: '#e4e7ee', borderRadius: 2 }} />
          <div style={{ height: 14, background: '#f4f5f8', borderRadius: 3, border: '1px solid #e4e7ee' }} />
          <div style={{ height: 6, width: '40%', background: '#e4e7ee', borderRadius: 2, marginTop: 2 }} />
          <div style={{ height: 14, background: '#f4f5f8', borderRadius: 3, border: '1px solid #e4e7ee' }} />
          <div style={{ display: 'flex', gap: 5, marginTop: 'auto' }}>
            <div style={{
              background: theme.accent, color: theme.accentText,
              padding: '3px 8px', borderRadius: 3, fontSize: 8, fontWeight: 600,
            }}>Save</div>
            <div style={{
              background: theme.danger, color: theme.dangerText,
              padding: '3px 8px', borderRadius: 3, fontSize: 8, fontWeight: 600,
              marginLeft: 'auto',
            }}>Delete</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {theme.name}
            </div>
            {isActive && (
              <span style={{
                fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                background: withAlpha(theme.accent, 0.18),
                color: darken(theme.accent, 0.3),
                textTransform: 'uppercase', letterSpacing: 0.5, flexShrink: 0,
                display: 'inline-flex', alignItems: 'center', gap: 3,
              }}>
                <Icon.Star width="9" height="9" />
                Active
              </span>
            )}
          </div>
          <StatusBadge status={theme.status} />
        </div>

        {/* Swatches */}
        <div style={{ display: 'flex', gap: -1 }}>
          {[theme.primary, theme.accent, theme.danger].map((c, i) => (
            <div key={i} style={{
              width: 14, height: 14, borderRadius: '50%',
              background: c,
              border: '2px solid #fff',
              marginLeft: i === 0 ? 0 : -5,
              boxShadow: '0 0 0 1px rgba(0,0,0,0.08)',
            }} />
          ))}
        </div>

        {/* Overflow menu */}
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setMenuOpen(o => !o); }}
            style={{
              width: 28, height: 28, padding: 0, borderRadius: 6,
              border: 'none', background: 'transparent', cursor: 'pointer',
              color: 'var(--c-ink-2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f0f2f6'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
          </button>
          {menuOpen && (
            <div style={{
              position: 'absolute', top: '110%', right: 0, zIndex: 10,
              background: '#fff', borderRadius: 8, border: '1px solid var(--c-border)',
              boxShadow: '0 8px 24px rgba(15,23,42,0.14)',
              padding: 4, minWidth: 180,
            }}>
              <MenuItem icon={<Icon.Pencil width="14" height="14" />} onClick={() => { setMenuOpen(false); onEdit(); }}>Edit</MenuItem>
              {!isActive && <MenuItem icon={<Icon.Star width="14" height="14" />} onClick={() => { setMenuOpen(false); onSetActive(); }}>Set as active</MenuItem>}
              <MenuItem icon={<Icon.Copy width="14" height="14" />} onClick={() => { setMenuOpen(false); onDuplicate(); }}>Duplicate</MenuItem>
              <div style={{ height: 1, background: 'var(--c-border-2)', margin: '4px 0' }} />
              <MenuItem icon={<Icon.Trash width="14" height="14" />} danger disabled={isActive} onClick={() => { setMenuOpen(false); onDelete(); }}>Delete</MenuItem>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MenuItem({ icon, children, onClick, danger, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        padding: '8px 10px',
        background: 'transparent',
        border: 'none',
        borderRadius: 4,
        textAlign: 'left',
        display: 'flex', alignItems: 'center', gap: 10,
        fontSize: 13,
        color: disabled ? 'var(--c-ink-3)' : (danger ? '#c8323a' : 'var(--c-ink)'),
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = danger ? '#fdeaea' : '#f4f5f8'; }}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      {icon}
      {children}
    </button>
  );
}

function StatusBadge({ status }) {
  const cfg = status === 'published'
    ? { label: 'Published', bg: '#e3f5ec', color: '#1f7a47', dot: '#2ea96e' }
    : { label: 'Draft',     bg: '#f0f2f6', color: '#5a6478', dot: '#8590a5' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '2px 7px', borderRadius: 10,
      background: cfg.bg, color: cfg.color,
      fontSize: 11, fontWeight: 600,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

// ------------------------------------------------------------------
// Theme editor — left: tokens, right: live preview
// ------------------------------------------------------------------

function ThemeEditor({ theme, isActive, onBack, onUpdate, onSetActive, onDuplicate, onDelete, recentColors, onRecordColor }) {
  const [renameMode, setRenameMode] = useStateA(false);
  const [nameDraft, setNameDraft] = useStateA(theme.name);
  useEffectA(() => { setNameDraft(theme.name); setRenameMode(false); }, [theme.id]);

  const commitName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== theme.name) onUpdate({ name: trimmed });
    else setNameDraft(theme.name);
    setRenameMode(false);
  };

  // Group tokens
  const grouped = useMemoA(() => {
    const g = {};
    for (const def of TOKEN_DEFS) {
      g[def.group] = g[def.group] || [];
      g[def.group].push(def);
    }
    return g;
  }, []);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Editor header */}
      <div style={{
        padding: '18px 32px 14px',
        borderBottom: '1px solid var(--c-border)',
        background: '#fff',
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'transparent', border: '1px solid var(--c-border)',
            borderRadius: 6, padding: '6px 10px', cursor: 'pointer',
            color: 'var(--c-ink-2)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6,
            fontFamily: 'inherit',
          }}
        >
          <Icon.Chevron width="12" height="12" style={{ transform: 'rotate(180deg)' }} />
          All themes
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {renameMode ? (
              <input
                autoFocus
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={commitName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitName();
                  else if (e.key === 'Escape') { setNameDraft(theme.name); setRenameMode(false); }
                }}
                style={{
                  fontSize: 20, fontWeight: 700, letterSpacing: -0.2,
                  padding: '2px 6px', border: '1px solid var(--c-border)',
                  borderRadius: 4, outline: 'none', width: 300, color: 'var(--c-ink)',
                  fontFamily: 'inherit', background: '#fff',
                }}
              />
            ) : (
              <h1
                onClick={() => setRenameMode(true)}
                style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: -0.2, cursor: 'text', padding: '2px 6px', marginLeft: -6, borderRadius: 4 }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f0f2f6'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                title="Click to rename"
              >{theme.name}</h1>
            )}
            <StatusBadge status={isActive ? 'published' : theme.status} />
            {isActive && (
              <span style={{
                fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 10,
                background: withAlpha(theme.accent, 0.18),
                color: darken(theme.accent, 0.3),
                textTransform: 'uppercase', letterSpacing: 0.5,
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}>
                <Icon.Star width="10" height="10" />
                Active theme
              </span>
            )}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--c-ink-3)', marginTop: 2 }}>
            Last edited just now · {TOKEN_KEYS.length} color tokens
          </div>
        </div>

        {!isActive && theme.status === 'draft' && (
          <button type="button" onClick={() => onUpdate({ status: 'published' })} style={secondaryBtn()}>
            Publish
          </button>
        )}
        {!isActive && theme.status === 'published' && (
          <button type="button" onClick={() => onUpdate({ status: 'draft' })} style={secondaryBtn()}>
            Move to draft
          </button>
        )}
        <button type="button" onClick={onDuplicate} style={secondaryBtn()}>
          <Icon.Copy width="14" height="14" />
          Duplicate
        </button>
        <button type="button" onClick={onDelete} disabled={isActive} style={{ ...secondaryBtn(), color: isActive ? 'var(--c-ink-3)' : '#c8323a', cursor: isActive ? 'not-allowed' : 'pointer' }}>
          <Icon.Trash width="14" height="14" />
          Delete
        </button>
        {!isActive && (
          <button type="button" onClick={onSetActive} style={primaryBtn()}>
            <Icon.Star width="13" height="13" />
            Set as active
          </button>
        )}
      </div>

      {/* Body: tokens | preview */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(340px, 400px) 1fr', overflow: 'hidden', background: 'var(--c-bg)' }}>
        {/* Token panel */}
        <div className="scroll" style={{ overflowY: 'auto', padding: '20px 24px 32px', borderRight: '1px solid var(--c-border)', background: '#fff' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c-ink)', marginBottom: 4 }}>Color tokens</div>
          <div style={{ fontSize: 12, color: 'var(--c-ink-3)', marginBottom: 18 }}>
            Click any swatch to edit. Changes apply to the preview instantly.
          </div>

          {Object.entries(grouped).map(([group, defs]) => (
            <div key={group} style={{ marginBottom: 22 }}>
              <div style={{
                fontSize: 10.5, fontWeight: 700, color: 'var(--c-ink-3)',
                textTransform: 'uppercase', letterSpacing: 0.7,
                marginBottom: 8,
              }}>{group}</div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {defs.map(def => (
                  <TokenRow
                    key={def.key}
                    def={def}
                    value={theme[def.key]}
                    onChange={(v) => { onUpdate({ [def.key]: v }); onRecordColor(v); }}
                    recentColors={recentColors}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Contrast hints */}
          <ContrastHints theme={theme} />
        </div>

        {/* Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--c-ink-2)', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Live preview
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--c-ink-3)' }}>
              Editing <b style={{ color: 'var(--c-ink-2)', fontWeight: 600 }}>{theme.name}</b>{!isActive && ' · not active yet — viewers still see the active theme'}
            </div>
          </div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <FormPreview theme={theme} />
          </div>
        </div>
      </div>
    </div>
  );
}

function TokenRow({ def, value, onChange, recentColors }) {
  const [open, setOpen] = useStateA(false);
  const rowRef = useRefA(null);

  return (
    <div ref={rowRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          padding: '10px 6px',
          background: open ? '#f4f5f8' : 'transparent',
          border: 'none',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          cursor: 'pointer',
          fontFamily: 'inherit',
          textAlign: 'left',
        }}
        onMouseEnter={(e) => { if (!open) e.currentTarget.style.background = '#f9fafc'; }}
        onMouseLeave={(e) => { if (!open) e.currentTarget.style.background = 'transparent'; }}
      >
        <ColorSwatch color={value} size={26} label={def.label} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--c-ink)' }}>{def.label}</div>
          <div style={{ fontSize: 11, color: 'var(--c-ink-3)' }}>{def.hint}</div>
        </div>
        <div style={{
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 11.5, color: 'var(--c-ink-2)',
          letterSpacing: 0.2,
        }}>{value.toUpperCase()}</div>
      </button>

      {open && (
        <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 20, marginTop: 4 }}>
          <ColorPicker
            value={value}
            onChange={onChange}
            onClose={() => setOpen(false)}
            recent={recentColors}
            onPickRecent={() => {}}
          />
        </div>
      )}
    </div>
  );
}

function ContrastHints({ theme }) {
  const pairs = [
    { label: 'Button text on background', a: theme.accentText, b: theme.accent },
    { label: 'Destructive text on background', a: theme.dangerText, b: theme.danger },
    { label: 'Menu text on primary',     a: theme.menuText,   b: theme.primary },
    { label: 'Selected menu on primary', a: theme.menuSelectedText, b: theme.menuSelectedBg },
  ];
  return (
    <div style={{
      marginTop: 8,
      padding: 12,
      background: '#f6f7fa',
      borderRadius: 8,
      border: '1px solid var(--c-border-2)',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--c-ink-3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
        Contrast check
      </div>
      {pairs.map((p, i) => {
        const ratio = contrastRatio(p.a, p.b);
        const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail';
        const color = grade === 'Fail' ? '#c8323a' : grade === 'AA Large' ? '#b07820' : '#1f7a47';
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', fontSize: 11.5 }}>
            <div style={{
              width: 36, height: 22, borderRadius: 4,
              background: p.b, color: p.a,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 11, flexShrink: 0,
              border: '1px solid rgba(0,0,0,0.08)',
            }}>Aa</div>
            <div style={{ flex: 1, color: 'var(--c-ink-2)' }}>{p.label}</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'var(--c-ink-3)' }}>
              {ratio.toFixed(2)}
            </div>
            <div style={{
              fontSize: 10, fontWeight: 700, color, padding: '1px 5px',
              borderRadius: 3, background: color === '#c8323a' ? '#fdeaea' : color === '#b07820' ? '#fdf3e3' : '#e3f5ec',
              minWidth: 50, textAlign: 'center',
            }}>{grade}</div>
          </div>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------------
// Button styles + color utils
// ------------------------------------------------------------------

function primaryBtn() {
  return {
    height: 34,
    padding: '0 14px',
    borderRadius: 6,
    border: '1px solid transparent',
    background: 'var(--c-accent)',
    color: 'var(--c-accent-text)',
    fontSize: 13, fontWeight: 600,
    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
    fontFamily: 'inherit',
    transition: 'background 120ms, color 120ms',
  };
}
function secondaryBtn() {
  return {
    height: 34,
    padding: '0 12px',
    borderRadius: 6,
    border: '1px solid var(--c-border)',
    background: '#fff',
    color: 'var(--c-ink-2)',
    fontSize: 13, fontWeight: 500,
    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
    fontFamily: 'inherit',
  };
}

function darken(hex, amount) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const hsv = rgbToHsv(rgb);
  return rgbToHex(hsvToRgb({ ...hsv, v: Math.max(0, hsv.v - amount) }));
}

// ------------------------------------------------------------------
// Tweaks panel
// ------------------------------------------------------------------

function TweaksContent() {
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  return (
    <window.TweakSection title="Active theme" subtitle="The theme served to every user on web + mobile">
      <window.TweakSelect
        label="Currently active"
        value={t.activeThemeName}
        onChange={(v) => setTweak('activeThemeName', v)}
        options={SEED_THEMES.map(s => s.name)}
      />
    </window.TweakSection>
  );
}

// ------------------------------------------------------------------
// Mount
// ------------------------------------------------------------------

function Root() {
  return (
    <React.Fragment>
      <App />
      {window.TweaksPanel && (
        <window.TweaksPanel title="Tweaks">
          <TweaksContent />
        </window.TweaksPanel>
      )}
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
