package com.lausn.themeeditor.ui;

import com.lausn.themeeditor.model.Theme;
import com.lausn.themeeditor.service.ThemeBroadcaster;
import com.lausn.themeeditor.service.ThemeService;
import com.lausn.themeeditor.ui.component.ThemeCard;
import com.vaadin.flow.component.AttachEvent;
import com.vaadin.flow.component.DetachEvent;
import com.vaadin.flow.component.UI;
import com.vaadin.flow.component.button.Button;
import com.vaadin.flow.component.html.Div;
import com.vaadin.flow.component.html.H1;
import com.vaadin.flow.component.html.Paragraph;
import com.vaadin.flow.component.notification.Notification;
import com.vaadin.flow.component.notification.NotificationVariant;
import com.vaadin.flow.router.PageTitle;
import com.vaadin.flow.router.Route;
import com.vaadin.flow.router.RouteParameters;
import com.vaadin.flow.shared.Registration;

import java.util.List;

/**
 * Themes index — grid of {@link ThemeCard} components.
 * Registered as a reusable route at {@code /themes}.
 * <p>
 * To embed in your own layout: {@code @Route(value = "themes", layout = YourMainLayout.class)}.
 * <p>
 * Server Push is enabled globally via {@link com.lausn.themeeditor.ThemeEditorApplication}.
 */
@Route("themes")
@PageTitle("Themes")
public class ThemeManagerView extends Div {

    private final ThemeService themeService;
    private final ThemeBroadcaster broadcaster;

    private Div cardsGrid;
    private Registration broadcastRegistration;

    public ThemeManagerView(ThemeService themeService, ThemeBroadcaster broadcaster) {
        this.themeService = themeService;
        this.broadcaster  = broadcaster;

        setSizeFull();
        getStyle()
            .set("display", "flex")
            .set("flex-direction", "column")
            .set("min-height", "100vh")
            .set("background", "var(--c-bg, #f6f7fa)");

        buildLayout();
    }

    // ── Layout ────────────────────────────────────────────────────────────────

    private void buildLayout() {
        Div scrollArea = new Div();
        scrollArea.getStyle()
            .set("flex", "1")
            .set("overflow-y", "auto")
            .set("padding", "28px 32px 40px");

        Div wrapper = new Div();
        wrapper.getStyle().set("max-width", "1180px").set("margin", "0 auto");
        wrapper.add(buildHeader());

        cardsGrid = new Div();
        cardsGrid.getStyle()
            .set("display", "grid")
            .set("grid-template-columns", "repeat(auto-fill, minmax(280px, 1fr))")
            .set("gap", "16px")
            .set("margin-top", "22px");

        wrapper.add(cardsGrid);
        scrollArea.add(wrapper);
        add(scrollArea);
    }

    private Div buildHeader() {
        Div header = new Div();
        header.getStyle()
            .set("display", "flex")
            .set("align-items", "flex-end")
            .set("justify-content", "space-between")
            .set("margin-bottom", "6px");

        Div titleGroup = new Div();
        H1 title = new H1("Themes");
        title.getStyle()
            .set("margin", "0").set("font-size", "22px")
            .set("font-weight", "700").set("letter-spacing", "-0.2px");
        Paragraph subtitle = new Paragraph(
            "Color themes apply to every screen for every user. " +
            "One theme is active at a time; others sit as drafts while you experiment.");
        subtitle.getStyle()
            .set("margin", "6px 0 0").set("color", "#4a5468")
            .set("font-size", "13.5px").set("max-width", "640px");
        titleGroup.add(title, subtitle);
        header.add(titleGroup);

        Button newTheme = new Button("+ New theme");
        newTheme.addClassName("primary-btn");
        newTheme.addClickListener(e -> createAndNavigate());
        styleAsPrimary(newTheme);
        header.add(newTheme);
        return header;
    }

    // ── Populate grid ─────────────────────────────────────────────────────────

    private void populateGrid() {
        cardsGrid.removeAll();
        List<Theme> themes = themeService.findAll();
        Long activeId;
        try { activeId = themeService.findActive().getId(); }
        catch (Exception ex) { activeId = -1L; }
        final Long finalActiveId = activeId;

        for (Theme theme : themes) {
            boolean isActive = theme.getId().equals(finalActiveId);
            ThemeCard card = new ThemeCard(
                theme, isActive,
                () -> navigateToEditor(theme.getId()),
                () -> setActiveAndRefresh(theme.getId()),
                () -> duplicateAndNavigate(theme.getId()),
                () -> deleteAndRefresh(theme.getId())
            );
            cardsGrid.add(card);
        }

        // "Create new" dashed card
        cardsGrid.add(buildCreateCard());
    }

    private Div buildCreateCard() {
        Div card = new Div();
        card.setText("+ Create a new theme");
        card.addClassName("create-card");
        card.getStyle()
            .set("border", "2px dashed #e4e7ee")
            .set("border-radius", "10px")
            .set("padding", "24px")
            .set("min-height", "220px")
            .set("background", "transparent")
            .set("color", "#4a5468")
            .set("cursor", "pointer")
            .set("display", "flex")
            .set("align-items", "center")
            .set("justify-content", "center")
            .set("font-size", "13px")
            .set("transition", "border-color 120ms, color 120ms");
        card.getElement().addEventListener("mouseenter",
            e -> card.getStyle().set("border-color", "#8590a5").set("color", "#1a1f2e"));
        card.getElement().addEventListener("mouseleave",
            e -> card.getStyle().set("border-color", "#e4e7ee").set("color", "#4a5468"));
        card.addClickListener(e -> createAndNavigate());
        return card;
    }

    // ── Actions ───────────────────────────────────────────────────────────────

    private void createAndNavigate() {
        Theme created = themeService.create("New theme");
        navigateToEditor(created.getId());
    }

    private void navigateToEditor(Long themeId) {
        getUI().ifPresent(ui -> ui.navigate(ThemeEditorView.class,
            new RouteParameters("themeId", String.valueOf(themeId))));
    }

    private void setActiveAndRefresh(Long themeId) {
        try {
            themeService.setActive(themeId);
            // Grid refresh is handled via broadcaster callback (onAttach registered listener)
        } catch (Exception ex) {
            showError(ex.getMessage());
        }
    }

    private void duplicateAndNavigate(Long themeId) {
        Theme copy = themeService.duplicate(themeId);
        navigateToEditor(copy.getId());
    }

    private void deleteAndRefresh(Long themeId) {
        try {
            themeService.delete(themeId);
            populateGrid();
            showSuccess("Theme deleted.");
        } catch (Exception ex) {
            showError(ex.getMessage());
        }
    }

    // ── Lifecycle (broadcaster + CSS) ─────────────────────────────────────────

    @Override
    protected void onAttach(AttachEvent event) {
        super.onAttach(event);
        populateGrid();

        // Inject the active theme's CSS vars into :root
        UI ui = event.getUI();
        try {
            applyActiveThemeCss(ui, themeService.findActive());
        } catch (Exception ignored) {}

        // Register for real-time broadcasts when the active theme changes
        broadcastRegistration = broadcaster.register(theme ->
            ui.access(() -> {
                applyActiveThemeCss(ui, theme);
                populateGrid();
            })
        );
    }

    @Override
    protected void onDetach(DetachEvent event) {
        if (broadcastRegistration != null) {
            broadcastRegistration.remove();
            broadcastRegistration = null;
        }
        super.onDetach(event);
    }

    // ── CSS injection ─────────────────────────────────────────────────────────

    private void applyActiveThemeCss(UI ui, Theme theme) {
        String css = String.format("""
            :root {
                --c-primary: %s;
                --c-menu-text: %s;
                --c-menu-sel-bg: %s;
                --c-menu-sel-text: %s;
                --c-accent: %s;
                --c-accent-text: %s;
                --c-danger: %s;
                --c-danger-text: %s;
            }""",
            theme.getPrimaryColor(), theme.getMenuTextColor(),
            theme.getMenuSelBgColor(), theme.getMenuSelTextColor(),
            theme.getAccentColor(), theme.getAccentTextColor(),
            theme.getDangerColor(), theme.getDangerTextColor());

        ui.getPage().executeJs(
            "let s = document.getElementById('active-theme-vars');" +
            "if (!s) { s = document.createElement('style'); " +
            "  s.id = 'active-theme-vars'; document.head.appendChild(s); }" +
            "s.textContent = $0;", css);
    }

    // ── Notifications ─────────────────────────────────────────────────────────

    private void showSuccess(String msg) {
        Notification.show(msg, 3000, Notification.Position.BOTTOM_END)
            .addThemeVariants(NotificationVariant.LUMO_SUCCESS);
    }

    private void showError(String msg) {
        Notification.show(msg, 5000, Notification.Position.BOTTOM_END)
            .addThemeVariants(NotificationVariant.LUMO_ERROR);
    }

    // ── Style helpers ─────────────────────────────────────────────────────────

    private void styleAsPrimary(Button btn) {
        btn.getStyle()
            .set("height", "34px").set("padding", "0 14px")
            .set("border-radius", "6px")
            .set("border", "none")
            .set("background", "var(--c-accent, #f5b333)")
            .set("color", "var(--c-accent-text, #2a1f04)")
            .set("font-size", "13px").set("font-weight", "600")
            .set("cursor", "pointer");
    }
}
