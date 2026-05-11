package com.lausn.themeeditor.service;

import com.lausn.themeeditor.model.Theme;
import com.lausn.themeeditor.model.ThemeStatus;
import com.lausn.themeeditor.repository.ThemeRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ThemeServiceTest {

    @Mock ThemeRepository repo;
    @Mock ThemeBroadcaster broadcaster;
    @InjectMocks ThemeService service;

    private Theme defaultTheme;
    private Theme draftTheme;

    @BeforeEach
    void setUp() {
        defaultTheme = makeTheme(1L, "Default", ThemeStatus.PUBLISHED, true);
        draftTheme   = makeTheme(2L, "Midnight", ThemeStatus.DRAFT,     false);
    }

    // ── findAll ───────────────────────────────────────────────────────────────

    @Test
    void findAll_returnsSortedList() {
        when(repo.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(defaultTheme, draftTheme));
        assertThat(service.findAll()).hasSize(2);
    }

    // ── findById ──────────────────────────────────────────────────────────────

    @Test
    void findById_throwsWhenNotFound() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.findById(99L))
            .isInstanceOf(EntityNotFoundException.class);
    }

    // ── create ────────────────────────────────────────────────────────────────

    @Test
    void create_savesNewDraftTheme() {
        when(repo.existsByNameIgnoreCase("Forest")).thenReturn(false);
        when(repo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        Theme t = service.create("Forest");
        assertThat(t.getStatus()).isEqualTo(ThemeStatus.DRAFT);
        assertThat(t.isActive()).isFalse();
    }

    @Test
    void create_appendsSuffixOnDuplicateName() {
        when(repo.existsByNameIgnoreCase("Default")).thenReturn(true);
        when(repo.existsByNameIgnoreCase("Default 2")).thenReturn(false);
        when(repo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        Theme t = service.create("Default");
        assertThat(t.getName()).isEqualTo("Default 2");
    }

    // ── rename ────────────────────────────────────────────────────────────────

    @Test
    void rename_throwsOnBlankName() {
        assertThatThrownBy(() -> service.rename(1L, "   "))
            .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rename_throwsOnDuplicateName() {
        when(repo.existsByNameIgnoreCaseAndIdNot("Midnight", 1L)).thenReturn(true);
        assertThatThrownBy(() -> service.rename(1L, "Midnight"))
            .isInstanceOf(IllegalArgumentException.class);
    }

    // ── setActive ─────────────────────────────────────────────────────────────

    @Test
    void setActive_deactivatesAllAndPublishes() {
        when(repo.findById(2L)).thenReturn(Optional.of(draftTheme));
        when(repo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        Theme result = service.setActive(2L);
        verify(repo).deactivateAll();
        assertThat(result.isActive()).isTrue();
        assertThat(result.getStatus()).isEqualTo(ThemeStatus.PUBLISHED);
        verify(broadcaster).broadcast(result);
    }

    // ── delete ────────────────────────────────────────────────────────────────

    @Test
    void delete_throwsWhenActiveTheme() {
        when(repo.findById(1L)).thenReturn(Optional.of(defaultTheme));
        assertThatThrownBy(() -> service.delete(1L))
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("active theme");
    }

    @Test
    void delete_removesInactiveTheme() {
        when(repo.findById(2L)).thenReturn(Optional.of(draftTheme));
        service.delete(2L);
        verify(repo).delete(draftTheme);
    }

    // ── updateColor ───────────────────────────────────────────────────────────

    @Test
    void updateColor_setsTokenAndSaves() {
        when(repo.findById(1L)).thenReturn(Optional.of(defaultTheme));
        when(repo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        Theme result = service.updateColor(1L, "accentColor", "#ff0000");
        assertThat(result.getAccentColor()).isEqualTo("#ff0000");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Theme makeTheme(Long id, String name, ThemeStatus status, boolean active) {
        Theme t = new Theme();
        // Reflection-free approach: set via setters (id field has no setter by design)
        // We just test behavior via service, not entity internals
        t.setName(name);
        t.setStatus(status);
        t.setActive(active);
        t.setPrimaryColor("#1a2540");
        t.setMenuTextColor("#c9d2e3");
        t.setMenuSelBgColor("#27324f");
        t.setMenuSelTextColor("#ffffff");
        t.setAccentColor("#f5b333");
        t.setAccentTextColor("#2a1f04");
        t.setDangerColor("#e54848");
        t.setDangerTextColor("#ffffff");
        // Override findById to return by our reference
        when(repo.findById(id)).thenReturn(Optional.of(t));
        return t;
    }
}
