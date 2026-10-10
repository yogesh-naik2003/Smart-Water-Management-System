package com.watermanagement.dto;

public record ResidentResponse(
    Long id,
    Long userId,
    Long householdId,
    String fullName,
    String phone
) {}
