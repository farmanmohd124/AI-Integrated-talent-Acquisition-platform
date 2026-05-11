package com.hireiq.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "jobs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(nullable = false, length = 100)
    private String location;

    @Enumerated(EnumType.STRING)
    private WorkType workType;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Column(columnDefinition = "TEXT")
    private String responsibilities;

    @Column(length = 200)
    private String requiredSkills;

    @Column(length = 200)
    private String preferredSkills;

    @Column(length = 100)
    private String experienceRange;

    @Column(length = 100)
    private String salaryRange;

    @Column(length = 100)
    private String educationRequirement;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.ACTIVE;

    // Interview configuration
    private Integer interviewQuestionCount;

    @Column(columnDefinition = "TEXT")
    private String interviewConfig;  // JSON: question weights, pass threshold

    private Integer passingScore;  // minimum score to advance (0-100)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @OneToMany(mappedBy = "job", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Application> applications = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum WorkType {
        REMOTE, HYBRID, ONSITE
    }

    public enum Status {
        ACTIVE, PAUSED, CLOSED, DRAFT
    }
}
