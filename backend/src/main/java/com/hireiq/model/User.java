package com.hireiq.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users",
    uniqueConstraints = @UniqueConstraint(columnNames = "email"))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column
    private String password;

    @Column(length = 100)
    private String googleId;

    @Column(length = 20)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(length = 500)
    private String profilePicture;

    @Column(length = 500)
    private String linkedinUrl;

    @Column(length = 100)
    private String location;

    @Builder.Default
    private boolean emailVerified = false;

    @Builder.Default
    private boolean active = true;

    // Candidate-specific fields
    @Column(columnDefinition = "TEXT")
    private String resumeUrl;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column
    private Integer yearsOfExperience;

    @Column(length = 100)
    private String currentTitle;

    @Column(length = 100)
    private String education;

    // HR-specific fields
    @Column(length = 200)
    private String company;

    @Column(length = 100)
    private String designation;

    @Column(length = 100)
    private String companySize;

    @Column(length = 100)
    private String industry;

    @Column(length = 100)
    private String passwordResetToken;

    private LocalDateTime passwordResetTokenExpiry;

    @Column(length = 255)
    private String refreshToken;

    @Column(length = 100)
    private String emailVerificationToken;

    private LocalDateTime emailVerificationTokenExpiry;

    @Builder.Default
    private boolean profileComplete = false;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Application> applications = new ArrayList<>();

    public enum Role {
        CANDIDATE, HR, ADMIN
    }
}
