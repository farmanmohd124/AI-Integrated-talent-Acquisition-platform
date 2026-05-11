package com.hireiq.service;

import com.hireiq.dto.Dtos.*;
import com.hireiq.exception.ResourceNotFoundException;
import com.hireiq.model.*;
import com.hireiq.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;

    public HrDashboardStats getHrDashboard(String hrEmail) {
        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new ResourceNotFoundException("HR not found"));

        long totalJobs = jobRepository.countByCreatedBy(hr);
        long activeJobs = jobRepository.findByCreatedByAndStatus(hr, Job.Status.ACTIVE).size();
        List<Application> allApps = applicationRepository.findAllByHR(hr);
        long totalApplications = allApps.size();
        long pendingReview = allApps.stream()
                .filter(a -> a.getStatus() == Application.Status.AI_INTERVIEW_COMPLETED || a.getStatus() == Application.Status.HR_REVIEW)
                .count();
        long completedInterviews = interviewRepository.findAllByHR(hr.getId()).stream()
                .filter(i -> i.getStatus() == Interview.Status.COMPLETED).count();
        long shortlisted = allApps.stream()
                .filter(a -> a.getStatus() == Application.Status.SHORTLISTED).count();
        long hired = allApps.stream()
                .filter(a -> a.getStatus() == Application.Status.HIRED).count();
        Double avgScore = interviewRepository.getAverageScoreByHR(hr.getId());

        List<ApplicationResponse> recent = allApps.stream()
                .limit(10)
                .map(a -> ApplicationResponse.builder()
                        .id(a.getId())
                        .jobId(a.getJob().getId())
                        .jobTitle(a.getJob().getTitle())
                        .company(a.getJob().getCreatedBy().getCompany())
                        .candidateName(a.getCandidate().getFullName())
                        .candidateEmail(a.getCandidate().getEmail())
                        .status(a.getStatus().name())
                        .appliedAt(a.getAppliedAt())
                        .interviewScore(a.getInterview() != null ? a.getInterview().getOverallScore() : null)
                        .interviewRecommendation(a.getInterview() != null && a.getInterview().getRecommendation() != null
                                ? a.getInterview().getRecommendation().name() : null)
                        .build())
                .collect(Collectors.toList());

        return HrDashboardStats.builder()
                .totalJobs(totalJobs)
                .activeJobs(activeJobs)
                .totalApplications(totalApplications)
                .pendingReview(pendingReview)
                .completedInterviews(completedInterviews)
                .shortlisted(shortlisted)
                .hired(hired)
                .averageScore(avgScore)
                .recentApplications(recent)
                .build();
    }

    public CandidateDashboardStats getCandidateDashboard(String candidateEmail) {
        User candidate = userRepository.findByEmail(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        List<Application> apps = applicationRepository.findByCandidate(candidate);

        long pendingInterviews = apps.stream()
                .filter(a -> a.getStatus() == Application.Status.AI_INTERVIEW_PENDING).count();
        long completedInterviews = apps.stream()
                .filter(a -> a.getInterview() != null && a.getInterview().getStatus() == Interview.Status.COMPLETED).count();
        long shortlisted = apps.stream()
                .filter(a -> a.getStatus() == Application.Status.SHORTLISTED).count();

        List<ApplicationResponse> recent = apps.stream()
                .limit(5)
                .map(a -> ApplicationResponse.builder()
                        .id(a.getId())
                        .jobId(a.getJob().getId())
                        .jobTitle(a.getJob().getTitle())
                        .company(a.getJob().getCreatedBy().getCompany())
                        .status(a.getStatus().name())
                        .appliedAt(a.getAppliedAt())
                        .interviewScore(a.getInterview() != null ? a.getInterview().getOverallScore() : null)
                        .build())
                .collect(Collectors.toList());

        return CandidateDashboardStats.builder()
                .totalApplications(apps.size())
                .pendingInterviews(pendingInterviews)
                .completedInterviews(completedInterviews)
                .shortlisted(shortlisted)
                .recentApplications(recent)
                .build();
    }
}
