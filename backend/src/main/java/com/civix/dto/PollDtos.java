package com.civix.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

/** Poll-related request payloads. */
public class PollDtos {

    public record PollRequest(
            @NotBlank @Size(max = 200) String title,
            String description,
            @NotEmpty @Size(min = 2, max = 10, message = "Provide between 2 and 10 options") List<String> options,
            @NotBlank String targetLocation,
            Instant closesAt
    ) {}

    public record VoteRequest(
            @NotBlank String selectedOption
    ) {}
}
