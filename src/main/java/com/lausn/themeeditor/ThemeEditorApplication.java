package com.lausn.themeeditor;

import com.vaadin.flow.component.page.AppShellConfigurator;
import com.vaadin.flow.component.page.Push;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Spring Boot entry point.
 *
 * <p>{@code @Push} at the class level enables WebSocket push for <em>all</em>
 * Vaadin UIs in this application, which is required for the active-theme
 * broadcast to propagate across browser tabs in real-time.</p>
 *
 * <h3>Embedding in an existing app</h3>
 * <p>If you are adding the Theme Editor to your own Spring Boot + Vaadin project:</p>
 * <ol>
 *   <li>Copy the {@code com.lausn.themeeditor} package (or declare it as a Maven
 *       module / JAR dependency).</li>
 *   <li>Make sure your main application class or its {@code AppShellConfigurator}
 *       also has {@code @Push} so real-time broadcasts work.</li>
 *   <li>Run the Flyway migrations from {@code db/migration/} against your
 *       datasource (or merge them into your own migration sequence).</li>
 *   <li>Configure the route via {@code @Route(value = "admin/themes", layout =
 *       YourMainLayout.class)} on {@link com.lausn.themeeditor.ui.ThemeManagerView}
 *       and {@link com.lausn.themeeditor.ui.ThemeEditorView}.</li>
 * </ol>
 */
@SpringBootApplication
@Push
public class ThemeEditorApplication implements AppShellConfigurator {

    public static void main(String[] args) {
        SpringApplication.run(ThemeEditorApplication.class, args);
    }
}
