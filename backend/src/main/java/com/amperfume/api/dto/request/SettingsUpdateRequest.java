package com.amperfume.api.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.Map;

public record SettingsUpdateRequest(
        @NotEmpty @Size(max = 50)
        Map<@NotNull @Pattern(regexp = "[a-z0-9]+(?:[._-][a-z0-9]+)*+", message = "must be a setting name") @Size(max = 64) String,
            @Size(max = 2000) @Pattern(regexp = Rules.TEXT, message = Rules.LINE_MESSAGE) String> settings
) {
    /** The shop shows this setting as a link, so only a web address may be stored in it. */
    private static final String LINK_SETTING = "payment.whatsapp";

    @JsonIgnore
    @AssertTrue(message = "payment.whatsapp must be an https link")
    public boolean isLinkSafe() {
        String link = settings == null ? null : settings.get(LINK_SETTING);
        return link == null || link.isEmpty() || link.matches("https://[A-Za-z0-9.-]+(?:[/?][^\\s\"'<>\\\\]*)?");
    }
}
