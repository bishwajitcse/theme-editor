package com.lausn.themeeditor.ui.component;

import com.lausn.themeeditor.model.Theme;
import com.lausn.themeeditor.model.ThemeStatus;
import com.lausn.themeeditor.util.ColorUtils;
import com.vaadin.flow.component.button.Button;
import com.vaadin.flow.component.contextmenu.ContextMenu;
import com.vaadin.flow.component.contextmenu.MenuItem;
import com.vaadin.flow.component.html.Div;
import com.vaadin.flow.component.html.Span;

/**
 * Card shown in the Themes index grid.
 * Displays a mini app preview, theme name, status badge, and an overflow ⋮ menu.
 */
public class ThemeCard extends Div {

    private final Theme theme;

    public ThemeCard(Theme theme, boolean isActive,
                     Runnable onEdit,
                     Runnable onSetActive,
                     Runnable onDuplicate,
                     Runnable onDelete) {
        this.theme = theme;

        addClassName("theme-card");
        getStyle()
            .set("background", "#fff")
            .set("border-radius", "10px")
            .set("border", isActive
                ? "1px solid " + theme.getAccentColor()
                : "1px solid #e4e7ee")
            .set("box-shadow", isActive
                ? "0 0 0 3px " + ColorUtils.withAlpha(theme.getAccentColor(), 0.18)
                : "0 1px 2px rgba(15,23,42,0.04)")
            .set("overflow", "hidden")
            .set("display", "flex")
            .set("flex-direction", "column")
            .set("transition", "box-shadow 120ms");

        Div miniPreview = buildMiniPreview();
        miniPreview.addClickListener(e -> onEdit.run());
        add(miniPreview);
        add(buildFooter(isActive, onSetActive, onDuplicate, onDelete));
    }

    // ── Mini preview ──────────────────────────────────────────────────────────

    private Div buildMiniPreview() {
        Div preview = new Div();
        preview.addClassName("card-mini-preview");
        preview.getStyle()
            .set("cursor", "pointer")
            .set("height", "132px")
            .set("background", theme.getPrimaryColor())
            .set("padding", "12px")
            .set("display", "flex")
            .set("gap", "10px")
            .set("position", "relative");

        preview.add(buildMiniSidebar());
        preview.add(buildMiniForm());
        return preview;
    }

    private Div buildMiniSidebar() {
        Div sidebar = new Div();
        sidebar.getStyle()
            .set("width", "70px")
            .set("display", "flex").set("flex-direction", "column")
            .set("gap", "4px").set("padding-top", "4px");

        Div topLine = new Div();
        topLine.getStyle()
            .set("height", "6px")
            .set("background", theme.getMenuTextColor())
            .set("opacity", "0.5")
            .set("border-radius", "2px")
            .set("margin-bottom", "4px");
        sidebar.add(topLine);

        // Selected item
        Div selected = new Div();
        selected.setText("Users");
        selected.getStyle()
            .set("background", theme.getMenuSelBgColor())
            .set("color", theme.getMenuSelTextColor())
            .set("padding", "4px 6px")
            .set("border-radius", "3px")
            .set("font-size", "8.5px").set("font-weight", "600")
            .set("border-left", "2px solid " + theme.getAccentColor())
            .set("padding-left", "4px");
        sidebar.add(selected);

        for (String item : new String[]{"Settings", "Logs"}) {
            Div navItem = new Div();
            navItem.setText(item);
            navItem.getStyle()
                .set("padding", "3px 6px")
                .set("font-size", "8.5px")
                .set("color", theme.getMenuTextColor());
            sidebar.add(navItem);
        }
        return sidebar;
    }

    private Div buildMiniForm() {
        Div form = new Div();
        form.getStyle()
            .set("flex", "1")
            .set("background", "#fff")
            .set("border-radius", "4px")
            .set("padding", "8px")
            .set("display", "flex").set("flex-direction", "column")
            .set("gap", "5px");

        form.add(line("70%", "#e4e7ee", "6px"));
        form.add(inputField());
        form.add(line("40%", "#e4e7ee", "6px"));
        form.add(inputField());

        Div buttons = new Div();
        buttons.getStyle()
            .set("display", "flex").set("gap", "5px").set("margin-top", "auto");
        buttons.add(miniBtn("Save", theme.getAccentColor(), theme.getAccentTextColor()));
        Div spacer = new Div(); spacer.getStyle().set("flex", "1");
        buttons.add(spacer);
        buttons.add(miniBtn("Delete", theme.getDangerColor(), theme.getDangerTextColor()));
        form.add(buttons);
        return form;
    }

    private Div line(String width, String color, String height) {
        Div d = new Div();
        d.getStyle().set("height", height).set("width", width)
            .set("background", color).set("border-radius", "2px");
        return d;
    }

    private Div inputField() {
        Div d = new Div();
        d.getStyle().set("height", "14px").set("background", "#f4f5f8")
            .set("border-radius", "3px").set("border", "1px solid #e4e7ee");
        return d;
    }

    private Div miniBtn(String label, String bg, String color) {
        Div d = new Div();
        d.setText(label);
        d.getStyle()
            .set("background", bg).set("color", color)
            .set("padding", "3px 8px").set("border-radius", "3px")
            .set("font-size", "8px").set("font-weight", "600");
        return d;
    }

    // ── Footer ────────────────────────────────────────────────────────────────

    private Div buildFooter(boolean isActive, Runnable onSetActive,
                            Runnable onDuplicate, Runnable onDelete) {
        Div footer = new Div();
        footer.getStyle()
            .set("padding", "12px 14px")
            .set("display", "flex").set("align-items", "center").set("gap", "10px");

        // Name + badges
        Div nameGroup = new Div();
        nameGroup.getStyle().set("flex", "1").set("min-width", "0");

        Div nameRow = new Div();
        nameRow.getStyle()
            .set("display", "flex").set("align-items", "center")
            .set("gap", "6px").set("margin-bottom", "2px");

        Span name = new Span(theme.getName());
        name.getStyle()
            .set("font-size", "14px").set("font-weight", "600").set("color", "#1a1f2e")
            .set("overflow", "hidden").set("text-overflow", "ellipsis")
            .set("white-space", "nowrap");
        nameRow.add(name);

        if (isActive) {
            nameRow.add(activeBadge());
        }
        nameGroup.add(nameRow);
        nameGroup.add(statusBadge(theme.getStatus()));
        footer.add(nameGroup);

        // Color swatches
        footer.add(buildSwatches());

        // Overflow menu
        footer.add(buildMenu(isActive, onSetActive, onDuplicate, onDelete));

        return footer;
    }

    private Span activeBadge() {
        Span badge = new Span("★ Active");
        badge.getStyle()
            .set("font-size", "10px").set("font-weight", "700")
            .set("padding", "2px 6px").set("border-radius", "4px")
            .set("background", ColorUtils.withAlpha(theme.getAccentColor(), 0.18))
            .set("color", ColorUtils.darken(theme.getAccentColor(), 0.3))
            .set("text-transform", "uppercase").set("letter-spacing", "0.5px")
            .set("flex-shrink", "0");
        return badge;
    }

    private Span statusBadge(ThemeStatus status) {
        boolean published = status == ThemeStatus.PUBLISHED;
        Span badge = new Span((published ? "● " : "● ") + (published ? "Published" : "Draft"));
        badge.getStyle()
            .set("display", "inline-flex").set("align-items", "center").set("gap", "4px")
            .set("padding", "2px 7px").set("border-radius", "10px")
            .set("font-size", "11px").set("font-weight", "600")
            .set("background", published ? "#e3f5ec" : "#f0f2f6")
            .set("color", published ? "#1f7a47" : "#5a6478");
        return badge;
    }

    private Div buildSwatches() {
        Div swatches = new Div();
        swatches.getStyle().set("display", "flex");
        String[] colors = { theme.getPrimaryColor(), theme.getAccentColor(), theme.getDangerColor() };
        for (int i = 0; i < colors.length; i++) {
            Div dot = new Div();
            dot.getStyle()
                .set("width", "14px").set("height", "14px")
                .set("border-radius", "50%")
                .set("background", colors[i])
                .set("border", "2px solid #fff")
                .set("box-shadow", "0 0 0 1px rgba(0,0,0,0.08)")
                .set("margin-left", i == 0 ? "0" : "-5px");
            swatches.add(dot);
        }
        return swatches;
    }

    private Div buildMenu(boolean isActive, Runnable onSetActive,
                          Runnable onDuplicate, Runnable onDelete) {
        Div menuWrap = new Div();
        menuWrap.getStyle().set("position", "relative");

        Button trigger = new Button("⋮");
        trigger.addClassName("card-menu-btn");
        trigger.getStyle()
            .set("background", "transparent").set("border", "none")
            .set("color", "#4a5468").set("cursor", "pointer")
            .set("width", "28px").set("height", "28px")
            .set("border-radius", "6px").set("font-size", "16px")
            .set("padding", "0").set("display", "flex")
            .set("align-items", "center").set("justify-content", "center");

        ContextMenu menu = new ContextMenu(trigger);
        menu.setOpenOnClick(true);

        MenuItem editItem = menu.addItem("✎  Edit");
        editItem.addClickListener(e -> onEdit.run());

        if (!isActive) {
            MenuItem setActiveItem = menu.addItem("★  Set as active");
            setActiveItem.addClickListener(e -> onSetActive.run());
        }

        MenuItem duplicateItem = menu.addItem("⧉  Duplicate");
        duplicateItem.addClickListener(e -> onDuplicate.run());

        menu.addItem(""); // separator (visual)

        MenuItem deleteItem = menu.addItem("🗑  Delete");
        deleteItem.setEnabled(!isActive);
        deleteItem.addClickListener(e -> onDelete.run());
        if (!isActive) {
            deleteItem.getElement().getStyle().set("color", "#c8323a");
        }

        menuWrap.add(trigger);
        return menuWrap;
    }
}
