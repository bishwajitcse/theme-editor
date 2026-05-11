package com.lausn.themeeditor.ui.component;

import com.lausn.themeeditor.model.Theme;
import com.vaadin.flow.component.html.Div;
import com.vaadin.flow.component.html.Span;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.BiConsumer;

/**
 * Left-hand panel in the Theme Editor.
 * Renders the 8 color tokens grouped by category.  Each token row shows:
 * <ol>
 *   <li>A colored swatch button ({@link ColorPickerField}) that expands an
 *       inline devtools-style HSV picker.</li>
 *   <li>Token label and hint text.</li>
 *   <li>Current hex value (monospace).</li>
 * </ol>
 *
 * Calls {@code onColorChange(tokenKey, newHex)} on every color-changed event so
 * the parent view can debounce + persist.
 */
public class ColorTokenEditor extends Div {

    public record TokenDef(String key, String label, String hint, String group) {}

    private static final List<TokenDef> TOKEN_DEFS = List.of(
        new TokenDef("primaryColor",     "Primary",                    "Sidebar & top-bar background.",         "Brand"),
        new TokenDef("menuTextColor",    "Menu text",                  "Default menu item text.",               "Navigation"),
        new TokenDef("menuSelBgColor",   "Menu selected — background", "Background of the active menu item.",   "Navigation"),
        new TokenDef("menuSelTextColor", "Menu selected — text",       "Text of the active menu item.",         "Navigation"),
        new TokenDef("accentColor",      "Button — background",        "Primary CTA fill (Save, Add, …).",      "Buttons"),
        new TokenDef("accentTextColor",  "Button — text",              "Text on the primary CTA.",              "Buttons"),
        new TokenDef("dangerColor",      "Destructive — background",   "Delete and other dangerous actions.",   "Buttons"),
        new TokenDef("dangerTextColor",  "Destructive — text",         "Text on destructive buttons.",          "Buttons")
    );

    private final List<ColorPickerField> pickers = new ArrayList<>();
    private final List<Span> hexSpans = new ArrayList<>();

    /**
     * @param theme          the theme being edited
     * @param recentColors   recently used colors shown in each picker
     * @param onColorChange  callback: (tokenKey, newHex)
     */
    public ColorTokenEditor(Theme theme, List<String> recentColors,
                            BiConsumer<String, String> onColorChange) {
        addClassName("color-token-editor");
        getStyle()
            .set("overflow-y", "auto")
            .set("padding", "20px 24px 32px")
            .set("border-right", "1px solid #e4e7ee")
            .set("background", "#fff");

        // Header
        Span title = new Span("Color tokens");
        title.getStyle()
            .set("display", "block")
            .set("font-size", "13px").set("font-weight", "600")
            .set("color", "#1a1f2e").set("margin-bottom", "4px");
        add(title);
        Span subtitle = new Span("Click any swatch to edit. Changes apply to the preview instantly.");
        subtitle.getStyle()
            .set("display", "block")
            .set("font-size", "12px").set("color", "#8590a5").set("margin-bottom", "18px");
        add(subtitle);

        // Group tokens
        Map<String, List<TokenDef>> grouped = new LinkedHashMap<>();
        for (TokenDef def : TOKEN_DEFS) {
            grouped.computeIfAbsent(def.group(), k -> new ArrayList<>()).add(def);
        }

        grouped.forEach((group, defs) -> {
            // Group heading
            Span groupLabel = new Span(group.toUpperCase());
            groupLabel.getStyle()
                .set("display", "block")
                .set("font-size", "10.5px").set("font-weight", "700")
                .set("color", "#8590a5")
                .set("letter-spacing", "0.7px")
                .set("margin-bottom", "8px")
                .set("margin-top", "14px");
            add(groupLabel);

            for (TokenDef def : defs) {
                add(buildTokenRow(def, theme, recentColors, onColorChange));
            }
        });
    }

    private Div buildTokenRow(TokenDef def, Theme theme, List<String> recentColors,
                              BiConsumer<String, String> onColorChange) {
        Div row = new Div();
        row.addClassName("token-row");
        row.getStyle()
            .set("display", "flex")
            .set("align-items", "center")
            .set("gap", "12px")
            .set("padding", "10px 6px")
            .set("border-radius", "6px")
            .set("cursor", "pointer")
            .set("transition", "background 80ms");
        row.getElement().addEventListener("mouseenter",
            e -> row.getStyle().set("background", "#f9fafc"));
        row.getElement().addEventListener("mouseleave",
            e -> row.getStyle().set("background", "transparent"));

        // Swatch + picker
        String initialColor = theme.getColorByKey(def.key());
        ColorPickerField picker = new ColorPickerField(initialColor);
        picker.setRecentColors(recentColors);
        pickers.add(picker);

        // Hex span (updated on change)
        Span hexSpan = new Span(initialColor.toUpperCase());
        hexSpan.getStyle()
            .set("font-family", "'JetBrains Mono', ui-monospace, monospace")
            .set("font-size", "11.5px")
            .set("color", "#4a5468")
            .set("letter-spacing", "0.2px")
            .set("flex-shrink", "0");
        hexSpans.add(hexSpan);

        picker.addValueChangeListener(e -> {
            String newHex = e.getValue();
            hexSpan.setText(newHex.toUpperCase());
            onColorChange.accept(def.key(), newHex);
        });

        // Label + hint
        Div labelGroup = new Div();
        labelGroup.getStyle().set("flex", "1").set("min-width", "0");
        Span label = new Span(def.label());
        label.getStyle()
            .set("display", "block")
            .set("font-size", "13px").set("font-weight", "500").set("color", "#1a1f2e");
        Span hint = new Span(def.hint());
        hint.getStyle()
            .set("display", "block")
            .set("font-size", "11px").set("color", "#8590a5");
        labelGroup.add(label, hint);

        row.add(picker, labelGroup, hexSpan);
        return row;
    }

    /** Refreshes all picker values and hex spans when the theme object is replaced. */
    public void refresh(Theme theme, List<String> recentColors) {
        for (int i = 0; i < TOKEN_DEFS.size(); i++) {
            String color = theme.getColorByKey(TOKEN_DEFS.get(i).key());
            pickers.get(i).setValue(color);
            pickers.get(i).setRecentColors(recentColors);
            hexSpans.get(i).setText(color.toUpperCase());
        }
    }
}
