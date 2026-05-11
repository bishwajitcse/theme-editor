package com.lausn.themeeditor.service;

import com.lausn.themeeditor.model.Theme;
import com.lausn.themeeditor.model.ThemeStatus;
import com.lausn.themeeditor.repository.ThemeRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ThemeService {

    private final ThemeRepository repo;
    private final ThemeBroadcaster broadcaster;

    public ThemeService(ThemeRepository repo, ThemeBroadcaster broadcaster) {
        this.repo        = repo;
        this.broadcaster = broadcaster;
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Theme> findAll() {
        return repo.findAllByOrderByCreatedAtAsc();
    }

    @Transactional(readOnly = true)
    public Theme findById(Long id) {
        return repo.findById(id)
                   .orElseThrow(() -> new EntityNotFoundException("Theme not found: " + id));
    }

    @Transactional(readOnly = true)
    public Theme findActive() {
        return repo.findByActiveTrue()
                   .orElseThrow(() -> new IllegalStateException("No active theme found"));
    }

    // ── Create ────────────────────────────────────────────────────────────────

    public Theme create(String baseName) {
        Theme t = new Theme();
        t.setName(uniqueName(baseName));
        return repo.save(t);
    }

    // ── Update colors (single token) ──────────────────────────────────────────

    public Theme updateColor(Long id, String tokenKey, String hexColor) {
        Theme theme = findById(id);
        theme.setColorByKey(tokenKey, hexColor);
        return repo.save(theme);
    }

    // ── Rename ────────────────────────────────────────────────────────────────

    public Theme rename(Long id, String newName) {
        String trimmed = newName.strip();
        if (trimmed.isBlank()) {
            throw new IllegalArgumentException("Theme name cannot be blank");
        }
        if (repo.existsByNameIgnoreCaseAndIdNot(trimmed, id)) {
            throw new IllegalArgumentException("A theme named '" + trimmed + "' already exists");
        }
        Theme theme = findById(id);
        theme.setName(trimmed);
        return repo.save(theme);
    }

    // ── Publish / draft ───────────────────────────────────────────────────────

    public Theme setStatus(Long id, ThemeStatus status) {
        Theme theme = findById(id);
        if (theme.isActive() && status == ThemeStatus.DRAFT) {
            throw new IllegalStateException("Cannot move the active theme to draft");
        }
        theme.setStatus(status);
        return repo.save(theme);
    }

    // ── Set as active ─────────────────────────────────────────────────────────

    public Theme setActive(Long id) {
        repo.deactivateAll();

        Theme theme = findById(id);
        theme.setActive(true);
        theme.setStatus(ThemeStatus.PUBLISHED);
        Theme saved = repo.save(theme);

        // Notify all connected Vaadin UIs
        broadcaster.broadcast(saved);
        return saved;
    }

    // ── Duplicate ─────────────────────────────────────────────────────────────

    public Theme duplicate(Long sourceId) {
        Theme source = findById(sourceId);
        String copyName = uniqueName(source.getName() + " copy");
        Theme copy = source.copyWith(copyName);
        return repo.save(copy);
    }

    // ── Delete ────────────────────────────────────────────────────────────────

    public void delete(Long id) {
        Theme theme = findById(id);
        if (theme.isActive()) {
            throw new IllegalStateException("Cannot delete the active theme. Set another theme as active first.");
        }
        repo.delete(theme);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String uniqueName(String base) {
        if (!repo.existsByNameIgnoreCase(base)) return base;
        int i = 2;
        while (repo.existsByNameIgnoreCase(base + " " + i)) i++;
        return base + " " + i;
    }
}
