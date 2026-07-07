package com.civix.controller;

import com.civix.dto.AuthDtos.UserDto;
import com.civix.model.User;
import com.civix.repository.UserRepository;
import com.civix.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/officials")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Public directory of registered officials. */
    @GetMapping
    public List<UserDto> officials() {
        return userRepository.findByRole("official").stream()
                .map(AuthService::toDto)
                .toList();
    }
}
