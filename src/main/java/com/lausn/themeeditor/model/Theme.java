package com.lausn.themeeditor.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(
    name = "themes",
    uniqueConstraints = @UniqueConstraint(name = "uq_theme_name", columnNames = "name")
)
public class Theme {

    private static final String HEX_PATTERN = "^#[0-9a-fA-F]{6}$";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ThemeStatus status = ThemeStatus.DRAFT;

    @Column(nullable = false)
    private boolean active = false;

    // ── Color tokens ──────────────────────────────────────────────────────────

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "primary_color", nullable = false, length = 7)
    private String primaryColor = "#1a2540";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "menu_text_color", nullable = false, length = 7)
    private String menuTextColor = "#c9d2e3";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "menu_sel_bg_color", nullable = false, length = 7)
    private String menuSelBgColor = "#27324f";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "menu_sel_text_color", nullable = false, length = 7)
    private String menuSelTextColor = "#ffffff";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "accent_color", nullable = false, length = 7)
    private String accentColor = "#f5b333";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "accent_text_color", nullable = false, length = 7)
    private String accentTextColor = "#2a1f04";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "danger_color", nullable = false, length = 7)
    private String dangerColor = "#e54848";

    @Pattern(regexp = HEX_PATTERN)
    @Column(name = "danger_text_color", nullable = false, length = 7)
    private String dangerTextColor = "#ffffff";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    // ── Token access by key ───────────────────────────────────────────────────

    public String getColorByKey(String key) {
        return switch (key) {
            case "primaryColor"     -> primaryColor;
            case "menuTextColor"    -> menuTextColor;
            case "menuSelBgColor"   -> menuSelBgColor;
            case "menuSelTextColor" -> menuSelTextColor;
            case "accentColor"      -> accentColor;
            case "accentTextColor"  -> accentTextColor;
            case "dangerColor"      -> dangerColor;
            case "dangerTextColor"  -> dangerTextColor;
            default -> throw new IllegalArgumentException("Unknown token key: " + key);
        };
    }

    public void setColorByKey(String key, String value) {
        switch (key) {
            case "primaryColor"     -> this.primaryColor     = value;
            case "menuTextColor"    -> this.menuTextColor    = value;
            case "menuSelBgColor"   -> this.menuSelBgColor   = value;
            case "menuSelTextColor" -> this.menuSelTextColor = value;
            case "accentColor"      -> this.accentColor      = value;
            case "accentTextColor"  -> this.accentTextColor  = value;
            case "dangerColor"      -> this.dangerColor      = value;
            case "dangerTextColor"  -> this.dangerTextColor  = value;
            default -> throw new IllegalArgumentException("Unknown token key: " + key);
        }
    }

    // ── Copy constructor (for duplicate) ──────────────────────────────────────

    public Theme copyWith(String newName) {
        Theme copy = new Theme();
        copy.name             = newName;
        copy.status           = ThemeStatus.DRAFT;
        copy.active           = false;
        copy.primaryColor     = this.primaryColor;
        copy.menuTextColor    = this.menuTextColor;
        copy.menuSelBgColor   = this.menuSelBgColor;
        copy.menuSelTextColor = this.menuSelTextColor;
        copy.accentColor      = this.accentColor;
        copy.accentTextColor  = this.accentTextColor;
        copy.dangerColor      = this.dangerColor;
        copy.dangerTextColor  = this.dangerTextColor;
        return copy;
    }

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public Long getId()                          { return id; }
    public String getName()                      { return name; }
    public void setName(String name)             { this.name = name; }
    public ThemeStatus getStatus()               { return status; }
    public void setStatus(ThemeStatus status)    { this.status = status; }
    public boolean isActive()                    { return active; }
    public void setActive(boolean active)        { this.active = active; }
    public String getPrimaryColor()              { return primaryColor; }
    public void setPrimaryColor(String v)        { this.primaryColor = v; }
    public String getMenuTextColor()             { return menuTextColor; }
    public void setMenuTextColor(String v)       { this.menuTextColor = v; }
    public String getMenuSelBgColor()            { return menuSelBgColor; }
    public void setMenuSelBgColor(String v)      { this.menuSelBgColor = v; }
    public String getMenuSelTextColor()          { return menuSelTextColor; }
    public void setMenuSelTextColor(String v)    { this.menuSelTextColor = v; }
    public String getAccentColor()               { return accentColor; }
    public void setAccentColor(String v)         { this.accentColor = v; }
    public String getAccentTextColor()           { return accentTextColor; }
    public void setAccentTextColor(String v)     { this.accentTextColor = v; }
    public String getDangerColor()               { return dangerColor; }
    public void setDangerColor(String v)         { this.dangerColor = v; }
    public String getDangerTextColor()           { return dangerTextColor; }
    public void setDangerTextColor(String v)     { this.dangerTextColor = v; }
    public Instant getCreatedAt()                { return createdAt; }
    public Instant getUpdatedAt()                { return updatedAt; }
}
