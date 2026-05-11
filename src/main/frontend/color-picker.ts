/**
 * color-picker.ts
 *
 * Custom element: <color-swatch-trigger>
 *
 * Renders a colored swatch button.  When clicked, an inline devtools-style
 * HSV picker expands below the swatch.  Fires `value-changed` (Vaadin
 * convention) whenever the picked color changes so the Java wrapper
 * (ColorPickerField) can sync the value back to the server automatically.
 *
 * Properties
 *   value   – current hex color (#rrggbb)
 *   recent  – JSON array of recently-used hex strings (up to 12)
 */

import { LitElement, html, css, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

// ─── Color math ──────────────────────────────────────────────────────────────

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

interface RGB { r: number; g: number; b: number }
interface HSV { h: number; s: number; v: number }

function hexToRgb(hex: string): RGB | null {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex({ r, g, b }: RGB): string {
  const f = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}

function rgbToHsv({ r, g, b }: RGB): HSV {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
  let h = 0;
  if (d !== 0) {
    if      (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else                 h = (rn - gn) / d + 4;
    h = h * 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

function hsvToRgb({ h, s, v }: HSV): RGB {
  const c = v * s, hh = (h % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let rp = 0, gp = 0, bp = 0;
  if      (hh < 1) { rp = c; gp = x; }
  else if (hh < 2) { rp = x; gp = c; }
  else if (hh < 3) { gp = c; bp = x; }
  else if (hh < 4) { gp = x; bp = c; }
  else if (hh < 5) { rp = x; bp = c; }
  else             { rp = c; bp = x; }
  const m = v - c;
  return { r: Math.round((rp + m) * 255), g: Math.round((gp + m) * 255), b: Math.round((bp + m) * 255) };
}

// ─── Component ───────────────────────────────────────────────────────────────

@customElement('color-swatch-trigger')
export class ColorSwatchTrigger extends LitElement {

  static styles = css`
    :host {
      display: block;
      position: relative;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }

    /* ── Swatch button ───────────────────────────────────── */
    .swatch-btn {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      border: 1px solid rgba(0,0,0,0.14);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.35);
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      background-image:
        linear-gradient(var(--swatch-color, #000), var(--swatch-color, #000)),
        conic-gradient(#ccc 0 25%, #fff 0 50%, #ccc 0 75%, #fff 0);
      background-size: cover, 10px 10px;
      transition: transform 80ms;
    }
    .swatch-btn:hover  { transform: scale(1.12); }
    .swatch-btn:active { transform: scale(0.96); }

    /* ── Picker panel ────────────────────────────────────── */
    .picker-panel {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      z-index: 9999;
      width: 248px;
      background: #fff;
      border-radius: 10px;
      box-shadow: 0 12px 32px rgba(15,23,42,.18), 0 2px 6px rgba(15,23,42,.08);
      border: 1px solid rgba(15,23,42,.08);
      padding: 12px;
      user-select: none;
    }
    .picker-panel[hidden] { display: none; }

    /* ── SV square ───────────────────────────────────────── */
    .sv-square {
      position: relative;
      width: 100%;
      height: 160px;
      border-radius: 6px;
      cursor: crosshair;
      overflow: hidden;
    }
    .sv-cursor {
      position: absolute;
      width: 14px; height: 14px;
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 0 0 1px rgba(0,0,0,.4);
      pointer-events: none;
      transform: translate(-50%, -50%);
    }

    /* ── Row: preview + hue + eyedropper ─────────────────── */
    .controls-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 12px;
    }
    .color-preview {
      width: 28px; height: 28px;
      border-radius: 6px;
      border: 1px solid rgba(0,0,0,.12);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,.4);
      flex-shrink: 0;
    }
    .strips-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .hue-strip {
      position: relative;
      height: 10px;
      border-radius: 10px;
      background: linear-gradient(to right,
        #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%);
      cursor: ew-resize;
    }
    .hue-thumb {
      position: absolute;
      top: -2px;
      width: 12px; height: 14px;
      border-radius: 4px;
      border: 2px solid #fff;
      box-shadow: 0 0 0 1px rgba(0,0,0,.4);
      pointer-events: none;
      transform: translateX(-50%);
    }
    .eyedropper-btn {
      width: 28px; height: 28px;
      padding: 0;
      border-radius: 6px;
      border: 1px solid rgba(0,0,0,.12);
      background: #f6f7fa;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .eyedropper-btn:hover { background: #eaecf1; }

    /* ── HEX + RGB inputs ────────────────────────────────── */
    .inputs-row {
      display: flex;
      gap: 6px;
      margin-top: 12px;
      align-items: flex-end;
    }
    .channel-label {
      display: flex;
      flex-direction: column;
      gap: 3px;
      align-items: center;
    }
    .channel-label span {
      font-size: 10px;
      font-weight: 600;
      color: #8590a5;
      letter-spacing: 0.4px;
      text-transform: uppercase;
    }
    .channel-input {
      height: 26px;
      border-radius: 4px;
      border: 1px solid #d4d8e0;
      font-size: 12px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      text-align: center;
      color: #1a1f2e;
      background: #fff;
      padding: 0 4px;
      outline: none;
      width: 100%;
      box-sizing: border-box;
    }
    .channel-input:focus { border-color: #4a86ff; }
    .hex-wrap { flex: 1; }
    .rgb-wrap { width: 42px; flex-shrink: 0; }

    /* ── Recent swatches ─────────────────────────────────── */
    .recent-section {
      margin-top: 12px;
      border-top: 1px solid #eef0f4;
      padding-top: 10px;
    }
    .recent-label {
      font-size: 10px;
      font-weight: 600;
      color: #8590a5;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      margin-bottom: 6px;
    }
    .recent-swatches { display: flex; gap: 6px; flex-wrap: wrap; }
    .recent-swatch {
      width: 18px; height: 18px;
      border-radius: 4px;
      border: 1px solid rgba(0,0,0,.12);
      cursor: pointer;
      padding: 0;
    }
    .recent-swatch:hover { transform: scale(1.15); }
  `;

  // ── Properties (synced from Java via Vaadin) ──────────────────────────────
  @property({ type: String }) value = '#000000';
  @property({ type: String }) recent = '[]';   // JSON string of hex[] from Java

  // ── Internal state ────────────────────────────────────────────────────────
  @state() private open = false;
  @state() private hsv: HSV = { h: 0, s: 0, v: 0 };
  @state() private hexInput = '000000';
  @state() private rgbR = 0;
  @state() private rgbG = 0;
  @state() private rgbB = 0;

  // Track last emitted so we don't fire on our own prop updates
  private lastEmitted = '#000000';

  // Close-on-outside-click handler
  private outsideHandler: ((e: MouseEvent) => void) | null = null;

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  override updated(changed: PropertyValues) {
    if (changed.has('value') && this.value !== this.lastEmitted) {
      const rgb = hexToRgb(this.value);
      if (rgb) {
        this.hsv     = rgbToHsv(rgb);
        this.hexInput = this.value.replace('#', '').toUpperCase();
        this.rgbR = rgb.r; this.rgbG = rgb.g; this.rgbB = rgb.b;
      }
    }
    if (changed.has('open')) {
      if (this.open) {
        // Small delay so the current click doesn't immediately close the panel
        setTimeout(() => {
          this.outsideHandler = (e: MouseEvent) => {
            if (!this.contains(e.target as Node)) this.close();
          };
          document.addEventListener('mousedown', this.outsideHandler);
        }, 0);
      } else {
        if (this.outsideHandler) {
          document.removeEventListener('mousedown', this.outsideHandler);
          this.outsideHandler = null;
        }
      }
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    if (this.outsideHandler) {
      document.removeEventListener('mousedown', this.outsideHandler);
    }
  }

  // ── Derived values ────────────────────────────────────────────────────────

  private get currentHex() { return rgbToHex(hsvToRgb(this.hsv)); }
  private get hueOnlyColor() { return rgbToHex(hsvToRgb({ h: this.hsv.h, s: 1, v: 1 })); }
  private get recentList(): string[] {
    try { return JSON.parse(this.recent); } catch { return []; }
  }

  // ── Emit helpers ──────────────────────────────────────────────────────────

  private emit(hex: string) {
    this.lastEmitted = hex;
    this.value = hex;
    // Vaadin AbstractSinglePropertyField listens for this event
    this.dispatchEvent(new CustomEvent('value-changed', {
      detail: { value: hex },
      bubbles: true,
      composed: true,
    }));
  }

  private syncFromHsv() {
    const hex = this.currentHex;
    const rgb = hsvToRgb(this.hsv);
    this.hexInput = hex.replace('#', '').toUpperCase();
    this.rgbR = rgb.r; this.rgbG = rgb.g; this.rgbB = rgb.b;
    this.emit(hex);
  }

  // ── Drag: SV square ───────────────────────────────────────────────────────

  private onSvDown(e: PointerEvent) {
    e.preventDefault();
    const el = this.renderRoot.querySelector('.sv-square') as HTMLElement;
    if (!el) return;
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      this.hsv = { ...this.hsv,
        s: clamp(ev.clientX - r.left, 0, r.width)  / r.width,
        v: 1 - clamp(ev.clientY - r.top, 0, r.height) / r.height,
      };
      this.syncFromHsv();
    };
    const up = () => { window.removeEventListener('pointermove', move as any); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move as any);
    window.addEventListener('pointerup', up);
    move(e);
  }

  // ── Drag: hue strip ───────────────────────────────────────────────────────

  private onHueDown(e: PointerEvent) {
    e.preventDefault();
    const el = this.renderRoot.querySelector('.hue-strip') as HTMLElement;
    if (!el) return;
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      this.hsv = { ...this.hsv, h: (clamp(ev.clientX - r.left, 0, r.width) / r.width) * 360 };
      this.syncFromHsv();
    };
    const up = () => { window.removeEventListener('pointermove', move as any); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move as any);
    window.addEventListener('pointerup', up);
    move(e);
  }

  // ── HEX input ─────────────────────────────────────────────────────────────

  private commitHex() {
    const rgb = hexToRgb('#' + this.hexInput);
    if (rgb) { this.hsv = rgbToHsv(rgb); this.syncFromHsv(); }
    else { this.hexInput = this.currentHex.replace('#', '').toUpperCase(); }
  }

  // ── RGB channels ──────────────────────────────────────────────────────────

  private setChannel(ch: 'r' | 'g' | 'b', raw: string) {
    const n = parseInt(raw, 10);
    if (isNaN(n)) return;
    const rgb = hsvToRgb(this.hsv);
    const next = { ...rgb, [ch]: clamp(n, 0, 255) };
    this.hsv = rgbToHsv(next);
    if (ch === 'r') this.rgbR = next.r;
    if (ch === 'g') this.rgbG = next.g;
    if (ch === 'b') this.rgbB = next.b;
    this.emit(rgbToHex(next));
  }

  // ── Eyedropper ────────────────────────────────────────────────────────────

  private async pickEyedropper() {
    if (!('EyeDropper' in window)) return;
    try {
      const ed = new (window as any).EyeDropper();
      const res = await ed.open();
      const rgb = hexToRgb(res.sRGBHex);
      if (rgb) { this.hsv = rgbToHsv(rgb); this.syncFromHsv(); }
    } catch { /* user cancelled */ }
  }

  private close() { this.open = false; }

  // ── Render ────────────────────────────────────────────────────────────────

  override render() {
    const hex      = this.currentHex;
    const hueColor = this.hueOnlyColor;
    const recentColors = this.recentList;

    return html`
      <!-- Swatch trigger -->
      <button
        class="swatch-btn"
        style="--swatch-color: ${this.value}"
        @click=${() => { this.open = !this.open; }}
        title="Click to edit color"
        aria-label="Color picker, current: ${this.value}"
        aria-expanded=${this.open}
      ></button>

      <!-- Picker panel -->
      <div class="picker-panel" ?hidden=${!this.open} role="dialog" aria-label="Color picker">

        <!-- SV square -->
        <div class="sv-square"
             style="background: linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${hueColor});"
             @pointerdown=${this.onSvDown}>
          <div class="sv-cursor"
               style="left:${this.hsv.s * 100}%;top:${(1 - this.hsv.v) * 100}%;background:${hex};"></div>
        </div>

        <!-- Controls row -->
        <div class="controls-row">
          <div class="color-preview" style="background:${hex};"></div>
          <div class="strips-col">
            <div class="hue-strip" @pointerdown=${this.onHueDown}>
              <div class="hue-thumb" style="left:${(this.hsv.h / 360) * 100}%;background:${hueColor};"></div>
            </div>
          </div>
          ${'EyeDropper' in window ? html`
            <button class="eyedropper-btn" title="Pick color from screen"
                    @click=${this.pickEyedropper}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                   stroke="#4a5468" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/>
                <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>
              </svg>
            </button>` : ''}
        </div>

        <!-- HEX + RGB inputs -->
        <div class="inputs-row">
          <label class="channel-label hex-wrap">
            <input class="channel-input" type="text"
                   .value=${this.hexInput}
                   @input=${(e: Event) => {
                     this.hexInput = (e.target as HTMLInputElement).value
                       .replace(/[^0-9a-f]/gi,'').slice(0,6).toUpperCase();
                   }}
                   @blur=${this.commitHex}
                   @keydown=${(e: KeyboardEvent) => { if (e.key === 'Enter') this.commitHex(); }}
                   maxlength="6" />
            <span>HEX</span>
          </label>
          <label class="channel-label rgb-wrap">
            <input class="channel-input" type="text" .value=${String(this.rgbR)}
                   @change=${(e: Event) => this.setChannel('r', (e.target as HTMLInputElement).value)} />
            <span>R</span>
          </label>
          <label class="channel-label rgb-wrap">
            <input class="channel-input" type="text" .value=${String(this.rgbG)}
                   @change=${(e: Event) => this.setChannel('g', (e.target as HTMLInputElement).value)} />
            <span>G</span>
          </label>
          <label class="channel-label rgb-wrap">
            <input class="channel-input" type="text" .value=${String(this.rgbB)}
                   @change=${(e: Event) => this.setChannel('b', (e.target as HTMLInputElement).value)} />
            <span>B</span>
          </label>
        </div>

        <!-- Recent swatches -->
        ${recentColors.length > 0 ? html`
          <div class="recent-section">
            <div class="recent-label">Recent</div>
            <div class="recent-swatches">
              ${recentColors.slice(0, 12).map(c => html`
                <button class="recent-swatch" style="background:${c};" title="${c}"
                        @click=${() => {
                          const rgb = hexToRgb(c);
                          if (rgb) { this.hsv = rgbToHsv(rgb); this.syncFromHsv(); }
                        }}></button>
              `)}
            </div>
          </div>` : ''}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'color-swatch-trigger': ColorSwatchTrigger;
  }
}
