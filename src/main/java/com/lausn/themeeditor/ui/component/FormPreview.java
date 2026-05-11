package com.lausn.themeeditor.ui.component;

import com.lausn.themeeditor.model.Theme;
import com.vaadin.flow.component.html.Div;
import com.vaadin.flow.component.html.Span;

/**
 * Live form preview pane — a miniature replica of the app UI (sidebar + edit-user
 * form) rendered entirely using CSS custom properties so a single
 * {@link #applyTheme(Theme)} call instantly re-themes everything without a full
 * re-render.
 */
public class FormPreview extends Div {

    public FormPreview(Theme theme) {
        addClassName("form-preview-root");
        getStyle()
            .set("height", "100%")
            .set("display", "flex")
            .set("flex-direction", "column")
            .set("overflow", "hidden")
            .set("border-radius", "8px")
            .set("border", "1px solid #e4e7ee")
            .set("background", "#f6f7fa")
            .set("position", "relative");

        Div inner = new Div();
        inner.getStyle()
            .set("display", "flex")
            .set("flex", "1")
            .set("min-height", "0")
            .set("overflow", "hidden");

        inner.add(buildSidebar());
        inner.add(buildFormArea());
        add(inner);

        applyTheme(theme);
    }

    /**
     * Updates all scoped CSS custom properties so every child element
     * that references a {@code var(--p-*)} immediately reflects the new palette.
     */
    public void applyTheme(Theme theme) {
        getElement().getStyle()
            .set("--p-primary",         theme.getPrimaryColor())
            .set("--p-menu-text",        theme.getMenuTextColor())
            .set("--p-menu-sel-bg",      theme.getMenuSelBgColor())
            .set("--p-menu-sel-text",    theme.getMenuSelTextColor())
            .set("--p-accent",           theme.getAccentColor())
            .set("--p-accent-text",      theme.getAccentTextColor())
            .set("--p-danger",           theme.getDangerColor())
            .set("--p-danger-text",      theme.getDangerTextColor())
            // Neutral tokens (not theme-driven)
            .set("--p-bg",       "#f6f7fa")
            .set("--p-surface",  "#ffffff")
            .set("--p-ink",      "#1a1f2e")
            .set("--p-ink-2",    "#4a5468")
            .set("--p-ink-3",    "#8590a5")
            .set("--p-border",   "#dde1e8")
            .set("--p-border-2", "#eef0f4");
    }

    // ── Mini sidebar ──────────────────────────────────────────────────────────

    private Div buildSidebar() {
        Div sidebar = new Div();
        sidebar.getStyle()
            .set("width", "168px")
            .set("background", "var(--p-primary)")
            .set("color", "var(--p-menu-text)")
            .set("padding", "14px 0")
            .set("display", "flex")
            .set("flex-direction", "column")
            .set("flex-shrink", "0");

        // Brand row
        Div brand = new Div();
        brand.getStyle()
            .set("padding", "0 14px 14px")
            .set("display", "flex")
            .set("align-items", "center")
            .set("gap", "8px")
            .set("border-bottom", "1px solid rgba(255,255,255,0.08)")
            .set("margin-bottom", "8px");
        Div logo = new Div();
        logo.setText("Ó");
        logo.getStyle()
            .set("width", "22px").set("height", "22px")
            .set("border-radius", "5px")
            .set("background", "var(--p-accent)")
            .set("color", "var(--p-accent-text)")
            .set("display", "flex").set("align-items", "center").set("justify-content", "center")
            .set("font-size", "13px").set("font-weight", "700");
        Span brandName = new Span("App name");
        brandName.getStyle().set("color", "#fff").set("font-weight", "600").set("font-size", "13px");
        brand.add(logo, brandName);
        sidebar.add(brand);

        // Nav items
        String[][] navItems = {
            {"Dashboard", "false"},
            {"Wishlists",  "false"},
            {"Users",      "true"},
            {"Settings",   "false"},
            {"Logs",       "false"},
        };
        for (String[] item : navItems) {
            sidebar.add(buildNavItem(item[0], Boolean.parseBoolean(item[1])));
        }
        return sidebar;
    }

    private Div buildNavItem(String label, boolean selected) {
        Div item = new Div();
        item.setText(label);
        String bg    = selected ? "var(--p-menu-sel-bg)"   : "transparent";
        String color = selected ? "var(--p-menu-sel-text)" : "var(--p-menu-text)";
        String border = selected
            ? "2px solid var(--p-accent)"
            : "2px solid transparent";
        item.getStyle()
            .set("padding", "7px 14px")
            .set("font-size", "12px")
            .set("color", color)
            .set("background", bg)
            .set("border-left", border)
            .set("font-weight", selected ? "600" : "400")
            .set("cursor", "pointer");
        return item;
    }

    // ── Form area ─────────────────────────────────────────────────────────────

    private Div buildFormArea() {
        Div area = new Div();
        area.addClassName("preview-scroll");
        area.getStyle()
            .set("flex", "1")
            .set("padding", "20px 24px")
            .set("overflow-y", "auto")
            .set("min-width", "0");

        // Breadcrumb
        Div breadcrumb = new Div();
        breadcrumb.setText("Users › Edit");
        breadcrumb.getStyle()
            .set("font-size", "12px").set("color", "var(--p-ink-3)").set("margin-bottom", "4px");
        area.add(breadcrumb);

        // Heading
        Span heading = new Span("Edit user");
        heading.getStyle()
            .set("display", "block")
            .set("font-size", "18px")
            .set("font-weight", "600")
            .set("margin-bottom", "18px");
        area.add(heading);

        // Form grid
        Div grid = new Div();
        grid.getStyle()
            .set("display", "grid")
            .set("grid-template-columns", "1fr 1fr")
            .set("gap", "14px")
            .set("max-width", "560px");

        grid.add(spanCol(previewField("Name", "Bishwajit Barua")));
        grid.add(spanCol(previewField("Email", "user@example.com")));
        grid.add(previewSelect("Gender", "Male"));
        grid.add(previewField("Phone", "+354 699-1068"));
        grid.add(spanCol(previewField("National ID", "010102-1234")));
        grid.add(spanCol(previewToggle()));
        area.add(grid);

        // Action buttons
        Div buttons = new Div();
        buttons.getStyle()
            .set("display", "flex")
            .set("align-items", "center")
            .set("gap", "8px")
            .set("margin-top", "22px");
        buttons.add(previewButton("Save", "primary"));
        buttons.add(previewButton("Cancel", "tertiary"));
        Div spacer = new Div();
        spacer.getStyle().set("flex", "1");
        buttons.add(spacer);
        buttons.add(previewButton("Delete", "danger"));
        area.add(buttons);

        // Roles section
        area.add(buildRolesSection());

        return area;
    }

    private Div buildRolesSection() {
        Div section = new Div();
        section.getStyle()
            .set("margin-top", "28px")
            .set("padding-top", "18px")
            .set("border-top", "1px solid var(--p-border-2)");

        Span heading = new Span("User roles");
        heading.getStyle()
            .set("display", "block")
            .set("font-size", "13px").set("font-weight", "600")
            .set("color", "var(--p-ink-2)").set("margin-bottom", "10px");
        section.add(heading);

        Div row = new Div();
        row.getStyle()
            .set("display", "flex").set("gap", "8px").set("align-items", "flex-end")
            .set("max-width", "560px");
        row.add(previewSelect(null, "Admin"));
        row.add(previewButton("Add", "primary"));
        row.add(previewButton("Delete", "danger-outline"));
        section.add(row);

        // Roles table
        Div table = new Div();
        table.getStyle()
            .set("margin-top", "12px")
            .set("border", "1px solid var(--p-border)")
            .set("border-radius", "6px")
            .set("background", "var(--p-surface)")
            .set("overflow", "hidden")
            .set("max-width", "560px");
        table.add(tableRow("Role", true, true));
        table.add(tableRow("Admin", false, true));
        table.add(tableRow("Editor", false, false));
        section.add(table);

        return section;
    }

    // ── Preview sub-components ────────────────────────────────────────────────

    private Div previewField(String label, String value) {
        Div wrap = new Div();
        if (label != null) {
            Span lbl = new Span(label);
            lbl.getStyle()
                .set("display", "block").set("font-size", "12px")
                .set("font-weight", "500").set("color", "var(--p-ink-2)").set("margin-bottom", "4px");
            wrap.add(lbl);
        }
        Div input = new Div();
        input.setText(value);
        input.getStyle()
            .set("height", "36px").set("padding", "0 12px")
            .set("background", "var(--p-surface)")
            .set("border", "1px solid var(--p-border)")
            .set("border-radius", "6px")
            .set("color", "var(--p-ink)")
            .set("font-size", "13px")
            .set("display", "flex").set("align-items", "center");
        wrap.add(input);
        return wrap;
    }

    private Div previewSelect(String label, String value) {
        Div wrap = new Div();
        wrap.getStyle().set("flex", "1");
        if (label != null) {
            Span lbl = new Span(label);
            lbl.getStyle()
                .set("display", "block").set("font-size", "12px")
                .set("font-weight", "500").set("color", "var(--p-ink-2)").set("margin-bottom", "4px");
            wrap.add(lbl);
        }
        Div select = new Div();
        select.setText(value + " ▾");
        select.getStyle()
            .set("height", "36px").set("padding", "0 12px")
            .set("background", "var(--p-surface)")
            .set("border", "1px solid var(--p-border)")
            .set("border-radius", "6px")
            .set("color", "var(--p-ink)")
            .set("font-size", "13px")
            .set("display", "flex").set("align-items", "center");
        wrap.add(select);
        return wrap;
    }

    private Div previewToggle() {
        Div wrap = new Div();
        wrap.getStyle()
            .set("display", "flex").set("align-items", "center").set("gap", "10px");
        Div track = new Div();
        track.getStyle()
            .set("width", "34px").set("height", "20px")
            .set("border-radius", "10px")
            .set("background", "var(--p-primary)")
            .set("position", "relative")
            .set("flex-shrink", "0");
        Div thumb = new Div();
        thumb.getStyle()
            .set("position", "absolute").set("top", "2px").set("right", "2px")
            .set("width", "16px").set("height", "16px")
            .set("border-radius", "50%").set("background", "#fff")
            .set("box-shadow", "0 1px 3px rgba(0,0,0,0.2)");
        track.add(thumb);
        wrap.add(track);
        wrap.add(new Span("Active"));
        return wrap;
    }

    private Div previewButton(String label, String kind) {
        Div btn = new Div();
        btn.setText(label);
        btn.getStyle()
            .set("height", "36px").set("padding", "0 16px")
            .set("border-radius", "6px")
            .set("font-size", "13px").set("font-weight", "500")
            .set("display", "inline-flex").set("align-items", "center")
            .set("cursor", "pointer").set("white-space", "nowrap");
        switch (kind) {
            case "primary" -> btn.getStyle()
                .set("background", "var(--p-accent)").set("color", "var(--p-accent-text)")
                .set("border", "none");
            case "danger"  -> btn.getStyle()
                .set("background", "var(--p-danger)").set("color", "var(--p-danger-text)")
                .set("border", "none");
            case "danger-outline" -> btn.getStyle()
                .set("background", "transparent").set("color", "var(--p-danger)")
                .set("border", "1px solid var(--p-border)").set("opacity", "0.5");
            default -> btn.getStyle()
                .set("background", "transparent").set("color", "var(--p-ink-2)")
                .set("border", "none");
        }
        return btn;
    }

    private Div spanCol(Div child) {
        child.getStyle().set("grid-column", "1 / -1");
        return child;
    }

    private Div tableRow(String text, boolean isHeader, boolean hasBorderBottom) {
        Div row = new Div();
        row.setText(text);
        row.getStyle()
            .set("padding", "8px 12px")
            .set("font-size", isHeader ? "11px" : "13px")
            .set("font-weight", isHeader ? "600" : "400")
            .set("color", isHeader ? "var(--p-ink-3)" : "var(--p-ink)")
            .set("text-transform", isHeader ? "uppercase" : "none")
            .set("letter-spacing", isHeader ? "0.4px" : "0");
        if (hasBorderBottom) {
            row.getStyle().set("border-bottom", "1px solid var(--p-border)");
        }
        return row;
    }
}
