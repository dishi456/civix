package com.civix.service;

import com.civix.dto.AuthDtos.*;
import com.civix.exception.ApiException;
import com.civix.model.User;
import com.civix.repository.UserRepository;
import com.civix.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AdminLogService adminLogService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, AdminLogService adminLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.adminLogService = adminLogService;
    }

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email().toLowerCase())) {
            throw ApiException.conflict("An account with this email already exists");
        }
        boolean isOfficial = "official".equals(req.role());
        User user = User.builder()
                .name(req.name())
                .email(req.email().toLowerCase())
                .password(passwordEncoder.encode(req.password()))
                .role(req.role())
                .location(req.location())
                // Citizens are auto-verified; officials require ID verification.
                .verified(!isOfficial || (req.officialId() != null && !req.officialId().isBlank()))
                .officialId(req.officialId())
                .build();
        user = userRepository.save(user);
        adminLogService.log("USER_REGISTERED (" + req.role() + ")", user.getId(), user.getName());
        return new AuthResponse(jwtService.generateToken(user), toDto(user));
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.email().toLowerCase())
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password"));
        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw ApiException.unauthorized("Invalid email or password");
        }
        adminLogService.log("USER_LOGIN", user.getId(), user.getName());
        return new AuthResponse(jwtService.generateToken(user), toDto(user));
    }

    public static UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole(),
                u.getLocation(), u.isVerified(), u.getOfficialId());
    }
}
