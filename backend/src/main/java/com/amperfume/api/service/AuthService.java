package com.amperfume.api.service;

import com.amperfume.api.audit.AuditService;
import com.amperfume.api.dto.request.LoginRequest;
import com.amperfume.api.dto.request.RefreshTokenRequest;
import com.amperfume.api.dto.request.RegisterRequest;
import com.amperfume.api.dto.response.AuthResponse;
import com.amperfume.api.dto.response.UserResponse;
import com.amperfume.api.entity.User;
import com.amperfume.api.enums.Role;
import com.amperfume.api.exception.BadRequestException;
import com.amperfume.api.exception.ConflictException;
import com.amperfume.api.exception.UnauthorizedException;
import com.amperfume.api.repository.UserRepository;
import com.amperfume.api.security.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {

    /** bcrypt ignores everything after 72 bytes. */
    private static final int MAX_PASSWORD_BYTES = 72;
    private static final int MIN_DIFFERENT_CHARACTERS = 5;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;
    /** Compared when no account matches, so an unknown e-mail takes as long as a wrong password. */
    private final String unknownAccountHash;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, AuditService auditService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
        this.unknownAccountHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        requireStrongPassword(req.password(), email);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered");
        }
        User user = User.builder()
                .fullName(req.fullName().trim())
                .email(email)
                .phone(req.phone() == null ? null : req.phone().trim())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(Role.USER)
                .active(true)
                .build();
        user = userRepository.save(user);
        return issue(user, jwtService.newFamily());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim()).orElse(null);
        boolean matches = passwordEncoder.matches(req.password(), user == null ? unknownAccountHash : user.getPasswordHash());
        // A disabled account answers like a wrong password, so it cannot be told apart.
        if (user == null || !matches || !user.isActive()) {
            if (user != null && user.getRole() == Role.ADMIN) auditService.adminSignInFailed(user.getId());
            throw new BadCredentialsException("Invalid email or password");
        }
        if (user.getRole() == Role.ADMIN) auditService.adminSignedIn(user.getId());
        return issue(user, jwtService.newFamily());
    }

    @Transactional(readOnly = true)
    public AuthResponse refresh(RefreshTokenRequest req) {
        Claims claims = jwtService.parse(req.refreshToken());
        User user = jwtService.isRefreshToken(claims)
                ? userRepository.findById(jwtService.subjectId(claims)).orElse(null)
                : null;
        if (user == null || !user.isActive() || !jwtService.matchesPassword(claims, user) || !jwtService.useOnce(claims)) {
            throw new UnauthorizedException("Invalid or expired token");
        }
        return issue(user, jwtService.family(claims));
    }

    public void logout(RefreshTokenRequest req) {
        try {
            Claims claims = jwtService.parse(req.refreshToken());
            if (jwtService.isRefreshToken(claims)) jwtService.refuseFamily(claims);
        } catch (JwtException ex) {
            // Already unusable, so there is nothing to end.
        }
    }

    static void requireStrongPassword(String password, String email) {
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            throw new BadRequestException("Password is too long");
        }
        String lower = password.toLowerCase(Locale.ROOT);
        String name = email.toLowerCase(Locale.ROOT).split("@", 2)[0];
        if (password.isBlank() || password.chars().distinct().count() < MIN_DIFFERENT_CHARACTERS
                || (name.length() >= 4 && lower.contains(name))
                || "01234567890123456789".contains(password) || "98765432109876543210".contains(password)
                || lower.contains("password") || lower.contains("qwerty") || lower.contains("azerty")) {
            throw new BadRequestException("Password is too easy to guess");
        }
    }

    private AuthResponse issue(User u, String family) {
        String access = jwtService.generateAccessToken(u, family);
        String refresh = jwtService.generateRefreshToken(u, family);
        long expires = (long) jwtService.meta().get("accessTokenExpiresIn");
        return new AuthResponse(access, refresh, "Bearer", expires, UserResponse.from(u));
    }
}
