package com.lausn.themeeditor.util;

/**
 * Server-side color math — mirrors the JavaScript helpers in color-picker.ts.
 * All inputs and outputs use 7-character hex strings (#rrggbb, lower-case).
 */
public final class ColorUtils {

    private ColorUtils() {}

    // ── Parse / format ────────────────────────────────────────────────────────

    public static int[] hexToRgb(String hex) {
        String h = hex.replace("#", "").strip();
        if (h.length() == 3) {
            h = "" + h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1)
                + h.charAt(2) + h.charAt(2);
        }
        if (h.length() != 6) throw new IllegalArgumentException("Invalid hex: " + hex);
        int n = Integer.parseUnsignedInt(h, 16);
        return new int[]{ (n >> 16) & 0xFF, (n >> 8) & 0xFF, n & 0xFF };
    }

    public static String rgbToHex(int r, int g, int b) {
        return String.format("#%02x%02x%02x",
                clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255));
    }

    // ── WCAG contrast ratio ───────────────────────────────────────────────────

    /**
     * Returns the WCAG 2.1 contrast ratio between two hex colors (1–21).
     */
    public static double contrastRatio(String hexA, String hexB) {
        double la = relativeLuminance(hexA);
        double lb = relativeLuminance(hexB);
        double hi = Math.max(la, lb);
        double lo = Math.min(la, lb);
        return (hi + 0.05) / (lo + 0.05);
    }

    public static String wcagGrade(double ratio) {
        if (ratio >= 7.0)  return "AAA";
        if (ratio >= 4.5)  return "AA";
        if (ratio >= 3.0)  return "AA Large";
        return "Fail";
    }

    // ── Alpha blending ────────────────────────────────────────────────────────

    /** Returns an rgba(…) CSS string for the given hex + alpha (0–1). */
    public static String withAlpha(String hex, double alpha) {
        int[] rgb = hexToRgb(hex);
        return String.format("rgba(%d,%d,%d,%.2f)", rgb[0], rgb[1], rgb[2], alpha);
    }

    // ── Darken / lighten ──────────────────────────────────────────────────────

    public static String darken(String hex, double amount) {
        int[] rgb = hexToRgb(hex);
        double[] hsv = rgbToHsv(rgb[0], rgb[1], rgb[2]);
        hsv[2] = clamp(hsv[2] - amount, 0, 1);
        int[] result = hsvToRgb(hsv[0], hsv[1], hsv[2]);
        return rgbToHex(result[0], result[1], result[2]);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private static double relativeLuminance(String hex) {
        int[] rgb = hexToRgb(hex);
        double r = linearize(rgb[0] / 255.0);
        double g = linearize(rgb[1] / 255.0);
        double b = linearize(rgb[2] / 255.0);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    private static double linearize(double s) {
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }

    private static double[] rgbToHsv(int r, int g, int b) {
        double rn = r / 255.0, gn = g / 255.0, bn = b / 255.0;
        double max = Math.max(rn, Math.max(gn, bn));
        double min = Math.min(rn, Math.min(gn, bn));
        double d = max - min;
        double h = 0;
        if (d != 0) {
            if (max == rn)      h = ((gn - bn) / d) % 6;
            else if (max == gn) h = (bn - rn) / d + 2;
            else                h = (rn - gn) / d + 4;
            h *= 60;
            if (h < 0) h += 360;
        }
        double s = max == 0 ? 0 : d / max;
        return new double[]{ h, s, max };
    }

    private static int[] hsvToRgb(double h, double s, double v) {
        double c = v * s;
        double hh = (h % 360) / 60;
        double x = c * (1 - Math.abs((hh % 2) - 1));
        double rp = 0, gp = 0, bp = 0;
        if      (hh < 1) { rp = c; gp = x; }
        else if (hh < 2) { rp = x; gp = c; }
        else if (hh < 3) { gp = c; bp = x; }
        else if (hh < 4) { gp = x; bp = c; }
        else if (hh < 5) { rp = x; bp = c; }
        else             { rp = c; bp = x; }
        double m = v - c;
        return new int[]{
            (int) Math.round((rp + m) * 255),
            (int) Math.round((gp + m) * 255),
            (int) Math.round((bp + m) * 255)
        };
    }

    private static double clamp(double v, double min, double max) {
        return Math.max(min, Math.min(max, v));
    }

    private static int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }
}
