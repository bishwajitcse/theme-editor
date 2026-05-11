package com.lausn.themeeditor.ui.component;

import com.lausn.themeeditor.model.Theme;
import com.lausn.themeeditor.util.ColorUtils;
import com.vaadin.flow.component.html.Div;
import com.vaadin.flow.component.html.Span;

import java.util.List;

/**
 * WCAG 2.1 contrast ratio panel.
 * Shows four foreground/background pairs with their contrast ratio and grade.
 */
public class ContrastChecker extends Div {

    private record ContrastPair(String label, String fgKey, String bgKey) {}

    private static final List<ContrastPair> PAIRS = List.of(
        new ContrastPair("Button text on background",   "accentTextColor", "accentColor"),
        new ContrastPair("Destructive text on background", "dangerTextColor", "dangerColor"),
        new ContrastPair("Menu text on primary",        "menuTextColor",   "primaryColor"),
        new ContrastPair("Selected menu on nav",        "menuSelTextColor","menuSelBgColor")
    );

    private final List<Div> rows;

    public ContrastChecker(Theme theme) {
        addClassName("contrast-checker");
        getStyle()
            .set("margin-top", "8px")
            .set("padding", "12px")
            .set("background", "#f6f7fa")
            .set("border-radius", "8px")
            .set("border", "1px solid #eef0f4");

        Span heading = new Span("Contrast check");
        heading.getStyle()
            .set("display", "block")
            .set("font-size", "11px")
            .set("font-weight", "700")
            .set("color", "#8590a5")
            .set("text-transform", "uppercase")
            .set("letter-spacing", "0.5px")
            .set("margin-bottom", "8px");
        add(heading);

        rows = PAIRS.stream().map(pair -> {
            Div row = new Div();
            row.addClassName("contrast-row");
            add(row);
            return row;
        }).toList();

        refresh(theme);
    }

    /** Call whenever a color token changes to update the ratios. */
    public void refresh(Theme theme) {
        for (int i = 0; i < PAIRS.size(); i++) {
            ContrastPair pair = PAIRS.get(i);
            Div row = rows.get(i);
            renderRow(row, pair.label(),
                      theme.getColorByKey(pair.fgKey()),
                      theme.getColorByKey(pair.bgKey()));
        }
    }

    private void renderRow(Div row, String label, String fg, String bg) {
        row.removeAll();
        row.getStyle()
            .set("display", "flex")
            .set("align-items", "center")
            .set("gap", "10px")
            .set("padding", "5px 0")
            .set("font-size", "11.5px");

        // Sample "Aa" swatch
        Div sample = new Div();
        sample.setText("Aa");
        sample.getStyle()
            .set("width", "36px")
            .set("height", "22px")
            .set("border-radius", "4px")
            .set("background", bg)
            .set("color", fg)
            .set("display", "flex")
            .set("align-items", "center")
            .set("justify-content", "center")
            .set("font-weight", "700")
            .set("font-size", "11px")
            .set("flex-shrink", "0")
            .set("border", "1px solid rgba(0,0,0,0.08)");
        row.add(sample);

        // Label
        Span lbl = new Span(label);
        lbl.getStyle().set("flex", "1").set("color", "#4a5468");
        row.add(lbl);

        // Ratio
        double ratio = ColorUtils.contrastRatio(fg, bg);
        Span ratioSpan = new Span(String.format("%.2f", ratio));
        ratioSpan.getStyle()
            .set("font-family", "'JetBrains Mono', ui-monospace, monospace")
            .set("font-size", "11px")
            .set("color", "#8590a5");
        row.add(ratioSpan);

        // Grade badge
        String grade = ColorUtils.wcagGrade(ratio);
        String badgeColor, badgeBg;
        if ("Fail".equals(grade)) {
            badgeColor = "#c8323a"; badgeBg = "#fdeaea";
        } else if ("AA Large".equals(grade)) {
            badgeColor = "#b07820"; badgeBg = "#fdf3e3";
        } else {
            badgeColor = "#1f7a47"; badgeBg = "#e3f5ec";
        }
        Span gradeBadge = new Span(grade);
        gradeBadge.getStyle()
            .set("font-size", "10px")
            .set("font-weight", "700")
            .set("color", badgeColor)
            .set("background", badgeBg)
            .set("padding", "1px 5px")
            .set("border-radius", "3px")
            .set("min-width", "54px")
            .set("text-align", "center");
        row.add(gradeBadge);
    }
}
