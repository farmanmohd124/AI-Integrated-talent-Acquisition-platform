package com.hireiq.service;

import com.hireiq.dto.Dtos.*;
import com.hireiq.exception.BadRequestException;
import com.hireiq.exception.ResourceNotFoundException;
import com.hireiq.model.User;
import com.hireiq.repository.UserRepository;
import com.hireiq.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final EmailService emailService;
    private final LoginAttemptService loginAttemptService;

    @Transactional
    public RegisterResponse registerCandidate(RegisterCandidateRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new BadRequestException("Email already registered: " + request.getEmail());
        }
        String verificationToken = UUID.randomUUID().toString();
        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.CANDIDATE)
                .emailVerificationToken(verificationToken)
                .emailVerificationTokenExpiry(LocalDateTime.now().plusHours(24))
                .build();
        userRepository.save(user);
        emailService.sendVerificationEmail(user.getEmail(), user.getFullName(), verificationToken);
        log.info("Registered candidate (unverified): {}", user.getEmail());
        return RegisterResponse.builder()
                .message("Verification email sent. Please check your inbox.")
                .email(user.getEmail())
                .build();
    }

    @Transactional
    public RegisterResponse registerHr(RegisterHrRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new BadRequestException("Email already registered: " + request.getEmail());
        }
        String verificationToken = UUID.randomUUID().toString();
        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.HR)
                .emailVerificationToken(verificationToken)
                .emailVerificationTokenExpiry(LocalDateTime.now().plusHours(24))
                .build();
        userRepository.save(user);
        emailService.sendVerificationEmail(user.getEmail(), user.getFullName(), verificationToken);
        log.info("Registered HR (unverified): {}", user.getEmail());
        return RegisterResponse.builder()
                .message("Verification email sent. Please check your inbox.")
                .email(user.getEmail())
                .build();
    }

    @Transactional
    public AuthResponse verifyEmail(String token) {
        User user = userRepository.findByEmailVerificationToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid or expired verification link."));
        if (user.getEmailVerificationTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Verification link expired. Please request a new one.");
        }
        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        user.setEmailVerificationTokenExpiry(null);
        userRepository.save(user);
        emailService.sendWelcomeEmail(user.getEmail(), user.getFullName(), user.getRole().name());
        log.info("Email verified for: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    @Transactional
    public void resendVerification(String email) {
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.isEmailVerified()) throw new BadRequestException("Email is already verified.");
        String token = UUID.randomUUID().toString();
        user.setEmailVerificationToken(token);
        user.setEmailVerificationTokenExpiry(LocalDateTime.now().plusHours(24));
        userRepository.save(user);
        emailService.sendVerificationEmail(user.getEmail(), user.getFullName(), token);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (user.getGoogleId() != null && (user.getPassword() == null || user.getPassword().isEmpty())) {
            throw new BadRequestException("This account uses Google sign-in. Please click 'Continue with Google'.");
        }
        if (!user.isEmailVerified()) {
            throw new BadRequestException("Please verify your email before logging in. Check your inbox.");
        }
        if (loginAttemptService.isBlocked(email)) {
            long secs = loginAttemptService.remainingBlockSeconds(email);
            throw new BadRequestException("Too many failed attempts. Try again in " + (secs / 60 + 1) + " minute(s).");
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (BadCredentialsException e) {
            loginAttemptService.recordFailure(email);
            throw new BadRequestException("Invalid email or password");
        }

        loginAttemptService.clearAttempts(email);
        log.info("Login: {}", email);
        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse completeProfile(String email, CompleteProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Allow Google OAuth2 new users to set their role during profile setup
        if (request.getRole() != null) {
            try {
                user.setRole(User.Role.valueOf(request.getRole().toUpperCase()));
            } catch (IllegalArgumentException ignored) { }
        }

        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getLocation() != null) user.setLocation(request.getLocation());
        if (request.getCurrentTitle() != null) user.setCurrentTitle(request.getCurrentTitle());
        if (request.getSkills() != null) user.setSkills(request.getSkills());
        if (request.getYearsOfExperience() != null) user.setYearsOfExperience(request.getYearsOfExperience());
        if (request.getEducation() != null) user.setEducation(request.getEducation());
        if (request.getLinkedinUrl() != null) user.setLinkedinUrl(request.getLinkedinUrl());
        if (request.getCompany() != null) user.setCompany(request.getCompany());
        if (request.getDesignation() != null) user.setDesignation(request.getDesignation());
        if (request.getCompanySize() != null) user.setCompanySize(request.getCompanySize());
        if (request.getIndustry() != null) user.setIndustry(request.getIndustry());

        user.setProfileComplete(true);
        userRepository.save(user);
        log.info("Profile completed for: {}", email);
        return buildAuthResponse(user);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            throw new BadRequestException("This account uses Google sign-in and has no password to change.");
        }
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed for: {}", email);
    }

    @Transactional
    public AuthResponse refreshAccessToken(String token) {
        User user = userRepository.findByRefreshToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid or expired refresh token."));
        return buildAuthResponse(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail().toLowerCase());
        if (userOpt.isEmpty()) return;
        User user = userOpt.get();
        if (user.getGoogleId() != null && (user.getPassword() == null || user.getPassword().isEmpty())) return;
        String token = UUID.randomUUID().toString();
        user.setPasswordResetToken(token);
        user.setPasswordResetTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        emailService.sendPasswordResetEmail(user.getEmail(), user.getFullName(), token);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByPasswordResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset link."));
        if (user.getPasswordResetTokenExpiry() == null ||
                user.getPasswordResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset link has expired. Please request a new one.");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiry(null);
        userRepository.save(user);
    }

    public UserProfileResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(String email, UserProfileResponse updates) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (updates.getFullName() != null) user.setFullName(updates.getFullName());
        if (updates.getPhone() != null) user.setPhone(updates.getPhone());
        if (updates.getLocation() != null) user.setLocation(updates.getLocation());
        if (updates.getLinkedinUrl() != null) user.setLinkedinUrl(updates.getLinkedinUrl());
        if (updates.getSkills() != null) user.setSkills(updates.getSkills());
        if (updates.getYearsOfExperience() != null) user.setYearsOfExperience(updates.getYearsOfExperience());
        if (updates.getCurrentTitle() != null) user.setCurrentTitle(updates.getCurrentTitle());
        if (updates.getEducation() != null) user.setEducation(updates.getEducation());
        return toProfileResponse(userRepository.save(user));
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse buildAuthResponse(User user) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String jwtToken = jwtUtil.generateToken(userDetails, user.getRole().name(), user.getId());
        String newRefreshToken = UUID.randomUUID().toString();
        user.setRefreshToken(newRefreshToken);
        userRepository.save(user);
        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(newRefreshToken)
                .role(user.getRole().name())
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .company(user.getCompany())
                .emailVerified(user.isEmailVerified())
                .profileComplete(user.isProfileComplete())
                .build();
    }

    private UserProfileResponse toProfileResponse(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole().name())
                .location(user.getLocation())
                .linkedinUrl(user.getLinkedinUrl())
                .profilePicture(user.getProfilePicture())
                .resumeUrl(user.getResumeUrl())
                .skills(user.getSkills())
                .yearsOfExperience(user.getYearsOfExperience())
                .currentTitle(user.getCurrentTitle())
                .education(user.getEducation())
                .company(user.getCompany())
                .designation(user.getDesignation())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
