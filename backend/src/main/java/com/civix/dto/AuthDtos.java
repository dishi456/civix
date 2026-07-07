package com.civix.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Authentication-related request/response payloads. */
public class AuthDtos {

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String password,
            @NotBlank @Pattern(regexp = "citizen|official", message = "Role must be citizen or official") String role,
            @NotBlank String location,
            String officialId
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record AuthResponse(String token, UserDto user) {}

    public record UserDto(
            String id,
            String name,
            String email,
            String role,
            String location,
            boolean verified,
            String officialId
    ) {}
}
