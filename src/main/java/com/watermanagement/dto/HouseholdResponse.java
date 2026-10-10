package com.watermanagement.dto;

public record HouseholdResponse(
    Long id,
    Long apartmentId,
    String houseNumber
) {}
