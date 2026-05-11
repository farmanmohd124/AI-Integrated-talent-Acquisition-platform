package com.hireiq.dto;

import com.hireiq.model.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

public class Dtos {

    // ===== AUTH =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RegisterCandidateRequest {
        @NotBlank String fullName;
        @NotBlank @Email String email;
        @NotBlank @Size(min = 8) String password;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RegisterHrRequest {
        @NotBlank String fullName;
        @NotBlank @Email String email;
        @NotBlank @Size(min = 8) String password;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RegisterResponse {
        String message;
        String email;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CompleteProfileRequest {
        String phone;
        String location;
        String role; // optional: lets Google OAuth2 new users pick CANDIDATE or HR
        String currentTitle;
        String skills;
        Integer yearsOfExperience;
        String education;
        String linkedinUrl;
        String company;
        String designation;
        String companySize;
        String industry;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ChangePasswordRequest {
        @NotBlank String currentPassword;
        @NotBlank @Size(min = 8) String newPassword;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RefreshTokenRequest {
        @NotBlank String refreshToken;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank @Email String email;
        @NotBlank String password;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ForgotPasswordRequest {
        @NotBlank @Email String email;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ResetPasswordRequest {
        @NotBlank String token;
        @NotBlank @Size(min = 8) String newPassword;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AuthResponse {
        String token;
        String refreshToken;
        String role;
        Long userId;
        String fullName;
        String email;
        String company;
        boolean emailVerified;
        boolean profileComplete;
    }

    // ===== USER =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserProfileResponse {
        Long id;
        String fullName;
        String email;
        String phone;
        String role;
        String location;
        String linkedinUrl;
        String profilePicture;
        String resumeUrl;
        String skills;
        Integer yearsOfExperience;
        String currentTitle;
        String education;
        String company;
        String designation;
        LocalDateTime createdAt;
    }

    // ===== JOB =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CreateJobRequest {
        @NotBlank String title;
        @NotBlank String department;
        @NotBlank String location;
        String workType;
        @NotBlank String description;
        String requirements;
        String responsibilities;
        String requiredSkills;
        String preferredSkills;
        String experienceRange;
        String salaryRange;
        String educationRequirement;
        Integer interviewQuestionCount;
        Integer passingScore;
        String interviewConfig;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class JobResponse {
        Long id;
        String title;
        String department;
        String location;
        String workType;
        String description;
        String requirements;
        String responsibilities;
        String requiredSkills;
        String preferredSkills;
        String experienceRange;
        String salaryRange;
        String educationRequirement;
        String status;
        Integer interviewQuestionCount;
        Integer passingScore;
        Long createdById;
        String createdByName;
        String createdByCompany;
        Long applicantCount;
        LocalDateTime createdAt;
    }

    // ===== APPLICATION =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ApplyRequest {
        @NotNull Long jobId;
        String coverLetter;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ApplicationResponse {
        Long id;
        Long jobId;
        String jobTitle;
        String company;
        String candidateName;
        String candidateEmail;
        String status;
        Integer resumeScore;
        String resumeScoreReason;
        Integer interviewScore;
        String interviewRecommendation;
        LocalDateTime appliedAt;
        LocalDateTime updatedAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UpdateApplicationStatusRequest {
        @NotBlank String status;
        String rejectionReason;
        String hrNotes;
    }

    // ===== INTERVIEW =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class StartInterviewRequest {
        @NotNull Long applicationId;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SubmitAnswerRequest {
        @NotNull Long interviewId;
        @NotNull Integer questionNumber;
        @NotBlank String questionText;
        @NotBlank String answerText;
        String questionType;
        Integer responseTimeSeconds;
        Boolean isFollowUp;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class InterviewResponse {
        Long id;
        Long applicationId;
        String candidateName;
        String jobTitle;
        String status;
        Integer technicalScore;
        Integer behavioralScore;
        Integer communicationScore;
        Integer situationalScore;
        Integer cultureFitScore;
        Integer overallScore;
        String recommendation;
        String aiSummary;
        String strengths;
        String areasForImprovement;
        String redFlags;
        Integer confidencePercent;
        Integer hrOverrideScore;
        String hrOverrideReason;
        String videoUrl;
        LocalDateTime startedAt;
        LocalDateTime completedAt;
        Integer durationMinutes;
        List<AnswerResponse> answers;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AnswerResponse {
        Long id;
        Integer questionNumber;
        String questionType;
        String questionText;
        String answerText;
        Integer relevanceScore;
        Integer depthScore;
        Integer structureScore;
        Integer technicalAccuracyScore;
        Integer examplesUsedScore;
        Integer communicationScore;
        Integer compositeScore;
        String aiAnnotation;
        Integer responseTimeSeconds;
        LocalDateTime answeredAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class NextQuestionResponse {
        String questionText;
        String questionType;
        Integer questionNumber;
        Integer totalQuestions;
        Boolean isFollowUp;
        Boolean isComplete;
        String acknowledgement;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CompleteInterviewRequest {
        @NotNull Long interviewId;
        String videoUrl;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class HrOverrideRequest {
        @NotNull Long interviewId;
        @NotNull Integer overrideScore;
        @NotBlank String reason;
    }

    // ===== DASHBOARD =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class HrDashboardStats {
        long totalJobs;
        long activeJobs;
        long totalApplications;
        long pendingReview;
        long completedInterviews;
        long shortlisted;
        long hired;
        Double averageScore;
        List<ApplicationResponse> recentApplications;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CandidateDashboardStats {
        long totalApplications;
        long pendingInterviews;
        long completedInterviews;
        long shortlisted;
        List<ApplicationResponse> recentApplications;
    }

    // ===== GENERIC =====

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ApiResponse<T> {
        boolean success;
        T data;
        String message;
        String timestamp;

        public static <T> ApiResponse<T> ok(T data) {
            return ApiResponse.<T>builder()
                    .success(true).data(data)
                    .timestamp(LocalDateTime.now().toString()).build();
        }

        public static <T> ApiResponse<T> ok(T data, String message) {
            return ApiResponse.<T>builder()
                    .success(true).data(data).message(message)
                    .timestamp(LocalDateTime.now().toString()).build();
        }

        public static <T> ApiResponse<T> error(String message) {
            return ApiResponse.<T>builder()
                    .success(false).message(message)
                    .timestamp(LocalDateTime.now().toString()).build();
        }
    }
}
