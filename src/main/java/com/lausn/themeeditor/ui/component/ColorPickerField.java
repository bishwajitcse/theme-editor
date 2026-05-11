package com.lausn.themeeditor.ui.component;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vaadin.flow.component.AbstractSinglePropertyField;
import com.vaadin.flow.component.Tag;
import com.vaadin.flow.component.dependency.JsModule;

import java.util.Collections;
import java.util.List;

/**
 * Vaadin Flow wrapper around the {@code <color-swatch-trigger>} Lit element.
 * <p>
 * Renders as a small colored swatch button; clicking it expands a devtools-style
 * HSV picker inline.  Extends {@link AbstractSinglePropertyField} so the
 * {@code value} property is automatically kept in sync between the server-side
 * Java object and the client-side web component.
 * </p>
 *
 * <h3>Usage</h3>
 * <pre>{@code
 * ColorPickerField picker = new ColorPickerField("#f5b333");
 * picker.addValueChangeListener(e -> {
 *     String newHex = e.getValue();
 *     // persist or update preview …
 * });
 * layout.add(picker);
 * }</pre>
 */
@Tag("color-swatch-trigger")
@JsModule("./color-picker.ts")
public class ColorPickerField extends AbstractSinglePropertyField<ColorPickerField, String> {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    /**
     * Creates a picker with an initial hex color.
     *
     * @param initialColor 7-char hex string, e.g. {@code "#f5b333"}
     */
    public ColorPickerField(String initialColor) {
        super("value", initialColor, false);
        getElement().getStyle()
                .set("display", "inline-block")
                .set("position", "relative");
    }

    /** Creates a picker defaulting to black. */
    public ColorPickerField() {
        this("#000000");
    }

    /**
     * Updates the list of recently-used colors shown in the picker's recent
     * swatches tray.  The list is passed to the Lit element as a JSON string.
     *
     * @param recentColors up to 12 hex strings
     */
    public void setRecentColors(List<String> recentColors) {
        List<String> safe = recentColors == null ? Collections.emptyList() : recentColors;
        try {
            getElement().setProperty("recent", MAPPER.writeValueAsString(safe));
        } catch (JsonProcessingException e) {
            getElement().setProperty("recent", "[]");
        }
    }
}
