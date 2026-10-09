
package com.watermanagement.auth;

import com.watermanagement.user.User;
import com.watermanagement.user.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
// import org.springframework.http.HttpStatus;
// import org.springframework.web.server.ResponseStatusException;
// import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegisterResponse register(
            @Valid @RequestBody RegisterRequest request) {

        try {
            User user = userService.register(
                request.fullName().trim(),
                request.email().trim().toLowerCase(),
                request.password()
            );

            return new RegisterResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
            );

        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                ex.getMessage()
            );
        }
    }


    @PostMapping("/login")
    public RegisterResponse login(
            @Valid @RequestBody LoginRequest request) {
        try {
            User user = userService.login(
                request.email().trim().toLowerCase(),
                request.password()
            );

            return new RegisterResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
            );
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
            );
        }
    }
}
