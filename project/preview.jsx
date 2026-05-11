// Live form preview — Vaadin-Aura-flavored user-edit form
// Reads theme colors from CSS custom properties on its root, so the
// editor can scope them to just this preview without repainting the chrome.

const { useState: useState_p, useMemo } = React;

// Vaadin-Aura-ish form controls -----------------------------------------

function FieldLabel({ children, required }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 500, color: 'var(--p-ink-2)',
      marginBottom: 4, display: 'flex', alignItems: 'center', gap: 2,
    }}>
      <span>{children}</span>
      {required && <span style={{ color: 'var(--p-danger)' }}>*</span>}
    </div>
  );
}

function TextField({ label, value, onChange, required, helper, type = 'text', placeholder, autoFocus }) {
  const [focus, setFocus] = useState_p(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <FieldLabel required={required}>{label}</FieldLabel>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        autoFocus={autoFocus}
        style={{
          height: 36,
          padding: '0 12px',
          background: 'var(--p-input-bg)',
          border: 'none',
          borderRadius: 6,
          color: 'var(--p-ink)',
          outline: focus ? `2px solid var(--p-primary)` : '1px solid var(--p-border)',
          outlineOffset: focus ? -2 : -1,
          transition: 'outline-color 120ms',
        }}
      />
      {helper && (
        <div style={{ fontSize: 11, color: 'var(--p-ink-3)', marginTop: 4 }}>{helper}</div>
      )}
    </div>
  );
}

function ComboBox({ label, value, options, onChange, required, placeholder }) {
  const [focus, setFocus] = useState_p(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {label && <FieldLabel required={required}>{label}</FieldLabel>}
      <div style={{ position: 'relative' }}>
        <select
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={{
            width: '100%',
            height: 36,
            padding: '0 36px 0 12px',
            background: 'var(--p-input-bg)',
            border: 'none',
            borderRadius: 6,
            color: value ? 'var(--p-ink)' : 'var(--p-ink-3)',
            outline: focus ? `2px solid var(--p-primary)` : '1px solid var(--p-border)',
            outlineOffset: focus ? -2 : -1,
            appearance: 'none',
            WebkitAppearance: 'none',
            cursor: 'pointer',
          }}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
          ))}
        </select>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="var(--p-ink-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </div>
  );
}

function Button({ kind = 'primary', children, onClick, disabled, icon }) {
  // Vaadin Aura: filled primary, tertiary text, error filled
  const sty = {
    primary: {
      background: 'var(--p-accent)',
      color: 'var(--p-accent-text)',
      border: '1px solid transparent',
    },
    tertiary: {
      background: 'transparent',
      color: 'var(--p-ink-2)',
      border: '1px solid transparent',
    },
    error: {
      background: 'var(--p-danger)',
      color: 'var(--p-danger-text)',
      border: '1px solid transparent',
    },
    secondary: {
      background: 'var(--p-surface)',
      color: 'var(--p-ink)',
      border: '1px solid var(--p-border)',
    },
  }[kind];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        height: 36,
        padding: '0 16px',
        borderRadius: 6,
        fontSize: 14,
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        ...sty,
      }}
    >
      {icon}
      {children}
    </button>
  );
}

// The actual preview form -----------------------------------------------

function FormPreview({ theme }) {
  const [name, setName] = useState_p('Bishwajit Barua');
  const [email] = useState_p('bjaddt@gmail.com');
  const [gender, setGender] = useState_p('male');
  const [phone, setPhone] = useState_p('+354  699-1068');
  const [nationalId, setNationalId] = useState_p('010102-1234');
  const [role, setRole] = useState_p('');
  const [active, setActive] = useState_p(true);

  // Derive a soft tint of the primary for the active row & menu hover
  const primarySoftBg = useMemo(() => withAlpha(theme['primary'], 0.06), [theme]);

  // CSS vars applied to the preview root — this is where theme tokens land.
  const previewStyle = {
    '--p-primary': theme['primary'],
    '--p-menu-text': theme['menuText'],
    '--p-menu-sel-bg': theme['menuSelectedBg'],
    '--p-menu-sel-text': theme['menuSelectedText'],
    '--p-accent': theme['accent'],
    '--p-accent-text': theme['accentText'],
    '--p-danger': theme['danger'],
    '--p-danger-text': theme['dangerText'],

    // Neutrals (constant across themes)
    '--p-bg': '#f6f7fa',
    '--p-surface': '#ffffff',
    '--p-input-bg': '#ffffff',
    '--p-ink': '#1a1f2e',
    '--p-ink-2': '#4a5468',
    '--p-ink-3': '#8590a5',
    '--p-border': '#dde1e8',
    '--p-border-2': '#eef0f4',

    background: '#f6f7fa',
    color: 'var(--p-ink)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    borderRadius: 8,
    border: '1px solid #e4e7ee',
    position: 'relative',
  };

  return (
    <div className="preview-root" style={previewStyle}>
      {/* Mini app chrome inside the preview */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {/* Mini sidebar */}
        <div style={{
          width: 168,
          background: 'var(--p-primary)',
          color: 'var(--p-menu-text)',
          padding: '14px 0',
          display: 'flex', flexDirection: 'column',
          flexShrink: 0,
        }}>
          <div style={{
            padding: '0 14px 14px',
            display: 'flex', alignItems: 'center', gap: 8,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            marginBottom: 8,
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: 5,
              background: 'var(--p-accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--p-accent-text)', fontSize: 13, fontWeight: 700,
            }}>Ó</div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>Óskalistinn</div>
          </div>
          {[
            ['Dashboard', false],
            ['Wishlists', false],
            ['Wishlist access', false],
            ['Users', true],
            ['Settings', false],
            ['Logs', false],
          ].map(([label, sel]) => (
            <div key={label} style={{
              padding: '7px 14px',
              fontSize: 12,
              color: sel ? 'var(--p-menu-sel-text)' : 'var(--p-menu-text)',
              background: sel ? 'var(--p-menu-sel-bg)' : 'transparent',
              borderLeft: sel ? '2px solid var(--p-accent)' : '2px solid transparent',
              fontWeight: sel ? 600 : 400,
              cursor: 'pointer',
            }}>
              {label}
            </div>
          ))}
        </div>

        {/* Form area */}
        <div className="scroll" style={{
          flex: 1,
          padding: '20px 24px',
          overflowY: 'auto',
          minWidth: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, fontSize: 12, color: 'var(--p-ink-3)' }}>
            <span>Users</span>
            <span>›</span>
            <span style={{ color: 'var(--p-ink-2)' }}>Edit</span>
          </div>
          <h2 style={{ margin: '0 0 18px', fontSize: 18, fontWeight: 600 }}>Edit user</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxWidth: 560 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <TextField label="Name" value={name} onChange={setName} required autoFocus />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <TextField label="Email" value={email} onChange={() => {}} />
            </div>
            <ComboBox
              label="Gender"
              value={gender}
              onChange={setGender}
              options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }]}
            />
            <TextField label="Phone" value={phone} onChange={setPhone} required helper="Format: 456-7890" />
            <div style={{ gridColumn: '1 / -1' }}>
              <TextField label="National id" value={nationalId} onChange={setNationalId} />
            </div>

            {/* Active toggle */}
            <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 10, paddingTop: 2 }}>
              <Toggle checked={active} onChange={setActive} />
              <span style={{ fontSize: 13, color: 'var(--p-ink-2)' }}>Active</span>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 22 }}>
            <Button kind="primary">Save</Button>
            <Button kind="tertiary">Cancel</Button>
            <div style={{ flex: 1 }} />
            <Button kind="error">Delete</Button>
          </div>

          {/* User roles section */}
          <div style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid var(--p-border-2)',
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--p-ink-2)', marginBottom: 10 }}>User roles</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', maxWidth: 560 }}>
              <div style={{ flex: 1 }}>
                <ComboBox
                  value={role}
                  onChange={setRole}
                  options={[{ value: '', label: '' }, { value: 'admin', label: 'Admin' }, { value: 'editor', label: 'Editor' }, { value: 'viewer', label: 'Viewer' }]}
                />
              </div>
              <Button kind="primary">Add</Button>
              <Button kind="error" disabled>Delete</Button>
            </div>

            {/* Roles table */}
            <div style={{
              marginTop: 12,
              border: '1px solid var(--p-border)',
              borderRadius: 6,
              background: 'var(--p-surface)',
              overflow: 'hidden',
              maxWidth: 560,
            }}>
              <div style={{
                padding: '8px 12px',
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--p-ink-3)',
                textTransform: 'uppercase',
                letterSpacing: 0.4,
                background: primarySoftBg,
                borderBottom: '1px solid var(--p-border)',
              }}>Role</div>
              <div style={{
                padding: '10px 12px',
                fontSize: 13,
                color: 'var(--p-ink)',
                background: primarySoftBg,
                borderBottom: '1px solid var(--p-border)',
              }}>Admin</div>
              <div style={{ padding: '10px 12px', fontSize: 13, color: 'var(--p-ink-2)' }}>Editor</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange?.(!checked)}
      style={{
        width: 34, height: 20,
        borderRadius: 10,
        padding: 2,
        background: checked ? 'var(--p-primary)' : '#cdd2dc',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'background 120ms',
      }}
    >
      <span style={{
        width: 16, height: 16,
        borderRadius: '50%',
        background: '#fff',
        transform: checked ? 'translateX(14px)' : 'translateX(0)',
        transition: 'transform 120ms',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      }} />
    </button>
  );
}

// Helper: hex + alpha → rgba string
function withAlpha(hex, a) {
  const m = /^#?([a-f\d]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

Object.assign(window, { FormPreview, withAlpha });
