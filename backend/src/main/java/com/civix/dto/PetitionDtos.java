package com.civix.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Petition-related request payloads. */
public class PetitionDtos {

    public record PetitionRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank String description,
            @NotBlank String category,
            @NotBlank String location,
            @Min(1) int signatureGoal
    ) {}

    public record ResponseRequest(
            @NotBlank String message,
            /** Optional: active | under_review | closed */
            String statusUpdate
    ) {}

    public record StatusRequest(
            @NotBlank String status
    ) {}
}
