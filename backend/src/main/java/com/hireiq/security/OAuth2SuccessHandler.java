package com.hireiq.security;

import com.hireiq.model.User;
import com.hireiq.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Value("${hireiq.oauth2.redirect-uri}")
    private String redirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email    = oAuth2User.getAttribute("email");
        String name     = oAuth2User.getAttribute("name");
        String googleId = oAuth2User.getAttribute("sub");
        String picture  = oAuth2User.getAttribute("picture");

        if (email == null) { response.sendRedirect(redirectUri + "?error=no_email"); return; }

        boolean[] isNewUser = {false};

        User user = userRepository.findByEmail(email.toLowerCase()).orElseGet(() -> {
            isNewUser[0] = true;
            User newUser = User.builder()
                    .fullName(name != null ? name : email)
                    .email(email.toLowerCase())
                    .googleId(googleId)
                    .profilePicture(picture)
                    .role(User.Role.CANDIDATE)
                    .active(true)
                    .emailVerified(true)
                    .build();
            return userRepository.save(newUser);
        });

        // Link Google account to existing email/password user — keep their existing role
        if (user.getGoogleId() == null) {
            user.setGoogleId(googleId);
            if (user.getProfilePicture() == null && picture != null) user.setProfilePicture(picture);
        }

        // Generate JWT + refresh token
        var userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String jwtToken = jwtUtil.generateToken(userDetails, user.getRole().name(), user.getId());
        String refreshToken = UUID.randomUUID().toString();
        user.setRefreshToken(refreshToken);
        userRepository.save(user);

        String url = redirectUri
                + "?token="        + URLEncoder.encode(jwtToken, StandardCharsets.UTF_8)
                + "&refreshToken=" + URLEncoder.encode(refreshToken, StandardCharsets.UTF_8)
                + "&role="         + URLEncoder.encode(user.getRole().name(), StandardCharsets.UTF_8)
                + "&userId="       + user.getId()
                + "&fullName="     + URLEncoder.encode(user.getFullName(), StandardCharsets.UTF_8)
                + "&email="        + URLEncoder.encode(user.getEmail(), StandardCharsets.UTF_8)
                + "&profileComplete=" + user.isProfileComplete()
                + "&newUser="      + isNewUser[0]
                + (user.getCompany() != null ? "&company=" + URLEncoder.encode(user.getCompany(), StandardCharsets.UTF_8) : "");

        log.info("Google OAuth2 success: {} (newUser={})", email, isNewUser[0]);
        response.sendRedirect(url);
    }
}
