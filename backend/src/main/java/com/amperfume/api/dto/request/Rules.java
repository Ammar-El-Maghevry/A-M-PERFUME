package com.amperfume.api.dto.request;

/**
 * Patterns shared by the request classes. Text is stored as typed and escaped where it is shown,
 * so these refuse only what no field needs: control characters, and values that end up in a link, a style or a path.
 */
final class Rules {

    private Rules() {}

    /** One line: no line breaks or other control characters. */
    static final String LINE = "[^\\p{Cntrl}]*";
    static final String LINE_MESSAGE = "must not contain control characters";

    /** Several lines: tabs and line breaks are allowed. */
    static final String TEXT = "(?:[^\\p{Cntrl}]|[\\t\\r\\n])*+";

    /** One entry of a list the database stores separated by commas. */
    static final String LIST_ENTRY = "[^\\p{Cntrl},]*";
    static final String LIST_ENTRY_MESSAGE = "must not contain commas or control characters";

    static final String PHONE = "\\+?[0-9 ().-]{6,31}";
    /** A field left empty counts as not given. */
    static final String PHONE_OR_EMPTY = "|" + PHONE;
    static final String PHONE_MESSAGE = "must be a phone number";

    static final String SLUG_MESSAGE = "must contain only letters, digits and hyphens";
}
