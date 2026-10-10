package com.watermanagement.dto;

import java.time.OffsetDateTime;

public record AlertResponse(
    Long id,
    String alertType,
    String message,
    boolean resolved,
    OffsetDateTime createdAt
) {}
