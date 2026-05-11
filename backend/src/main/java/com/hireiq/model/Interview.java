package com.hireiq.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "interviews")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Interview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.NOT_STARTED;

    // Scores (0-100)
    private Integer technicalScore;
    private Integer behavioralScore;
    private Integer communicationScore;
    private Integer situationalScore;
    private Integer cultureFitScore;
    private Integer overallScore;

    @Enumerated(EnumType.STRING)
    private Recommendation recommendation;

    @Column(columnDefinition = "TEXT")
    private String aiSummary;

    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Column(columnDefinition = "TEXT")
    private String areasForImprovement;

    @Column(columnDefinition = "TEXT")
    private String redFlags;

    private Integer confidencePercent;  // AI confidence in recommendation

    // HR override
    private Integer hrOverrideScore;

    @Column(columnDefinition = "TEXT")
    private String hrOverrideReason;

    // Duration
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer durationMinutes;

    // Video recording
    @Column(length = 500)
    private String videoUrl;

    @OneToMany(mappedBy = "interview", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    @Builder.Default
    private List<InterviewAnswer> answers = new ArrayList<>();

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum Status {
        NOT_STARTED, IN_PROGRESS, COMPLETED, ABANDONED, EXPIRED
    }

    public enum Recommendation {
        STRONG_HIRE, HIRE, HOLD, NO_HIRE
    }
}
