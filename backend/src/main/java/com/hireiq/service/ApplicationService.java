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

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public ApplicationResponse apply(ApplyRequest request, String candidateEmail) {
        User candidate = userRepository.findByEmail(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + request.getJobId()));

        if (job.getStatus() != Job.Status.ACTIVE) {
            throw new BadRequestException("Job is no longer accepting applications");
        }

        if (applicationRepository.existsByCandidateAndJob(candidate, job)) {
            throw new BadRequestException("You have already applied for this job");
        }

        Application application = Application.builder()
                .candidate(candidate)
                .job(job)
                .coverLetter(request.getCoverLetter())
                .status(Application.Status.APPLIED)
                .build();

        Application saved = applicationRepository.save(application);

        // Notify HR
        emailService.sendNewApplicationNotification(
                job.getCreatedBy().getEmail(),
                candidate.getFullName(),
                job.getTitle()
        );

        return toApplicationResponse(saved);
    }

    public List<ApplicationResponse> getCandidateApplications(String candidateEmail) {
        User candidate = userRepository.findByEmail(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        return applicationRepository.findByCandidate(candidate).stream()
                .map(this::toApplicationResponse)
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getApplicationsForJob(Long jobId, String hrEmail) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.getCreatedBy().getEmail().equals(hrEmail)) {
            throw new BadRequestException("Not authorized to view applications for this job");
        }

        return applicationRepository.findByJob(job).stream()
                .map(this::toApplicationResponse)
                .collect(Collectors.toList());
    }

    public List<ApplicationResponse> getAllHrApplications(String hrEmail) {
        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new ResourceNotFoundException("HR user not found"));

        return applicationRepository.findAllByHR(hr).stream()
                .map(this::toApplicationResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ApplicationResponse updateStatus(Long id, UpdateApplicationStatusRequest request, String hrEmail) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJob().getCreatedBy().getEmail().equals(hrEmail)) {
            throw new BadRequestException("Not authorized");
        }

        Application.Status status;
        try {
            status = Application.Status.valueOf(request.getStatus().toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Invalid status: " + request.getStatus());
        }

        application.setStatus(status);
        if (request.getHrNotes() != null) application.setHrNotes(request.getHrNotes());
        if (request.getRejectionReason() != null) application.setRejectionReason(request.getRejectionReason());

        Application saved = applicationRepository.save(application);

        // Notify candidate of status change
        if (status == Application.Status.REJECTED || status == Application.Status.SHORTLISTED || status == Application.Status.OFFERED) {
            emailService.sendApplicationStatusUpdate(
                    application.getCandidate().getEmail(),
                    application.getCandidate().getFullName(),
                    application.getJob().getTitle(),
                    status.name(),
                    request.getRejectionReason()
            );
        }

        return toApplicationResponse(saved);
    }

    private ApplicationResponse toApplicationResponse(Application a) {
        Integer interviewScore = null;
        String recommendation = null;
        if (a.getInterview() != null) {
            interviewScore = a.getInterview().getOverallScore();
            recommendation = a.getInterview().getRecommendation() != null
                    ? a.getInterview().getRecommendation().name() : null;
        }

        return ApplicationResponse.builder()
                .id(a.getId())
                .jobId(a.getJob().getId())
                .jobTitle(a.getJob().getTitle())
                .company(a.getJob().getCreatedBy().getCompany())
                .candidateName(a.getCandidate().getFullName())
                .candidateEmail(a.getCandidate().getEmail())
                .status(a.getStatus().name())
                .resumeScore(a.getResumeScore())
                .resumeScoreReason(a.getResumeScoreReason())
                .interviewScore(interviewScore)
                .interviewRecommendation(recommendation)
                .appliedAt(a.getAppliedAt())
                .updatedAt(a.getUpdatedAt())
                .build();
    }
}
