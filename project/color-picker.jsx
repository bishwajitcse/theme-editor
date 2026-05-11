// Devtools-style color picker
// Provides: hexToRgb, rgbToHex, rgbToHsv, hsvToRgb, ColorPicker, ColorSwatch

const { useState, useEffect, useRef, useCallback, useMemo } = React;

// --- color math ---------------------------------------------------------

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function hexToRgb(hex) {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex({ r, g, b }) {
  const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return '#' + to(r) + to(g) + to(b);
}

function rgbToHsv({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

function hsvToRgb({ h, s, v }) {
  const c = v * s;
  const hh = (h % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let rp = 0, gp = 0, bp = 0;
  if (hh >= 0 && hh < 1) { rp = c; gp = x; }
  else if (hh < 2) { rp = x; gp = c; }
  else if (hh < 3) { gp = c; bp = x; }
  else if (hh < 4) { gp = x; bp = c; }
  else if (hh < 5) { rp = x; bp = c; }
  else { rp = c; bp = x; }
  const m = v - c;
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

function relLuminance({ r, g, b }) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(hexA, hexB) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  if (!a || !b) return 1;
  const la = relLuminance(a), lb = relLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

// --- color swatch (used in token list rows) -----------------------------

function ColorSwatch({ color, size = 28, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      style={{
        width: size, height: size, padding: 0,
        borderRadius: 6,
        border: '1px solid rgba(0,0,0,0.12)',
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.4)',
        background:
          `linear-gradient(${color}, ${color}),` +
          'conic-gradient(#ccc 0 25%, #fff 0 50%, #ccc 0 75%, #fff 0)',
        backgroundSize: 'cover, 10px 10px',
        cursor: 'pointer',
        position: 'relative',
        flexShrink: 0,
      }}
    />
  );
}

// --- the picker ---------------------------------------------------------

function ColorPicker({ value, onChange, onClose, recent = [], onPickRecent }) {
  // Internal canonical state: { h, s, v } so the SV square / hue strip remain
  // stable as the user drags through zero-saturation regions.
  const initialRgb = useMemo(() => hexToRgb(value) || { r: 0, g: 0, b: 0 }, []);
  const [hsv, setHsv] = useState(() => rgbToHsv(initialRgb));
  const [hexInput, setHexInput] = useState(value.replace('#', '').toUpperCase());

  const rgb = useMemo(() => hsvToRgb(hsv), [hsv]);
  const hex = useMemo(() => rgbToHex(rgb), [rgb]);

  // Push hex up when the user changes the color
  const lastEmitted = useRef(value);
  useEffect(() => {
    if (hex.toLowerCase() !== lastEmitted.current.toLowerCase()) {
      lastEmitted.current = hex;
      onChange(hex);
      setHexInput(hex.replace('#', '').toUpperCase());
    }
  }, [hex]);

  // --- SV square drag handling
  const svRef = useRef(null);
  const onSvPointerDown = useCallback((e) => {
    e.preventDefault();
    const el = svRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const move = (ev) => {
      const x = clamp(ev.clientX - rect.left, 0, rect.width);
      const y = clamp(ev.clientY - rect.top, 0, rect.height);
      setHsv(prev => ({ ...prev, s: x / rect.width, v: 1 - y / rect.height }));
    };
    move(e);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }, []);

  // --- Hue strip drag handling
  const hueRef = useRef(null);
  const onHuePointerDown = useCallback((e) => {
    e.preventDefault();
    const el = hueRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const move = (ev) => {
      const x = clamp(ev.clientX - rect.left, 0, rect.width);
      setHsv(prev => ({ ...prev, h: (x / rect.width) * 360 }));
    };
    move(e);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }, []);

  // --- HEX input
  const commitHex = () => {
    const parsed = hexToRgb('#' + hexInput);
    if (parsed) {
      setHsv(rgbToHsv(parsed));
    } else {
      setHexInput(hex.replace('#', '').toUpperCase());
    }
  };

  // --- RGB input handlers
  const setChannel = (key, raw) => {
    const n = parseInt(raw, 10);
    if (Number.isNaN(n)) return;
    const next = { ...rgb, [key]: clamp(n, 0, 255) };
    setHsv(rgbToHsv(next));
  };

  // --- Eyedropper
  const eyedropperAvailable = typeof window !== 'undefined' && 'EyeDropper' in window;
  const onEyedropper = async () => {
    try {
      const ed = new window.EyeDropper();
      const result = await ed.open();
      const parsed = hexToRgb(result.sRGBHex);
      if (parsed) setHsv(rgbToHsv(parsed));
    } catch (_) { /* user cancelled */ }
  };

  // Close on outside click
  const rootRef = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) onClose?.();
    };
    // Defer one tick so the click that opened us doesn't close us
    const t = setTimeout(() => document.addEventListener('mousedown', handler), 0);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', handler); };
  }, [onClose]);

  // Close on escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const hueColor = rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1 }));

  return (
    <div
      ref={rootRef}
      style={{
        width: 248,
        background: '#ffffff',
        borderRadius: 10,
        boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18), 0 2px 6px rgba(15, 23, 42, 0.08)',
        border: '1px solid rgba(15,23,42,0.08)',
        padding: 12,
        userSelect: 'none',
        fontFamily: 'inherit',
      }}
    >
      {/* SV square */}
      <div
        ref={svRef}
        onPointerDown={onSvPointerDown}
        style={{
          position: 'relative',
          width: '100%',
          height: 160,
          borderRadius: 6,
          background:
            `linear-gradient(to top, #000, transparent),` +
            `linear-gradient(to right, #fff, ${hueColor})`,
          cursor: 'crosshair',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: `calc(${hsv.s * 100}% - 7px)`,
            top: `calc(${(1 - hsv.v) * 100}% - 7px)`,
            width: 14, height: 14, borderRadius: '50%',
            border: '2px solid #fff',
            boxShadow: '0 0 0 1px rgba(0,0,0,0.4)',
            pointerEvents: 'none',
            background: hex,
          }}
        />
      </div>

      {/* Hue + preview row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
        <div
          style={{
            width: 28, height: 28, borderRadius: 6,
            border: '1px solid rgba(0,0,0,0.12)',
            background: hex,
            flexShrink: 0,
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.4)',
          }}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {/* Hue strip */}
          <div
            ref={hueRef}
            onPointerDown={onHuePointerDown}
            style={{
              position: 'relative',
              height: 10, borderRadius: 10,
              background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
              cursor: 'ew-resize',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: `calc(${(hsv.h / 360) * 100}% - 6px)`,
                top: -2,
                width: 12, height: 14,
                borderRadius: 4,
                border: '2px solid #fff',
                boxShadow: '0 0 0 1px rgba(0,0,0,0.4)',
                background: hueColor,
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
        {eyedropperAvailable && (
          <button
            type="button"
            onClick={onEyedropper}
            title="Pick a color from the page"
            style={{
              width: 28, height: 28, padding: 0, borderRadius: 6,
              border: '1px solid rgba(0,0,0,0.12)',
              background: '#f6f7fa',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a5468" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m2 22 1-1h3l9-9" />
              <path d="M3 21v-3l9-9" />
              <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
            </svg>
          </button>
        )}
      </div>

      {/* HEX + RGB inputs */}
      <div style={{ display: 'flex', gap: 6, marginTop: 12, alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 90px' }}>
          <ChannelInput
            label="HEX"
            value={hexInput}
            prefix="#"
            onChange={(v) => setHexInput(v.replace(/[^0-9a-f]/gi, '').slice(0, 6).toUpperCase())}
            onBlur={commitHex}
            onKeyDown={(e) => e.key === 'Enter' && commitHex()}
            width={null}
          />
        </div>
        <ChannelInput label="R" value={String(rgb.r)} onChange={(v) => setChannel('r', v)} width={42} />
        <ChannelInput label="G" value={String(rgb.g)} onChange={(v) => setChannel('g', v)} width={42} />
        <ChannelInput label="B" value={String(rgb.b)} onChange={(v) => setChannel('b', v)} width={42} />
      </div>

      {/* Recent swatches */}
      {recent.length > 0 && (
        <div style={{ marginTop: 12, borderTop: '1px solid #eef0f4', paddingTop: 10 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#8590a5', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 6 }}>
            Recent
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {recent.slice(0, 10).map((c, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  const parsed = hexToRgb(c);
                  if (parsed) setHsv(rgbToHsv(parsed));
                  onPickRecent?.(c);
                }}
                title={c}
                style={{
                  width: 18, height: 18, padding: 0, borderRadius: 4,
                  border: '1px solid rgba(0,0,0,0.12)',
                  background: c,
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ChannelInput({ label, value, onChange, onBlur, onKeyDown, prefix, width = 36 }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: width === null ? 1 : '0 0 auto' }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        style={{
          width: width === null ? '100%' : width,
          height: 26,
          padding: prefix ? '0 6px 0 16px' : '0 6px',
          borderRadius: 4,
          border: '1px solid #d4d8e0',
          fontSize: 12,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          textAlign: 'center',
          color: '#1a1f2e',
          background: prefix ? `linear-gradient(to right, #f6f7fa 13px, transparent 13px)` : '#fff',
        }}
      />
      <span style={{ fontSize: 10, fontWeight: 600, color: '#8590a5', textAlign: 'center', letterSpacing: 0.4 }}>
        {label}
      </span>
    </label>
  );
}

Object.assign(window, {
  ColorPicker, ColorSwatch,
  hexToRgb, rgbToHex, rgbToHsv, hsvToRgb, contrastRatio,
});
