package com.hireiq.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_answers")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_id", nullable = false)
    private Interview interview;

    private Integer questionNumber;

    @Enumerated(EnumType.STRING)
    private QuestionType questionType;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String questionText;

    @Column(columnDefinition = "TEXT")
    private String answerText;

    @Column(length = 500)
    private String answerVideoUrl;

    // Per-dimension scores (0-10 each)
    private Integer relevanceScore;
    private Integer depthScore;
    private Integer structureScore;
    private Integer technicalAccuracyScore;
    private Integer examplesUsedScore;
    private Integer communicationScore;

    // Composite score (0-100)
    private Integer compositeScore;

    @Column(columnDefinition = "TEXT")
    private String aiAnnotation;  // AI explanation of score

    private Boolean isFollowUp;

    private Integer responseTimeSeconds;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime answeredAt;

    public enum QuestionType {
        TECHNICAL, BEHAVIORAL, SITUATIONAL, CULTURE_FIT, COGNITIVE, FOLLOWUP
    }
}
