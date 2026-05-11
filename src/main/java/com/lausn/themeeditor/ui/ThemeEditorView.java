package com.lausn.themeeditor.ui;

import com.lausn.themeeditor.model.Theme;
import com.lausn.themeeditor.model.ThemeStatus;
import com.lausn.themeeditor.service.ThemeBroadcaster;
import com.lausn.themeeditor.service.ThemeService;
import com.lausn.themeeditor.ui.component.ColorTokenEditor;
import com.lausn.themeeditor.ui.component.ContrastChecker;
import com.lausn.themeeditor.ui.component.FormPreview;
import com.lausn.themeeditor.util.ColorUtils;
import com.vaadin.flow.component.AttachEvent;
import com.vaadin.flow.component.DetachEvent;
import com.vaadin.flow.component.Key;
import com.vaadin.flow.component.UI;
import com.vaadin.flow.component.button.Button;
import com.vaadin.flow.component.html.Div;
import com.vaadin.flow.component.html.H1;
import com.vaadin.flow.component.html.Span;
import com.vaadin.flow.component.notification.Notification;
import com.vaadin.flow.component.notification.NotificationVariant;
import com.vaadin.flow.component.textfield.TextField;
import com.vaadin.flow.router.BeforeEnterEvent;
import com.vaadin.flow.router.BeforeEnterObserver;
import com.vaadin.flow.router.PageTitle;
import com.vaadin.flow.router.Route;
import com.vaadin.flow.router.RouteParameters;
import com.vaadin.flow.shared.Registration;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

/**
 * Theme Editor view — token list on the left, live preview on the right.
 * <p>
 * Route: {@code /themes/:themeId}
 * <p>
 * To embed in your own layout: {@code @Route(value = "themes/:themeId", layout = YourMainLayout.class)}.
 * <p>
 * Server Push is enabled globally via {@link com.lausn.themeeditor.ThemeEditorApplication}.
 */
@Route("themes/:themeId")
@PageTitle("Theme Editor")
public class ThemeEditorView extends Div implements BeforeEnterObserver {

    private final ThemeService themeService;
    private final ThemeBroadcaster broadcaster;

    // State
    private Theme editingTheme;
    private boolean isActive;
    private final List<String> recentColors = new ArrayList<>();

    // UI references for update-in-place
    private H1 themeNameHeading;
    private TextField renameField;
    private Span statusBadge;
    private Span activeBadge;
    private Span metaSpan;
    private Button publishBtn;
    private Button draftBtn;
    private Button setActiveBtn;
    private Button deleteBtn;

    private ColorTokenEditor tokenEditor;
    private ContrastChecker contrastChecker;
    private FormPreview formPreview;
    private Div editorBody;

    // Debounced save
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
    private ScheduledFuture<?> pendingSave;

    // Broadcaster
    private Registration broadcastRegistration;

    public ThemeEditorView(ThemeService themeService, ThemeBroadcaster broadcaster) {
        this.themeService = themeService;
        this.broadcaster  = broadcaster;
        setSizeFull();
        getStyle()
            .set("display", "flex")
            .set("flex-direction", "column")
            .set("overflow", "hidden");
    }

    // ── BeforeEnterObserver ───────────────────────────────────────────────────

    @Override
    public void beforeEnter(BeforeEnterEvent event) {
        String themeIdStr = event.getRouteParameters().get("themeId").orElse("");
        try {
            Long id = Long.parseLong(themeIdStr);
            editingTheme = themeService.findById(id);
            isActive     = editingTheme.isActive();
        } catch (Exception ex) {
            event.forwardTo(ThemeManagerView.class);
            return;
        }
        buildLayout();
    }

    // ── Layout ────────────────────────────────────────────────────────────────

    private void buildLayout() {
        removeAll();
        add(buildHeader());

        editorBody = new Div();
        editorBody.getStyle()
            .set("flex", "1")
            .set("display", "grid")
            .set("grid-template-columns", "minmax(340px, 400px) 1fr")
            .set("overflow", "hidden")
            .set("background", "#f6f7fa");

        // ── Left: token panel ──
        Div tokenPanel = new Div();
        tokenPanel.getStyle()
            .set("overflow-y", "auto")
            .set("border-right", "1px solid #e4e7ee");

        tokenEditor = new ColorTokenEditor(editingTheme, recentColors,
            (tokenKey, newHex) -> handleColorChange(tokenKey, newHex));
        contrastChecker = new ContrastChecker(editingTheme);
        tokenPanel.add(tokenEditor, contrastChecker);

        // ── Right: live preview ──
        Div previewPanel = new Div();
        previewPanel.getStyle()
            .set("display", "flex")
            .set("flex-direction", "column")
            .set("overflow", "hidden")
            .set("padding", "24px");

        Div previewHeader = new Div();
        previewHeader.getStyle()
            .set("display", "flex").set("align-items", "center")
            .set("justify-content", "space-between").set("margin-bottom", "12px");
        Span previewLabel = new Span("LIVE PREVIEW");
        previewLabel.getStyle()
            .set("font-size", "12px").set("font-weight", "600")
            .set("color", "#4a5468").set("letter-spacing", "0.6px");
        Span previewHint = new Span(previewHintText());
        previewHint.getStyle().set("font-size", "11.5px").set("color", "#8590a5");
        previewHeader.add(previewLabel, previewHint);

        formPreview = new FormPreview(editingTheme);
        formPreview.getStyle().set("flex", "1");

        previewPanel.add(previewHeader, formPreview);

        editorBody.add(tokenPanel, previewPanel);
        add(editorBody);
    }

    // ── Header ────────────────────────────────────────────────────────────────

    private Div buildHeader() {
        Div header = new Div();
        header.getStyle()
            .set("padding", "18px 32px 14px")
            .set("border-bottom", "1px solid #e4e7ee")
            .set("background", "#fff")
            .set("display", "flex")
            .set("align-items", "center")
            .set("gap", "14px")
            .set("flex-shrink", "0");

        // Back button
        Button back = new Button("← All themes");
        styleAsSecondary(back);
        back.addClickListener(e -> getUI().ifPresent(ui -> ui.navigate(ThemeManagerView.class)));
        header.add(back);

        // Title group
        Div titleGroup = new Div();
        titleGroup.getStyle().set("flex", "1").set("min-width", "0");

        Div titleRow = new Div();
        titleRow.getStyle()
            .set("display", "flex").set("align-items", "center").set("gap", "10px");

        // Theme name (click to rename)
        themeNameHeading = new H1(editingTheme.getName());
        themeNameHeading.getStyle()
            .set("margin", "0").set("font-size", "20px")
            .set("font-weight", "700").set("letter-spacing", "-0.2px")
            .set("cursor", "text").set("padding", "2px 6px")
            .set("border-radius", "4px").set("margin-left", "-6px");
        themeNameHeading.getElement().addEventListener("mouseenter",
            e -> themeNameHeading.getStyle().set("background", "#f0f2f6"));
        themeNameHeading.getElement().addEventListener("mouseleave",
            e -> themeNameHeading.getStyle().set("background", "transparent"));
        themeNameHeading.addClickListener(e -> enterRenameMode(titleRow));

        // Hidden rename field (shown on click)
        renameField = new TextField();
        renameField.setValue(editingTheme.getName());
        renameField.setVisible(false);
        renameField.getStyle()
            .set("font-size", "20px").set("font-weight", "700")
            .set("width", "300px");
        renameField.addKeyDownListener(Key.ENTER, e -> commitRename(titleRow));
        renameField.addKeyDownListener(Key.ESCAPE, e -> cancelRename(titleRow));
        renameField.addBlurListener(e -> commitRename(titleRow));

        statusBadge = buildStatusBadge(isActive ? ThemeStatus.PUBLISHED : editingTheme.getStatus());
        activeBadge = buildActiveBadge();
        activeBadge.setVisible(isActive);

        titleRow.add(themeNameHeading, renameField, statusBadge, activeBadge);
        titleGroup.add(titleRow);

        metaSpan = new Span(metaText());
        metaSpan.getStyle()
            .set("font-size", "12.5px").set("color", "#8590a5").set("margin-top", "2px")
            .set("display", "block");
        titleGroup.add(metaSpan);

        header.add(titleGroup);

        // Action buttons
        publishBtn = new Button("Publish");
        styleAsSecondary(publishBtn);
        publishBtn.addClickListener(e -> {
            updateStatus(ThemeStatus.PUBLISHED);
        });
        publishBtn.setVisible(!isActive && editingTheme.getStatus() == ThemeStatus.DRAFT);

        draftBtn = new Button("Move to draft");
        styleAsSecondary(draftBtn);
        draftBtn.addClickListener(e -> updateStatus(ThemeStatus.DRAFT));
        draftBtn.setVisible(!isActive && editingTheme.getStatus() == ThemeStatus.PUBLISHED);

        Button duplicate = new Button("⧉ Duplicate");
        styleAsSecondary(duplicate);
        duplicate.addClickListener(e -> {
            Theme copy = themeService.duplicate(editingTheme.getId());
            getUI().ifPresent(ui -> ui.navigate(ThemeEditorView.class,
                new RouteParameters("themeId", String.valueOf(copy.getId()))));
        });

        deleteBtn = new Button("🗑 Delete");
        styleAsSecondary(deleteBtn);
        deleteBtn.getStyle().set("color", isActive ? "#8590a5" : "#c8323a");
        deleteBtn.setEnabled(!isActive);
        deleteBtn.addClickListener(e -> {
            try {
                themeService.delete(editingTheme.getId());
                getUI().ifPresent(ui -> ui.navigate(ThemeManagerView.class));
            } catch (Exception ex) {
                showError(ex.getMessage());
            }
        });

        setActiveBtn = new Button("★ Set as active");
        styleAsPrimary(setActiveBtn);
        setActiveBtn.setVisible(!isActive);
        setActiveBtn.addClickListener(e -> {
            editingTheme = themeService.setActive(editingTheme.getId());
            isActive = true;
            refreshHeaderState();
        });

        header.add(publishBtn, draftBtn, duplicate, deleteBtn, setActiveBtn);
        return header;
    }

    // ── Rename ────────────────────────────────────────────────────────────────

    private void enterRenameMode(Div titleRow) {
        themeNameHeading.setVisible(false);
        renameField.setValue(editingTheme.getName());
        renameField.setVisible(true);
        renameField.focus();
    }

    private void commitRename(Div titleRow) {
        if (!renameField.isVisible()) return;
        String newName = renameField.getValue().strip();
        if (!newName.isBlank() && !newName.equals(editingTheme.getName())) {
            try {
                editingTheme = themeService.rename(editingTheme.getId(), newName);
                themeNameHeading.setText(editingTheme.getName());
                getUI().ifPresent(ui -> ui.getPage().setTitle("Theme Editor — " + editingTheme.getName()));
            } catch (Exception ex) {
                showError(ex.getMessage());
            }
        }
        renameField.setVisible(false);
        themeNameHeading.setVisible(true);
    }

    private void cancelRename(Div titleRow) {
        renameField.setVisible(false);
        themeNameHeading.setVisible(true);
    }

    // ── Color change + debounce ───────────────────────────────────────────────

    private void handleColorChange(String tokenKey, String newHex) {
        // Update in-memory theme immediately for preview
        editingTheme.setColorByKey(tokenKey, newHex);

        // Add to recent colors (deduplicated)
        recentColors.remove(newHex.toLowerCase());
        recentColors.add(0, newHex.toLowerCase());
        if (recentColors.size() > 12) recentColors.remove(recentColors.size() - 1);

        // Update live preview instantly (no server round-trip needed for CSS vars)
        formPreview.applyTheme(editingTheme);
        contrastChecker.refresh(editingTheme);

        // Debounce the database write
        if (pendingSave != null && !pendingSave.isDone()) {
            pendingSave.cancel(false);
        }
        UI ui = UI.getCurrent();
        pendingSave = scheduler.schedule(() -> {
            if (ui != null) {
                ui.access(() -> {
                    try {
                        themeService.updateColor(editingTheme.getId(), tokenKey, newHex);
                        // If this is the active theme, broadcast change to all UIs
                        if (isActive) {
                            broadcaster.broadcast(editingTheme);
                        }
                    } catch (Exception ex) {
                        showError("Save failed: " + ex.getMessage());
                    }
                });
            }
        }, 800, TimeUnit.MILLISECONDS);
    }

    // ── Status toggle ─────────────────────────────────────────────────────────

    private void updateStatus(ThemeStatus status) {
        try {
            editingTheme = themeService.setStatus(editingTheme.getId(), status);
            refreshHeaderState();
        } catch (Exception ex) {
            showError(ex.getMessage());
        }
    }

    // ── Refresh header after state change ────────────────────────────────────

    private void refreshHeaderState() {
        statusBadge.setText(statusBadgeText(isActive ? ThemeStatus.PUBLISHED : editingTheme.getStatus()));
        applyStatusBadgeStyle(statusBadge, isActive ? ThemeStatus.PUBLISHED : editingTheme.getStatus());
        activeBadge.setVisible(isActive);
        setActiveBtn.setVisible(!isActive);
        publishBtn.setVisible(!isActive && editingTheme.getStatus() == ThemeStatus.DRAFT);
        draftBtn.setVisible(!isActive && editingTheme.getStatus() == ThemeStatus.PUBLISHED);
        deleteBtn.setEnabled(!isActive);
        deleteBtn.getStyle().set("color", isActive ? "#8590a5" : "#c8323a");
        metaSpan.setText(metaText());

        if (isActive) {
            applyActiveThemeCss(UI.getCurrent(), editingTheme);
        }
    }

    // ── Lifecycle ─────────────────────────────────────────────────────────────

    @Override
    protected void onAttach(AttachEvent event) {
        super.onAttach(event);
        UI ui = event.getUI();
        try { applyActiveThemeCss(ui, themeService.findActive()); } catch (Exception ignored) {}

        broadcastRegistration = broadcaster.register(theme ->
            ui.access(() -> applyActiveThemeCss(ui, theme)));
    }

    @Override
    protected void onDetach(DetachEvent event) {
        if (broadcastRegistration != null) {
            broadcastRegistration.remove();
            broadcastRegistration = null;
        }
        scheduler.shutdownNow();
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
            "if (!s) { s = document.createElement('style');" +
            "  s.id = 'active-theme-vars'; document.head.appendChild(s); }" +
            "s.textContent = $0;", css);
    }

    // ── Badge / label helpers ─────────────────────────────────────────────────

    private Span buildStatusBadge(ThemeStatus status) {
        Span s = new Span(statusBadgeText(status));
        applyStatusBadgeStyle(s, status);
        return s;
    }

    private String statusBadgeText(ThemeStatus status) {
        return "● " + (status == ThemeStatus.PUBLISHED ? "Published" : "Draft");
    }

    private void applyStatusBadgeStyle(Span s, ThemeStatus status) {
        boolean pub = status == ThemeStatus.PUBLISHED;
        s.getStyle()
            .set("display", "inline-flex").set("align-items", "center").set("gap", "5px")
            .set("padding", "2px 7px").set("border-radius", "10px")
            .set("font-size", "11px").set("font-weight", "600")
            .set("background", pub ? "#e3f5ec" : "#f0f2f6")
            .set("color", pub ? "#1f7a47" : "#5a6478");
    }

    private Span buildActiveBadge() {
        Span s = new Span("★ Active theme");
        s.getStyle()
            .set("font-size", "11px").set("font-weight", "700")
            .set("padding", "3px 8px").set("border-radius", "10px")
            .set("background", ColorUtils.withAlpha(editingTheme.getAccentColor(), 0.18))
            .set("color", ColorUtils.darken(editingTheme.getAccentColor(), 0.3))
            .set("text-transform", "uppercase").set("letter-spacing", "0.5px")
            .set("display", "inline-flex").set("align-items", "center").set("gap", "4px");
        return s;
    }

    private String metaText() {
        return "Last edited just now · 8 color tokens";
    }

    private String previewHintText() {
        if (isActive) return "Editing active theme · viewers see changes after save";
        return "Editing " + editingTheme.getName() + " · not active — viewers still see the active theme";
    }

    // ── Style helpers ─────────────────────────────────────────────────────────

    private void styleAsPrimary(Button btn) {
        btn.getStyle()
            .set("height", "34px").set("padding", "0 14px").set("border-radius", "6px")
            .set("border", "none")
            .set("background", "var(--c-accent, #f5b333)")
            .set("color", "var(--c-accent-text, #2a1f04)")
            .set("font-size", "13px").set("font-weight", "600").set("cursor", "pointer");
    }

    private void styleAsSecondary(Button btn) {
        btn.getStyle()
            .set("height", "34px").set("padding", "0 12px").set("border-radius", "6px")
            .set("border", "1px solid #e4e7ee")
            .set("background", "#fff")
            .set("color", "#4a5468")
            .set("font-size", "13px").set("font-weight", "500").set("cursor", "pointer");
    }

    // ── Notifications ─────────────────────────────────────────────────────────

    private void showError(String msg) {
        Notification.show(msg, 5000, Notification.Position.BOTTOM_END)
            .addThemeVariants(NotificationVariant.LUMO_ERROR);
    }
}
