package com.hireiq.service;

import com.hireiq.dto.Dtos.*;
import com.hireiq.exception.BadRequestException;
import com.hireiq.exception.ResourceNotFoundException;
import com.hireiq.model.*;
import com.hireiq.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final InterviewAnswerRepository answerRepository;
    private final ApplicationRepository applicationRepository;
    private final GroqAIService groqAIService;
    private final EmailService emailService;

    private static final int DEFAULT_QUESTION_COUNT = 8;

    @Transactional
    public InterviewResponse startInterview(StartInterviewRequest request, String candidateEmail) {
        Application application = applicationRepository.findById(request.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Verify candidate owns this application
        if (!application.getCandidate().getEmail().equals(candidateEmail)) {
            throw new BadRequestException("Not authorized to start this interview");
        }

        // Check if interview already exists
        Interview interview = interviewRepository.findByApplication(application)
                .orElseGet(() -> {
                    Interview newInterview = Interview.builder()
                            .application(application)
                            .status(Interview.Status.NOT_STARTED)
                            .build();
                    return interviewRepository.save(newInterview);
                });

        if (interview.getStatus() == Interview.Status.COMPLETED) {
            throw new BadRequestException("Interview already completed");
        }

        // Update status to in progress
        interview.setStatus(Interview.Status.IN_PROGRESS);
        interview.setStartedAt(LocalDateTime.now());
        interviewRepository.save(interview);

        // Update application status
        application.setStatus(Application.Status.AI_INTERVIEW_PENDING);
        applicationRepository.save(application);

        return toInterviewResponse(interview, List.of());
    }

    @Transactional
    public NextQuestionResponse getNextQuestion(Long interviewId, String candidateEmail) {
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));

        if (!interview.getApplication().getCandidate().getEmail().equals(candidateEmail)) {
            throw new BadRequestException("Not authorized");
        }

        List<InterviewAnswer> answers = answerRepository.findByInterviewOrderByQuestionNumber(interview);
        int currentQuestion = answers.size() + 1;
        int totalQuestions = interview.getApplication().getJob().getInterviewQuestionCount() != null
                ? interview.getApplication().getJob().getInterviewQuestionCount()
                : DEFAULT_QUESTION_COUNT;

        return groqAIService.generateNextQuestion(
                interview.getApplication().getJob(),
                interview.getApplication().getCandidate(),
                answers,
                currentQuestion,
                totalQuestions
        );
    }

    @Transactional
    public AnswerResponse submitAnswer(SubmitAnswerRequest request, String candidateEmail) {
        Interview interview = interviewRepository.findById(request.getInterviewId())
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));

        if (!interview.getApplication().getCandidate().getEmail().equals(candidateEmail)) {
            throw new BadRequestException("Not authorized");
        }

        if (interview.getStatus() != Interview.Status.IN_PROGRESS) {
            throw new BadRequestException("Interview is not in progress");
        }

        // Build answer entity
        InterviewAnswer answer = InterviewAnswer.builder()
                .interview(interview)
                .questionNumber(request.getQuestionNumber())
                .questionText(request.getQuestionText())
                .answerText(request.getAnswerText())
                .isFollowUp(request.getIsFollowUp() != null ? request.getIsFollowUp() : false)
                .responseTimeSeconds(request.getResponseTimeSeconds())
                .build();

        // Set question type
        if (request.getQuestionType() != null) {
            try {
                answer.setQuestionType(InterviewAnswer.QuestionType.valueOf(request.getQuestionType()));
            } catch (Exception e) {
                answer.setQuestionType(InterviewAnswer.QuestionType.BEHAVIORAL);
            }
        } else {
            answer.setQuestionType(InterviewAnswer.QuestionType.BEHAVIORAL);
        }

        // Score the answer using Groq AI
        answer = groqAIService.scoreAnswer(answer, interview.getApplication().getJob());
        InterviewAnswer saved = answerRepository.save(answer);

        return toAnswerResponse(saved);
    }

    @Transactional
    public InterviewResponse completeInterview(CompleteInterviewRequest request, String candidateEmail) {
        Interview interview = interviewRepository.findById(request.getInterviewId())
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));

        if (!interview.getApplication().getCandidate().getEmail().equals(candidateEmail)) {
            throw new BadRequestException("Not authorized");
        }

        List<InterviewAnswer> answers = answerRepository.findByInterviewOrderByQuestionNumber(interview);

        if (answers.isEmpty()) {
            throw new BadRequestException("No answers recorded for this interview");
        }

        // Generate final scorecard
        groqAIService.generateScorecard(interview, interview.getApplication().getJob(), answers);

        // Update interview
        interview.setStatus(Interview.Status.COMPLETED);
        interview.setCompletedAt(LocalDateTime.now());
        if (interview.getStartedAt() != null) {
            interview.setDurationMinutes((int) ChronoUnit.MINUTES.between(
                    interview.getStartedAt(), interview.getCompletedAt()));
        }
        if (request.getVideoUrl() != null) {
            interview.setVideoUrl(request.getVideoUrl());
        }

        Interview saved = interviewRepository.save(interview);

        // Update application status
        Application app = interview.getApplication();
        app.setStatus(Application.Status.AI_INTERVIEW_COMPLETED);
        applicationRepository.save(app);

        // Notify HR
        emailService.sendInterviewCompletedNotificationToHR(
                app.getJob().getCreatedBy().getEmail(),
                app.getCandidate().getFullName(),
                app.getJob().getTitle(),
                saved.getOverallScore()
        );

        // Notify candidate
        emailService.sendInterviewCompletedToCandidateEmail(
                app.getCandidate().getEmail(),
                app.getCandidate().getFullName(),
                app.getJob().getTitle()
        );

        return toInterviewResponse(saved, answers);
    }

    public InterviewResponse getInterview(Long id) {
        Interview interview = interviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + id));
        List<InterviewAnswer> answers = answerRepository.findByInterviewOrderByQuestionNumber(interview);
        return toInterviewResponse(interview, answers);
    }

    @Transactional
    public InterviewResponse hrOverride(HrOverrideRequest request) {
        Interview interview = interviewRepository.findById(request.getInterviewId())
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));

        interview.setHrOverrideScore(request.getOverrideScore());
        interview.setHrOverrideReason(request.getReason());
        Interview saved = interviewRepository.save(interview);

        List<InterviewAnswer> answers = answerRepository.findByInterviewOrderByQuestionNumber(interview);
        return toInterviewResponse(saved, answers);
    }

    // ===== Mappers =====

    private InterviewResponse toInterviewResponse(Interview i, List<InterviewAnswer> answers) {
        return InterviewResponse.builder()
                .id(i.getId())
                .applicationId(i.getApplication().getId())
                .candidateName(i.getApplication().getCandidate().getFullName())
                .jobTitle(i.getApplication().getJob().getTitle())
                .status(i.getStatus().name())
                .technicalScore(i.getTechnicalScore())
                .behavioralScore(i.getBehavioralScore())
                .communicationScore(i.getCommunicationScore())
                .situationalScore(i.getSituationalScore())
                .cultureFitScore(i.getCultureFitScore())
                .overallScore(i.getOverallScore())
                .recommendation(i.getRecommendation() != null ? i.getRecommendation().name() : null)
                .aiSummary(i.getAiSummary())
                .strengths(i.getStrengths())
                .areasForImprovement(i.getAreasForImprovement())
                .redFlags(i.getRedFlags())
                .confidencePercent(i.getConfidencePercent())
                .hrOverrideScore(i.getHrOverrideScore())
                .hrOverrideReason(i.getHrOverrideReason())
                .videoUrl(i.getVideoUrl())
                .startedAt(i.getStartedAt())
                .completedAt(i.getCompletedAt())
                .durationMinutes(i.getDurationMinutes())
                .answers(answers.stream().map(this::toAnswerResponse).collect(Collectors.toList()))
                .build();
    }

    private AnswerResponse toAnswerResponse(InterviewAnswer a) {
        return AnswerResponse.builder()
                .id(a.getId())
                .questionNumber(a.getQuestionNumber())
                .questionType(a.getQuestionType() != null ? a.getQuestionType().name() : null)
                .questionText(a.getQuestionText())
                .answerText(a.getAnswerText())
                .relevanceScore(a.getRelevanceScore())
                .depthScore(a.getDepthScore())
                .structureScore(a.getStructureScore())
                .technicalAccuracyScore(a.getTechnicalAccuracyScore())
                .examplesUsedScore(a.getExamplesUsedScore())
                .communicationScore(a.getCommunicationScore())
                .compositeScore(a.getCompositeScore())
                .aiAnnotation(a.getAiAnnotation())
                .responseTimeSeconds(a.getResponseTimeSeconds())
                .answeredAt(a.getAnsweredAt())
                .build();
    }
}
