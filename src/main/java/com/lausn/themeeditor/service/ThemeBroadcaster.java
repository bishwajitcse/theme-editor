package com.lausn.themeeditor.service;

import com.lausn.themeeditor.model.Theme;
import com.vaadin.flow.shared.Registration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Consumer;

/**
 * Application-scoped broadcaster that notifies all registered Vaadin UI listeners
 * whenever the active theme changes.  Each view registers on attach and
 * unregisters on detach using the returned {@link Registration}.
 */
@Component
public class ThemeBroadcaster {

    private static final Logger log = LoggerFactory.getLogger(ThemeBroadcaster.class);

    private final Map<UUID, Consumer<Theme>> listeners = new ConcurrentHashMap<>();

    /**
     * Subscribe to active-theme changes.
     *
     * @return a {@link Registration} that removes this listener when called.
     */
    public Registration register(Consumer<Theme> listener) {
        UUID key = UUID.randomUUID();
        listeners.put(key, listener);
        return () -> listeners.remove(key);
    }

    /**
     * Publish the newly-active theme to every registered listener.
     * Called from within a {@code @Transactional} service method — after the
     * transaction commits the caller notifies connected UIs via {@code UI.access()}.
     */
    public void broadcast(Theme theme) {
        listeners.forEach((key, listener) -> {
            try {
                listener.accept(theme);
            } catch (Exception ex) {
                log.warn("Broadcast listener {} threw — removing it", key, ex);
                listeners.remove(key);
            }
        });
    }
}
