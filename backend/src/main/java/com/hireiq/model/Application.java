package com.hireiq.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "applications",
    uniqueConstraints = @UniqueConstraint(columnNames = {"candidate_id", "job_id"}))
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private User candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.APPLIED;

    @Column(columnDefinition = "TEXT")
    private String coverLetter;

    private Integer resumeScore;  // AI resume match score 0-100

    @Column(columnDefinition = "TEXT")
    private String resumeScoreReason;

    // HR notes
    @Column(columnDefinition = "TEXT")
    private String hrNotes;

    @Column(columnDefinition = "TEXT")
    private String rejectionReason;

    @OneToOne(mappedBy = "application", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Interview interview;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime appliedAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum Status {
        APPLIED,
        SCREENING,
        AI_INTERVIEW_PENDING,
        AI_INTERVIEW_COMPLETED,
        HR_REVIEW,
        SHORTLISTED,
        HUMAN_INTERVIEW_SCHEDULED,
        OFFERED,
        HIRED,
        REJECTED,
        WITHDRAWN
    }
}
