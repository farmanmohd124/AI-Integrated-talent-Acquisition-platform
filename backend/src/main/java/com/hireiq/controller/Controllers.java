package com.hireiq.controller;

import com.hireiq.dto.Dtos.*;
import com.hireiq.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// ===== JOB CONTROLLER =====

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
class JobController {

    private final JobService jobService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobResponse>>> getJobs(
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(ApiResponse.ok(jobService.getActiveJobs(keyword)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobResponse>> getJob(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(jobService.getJobById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<JobResponse>> createJob(
            @Valid @RequestBody CreateJobRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        JobResponse job = jobService.createJob(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(job, "Job posted successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
            @PathVariable Long id,
            @RequestBody CreateJobRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(jobService.updateJob(id, request, userDetails.getUsername())));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<ApiResponse<Void>> closeJob(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        jobService.closeJob(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(null, "Job closed"));
    }

    @GetMapping("/mine")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getMyJobs(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(jobService.getJobsByHR(userDetails.getUsername())));
    }
}

// ===== APPLICATION CONTROLLER =====

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    public ResponseEntity<ApiResponse<ApplicationResponse>> apply(
            @Valid @RequestBody ApplyRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        ApplicationResponse response = applicationService.apply(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response, "Application submitted"));
    }

    @GetMapping("/mine")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getMyApplications(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                applicationService.getCandidateApplications(userDetails.getUsername())));
    }

    @GetMapping("/job/{jobId}")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getJobApplications(
            @PathVariable Long jobId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                applicationService.getApplicationsForJob(jobId, userDetails.getUsername())));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getAllApplications(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                applicationService.getAllHrApplications(userDetails.getUsername())));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateApplicationStatusRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                applicationService.updateStatus(id, request, userDetails.getUsername()),
                "Status updated"));
    }
}

// ===== INTERVIEW CONTROLLER =====

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<InterviewResponse>> startInterview(
            @Valid @RequestBody StartInterviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                interviewService.startInterview(request, userDetails.getUsername()),
                "Interview started"));
    }

    @GetMapping("/{id}/next-question")
    public ResponseEntity<ApiResponse<NextQuestionResponse>> getNextQuestion(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                interviewService.getNextQuestion(id, userDetails.getUsername())));
    }

    @PostMapping("/answer")
    public ResponseEntity<ApiResponse<AnswerResponse>> submitAnswer(
            @Valid @RequestBody SubmitAnswerRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                interviewService.submitAnswer(request, userDetails.getUsername())));
    }

    @PostMapping("/complete")
    public ResponseEntity<ApiResponse<InterviewResponse>> completeInterview(
            @RequestBody CompleteInterviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                interviewService.completeInterview(request, userDetails.getUsername()),
                "Interview completed and scorecard generated"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InterviewResponse>> getInterview(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(interviewService.getInterview(id)));
    }

    @PatchMapping("/hr-override")
    public ResponseEntity<ApiResponse<InterviewResponse>> hrOverride(
            @RequestBody HrOverrideRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(interviewService.hrOverride(request), "Score overridden"));
    }
}

// ===== DASHBOARD CONTROLLER =====

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/hr")
    public ResponseEntity<ApiResponse<HrDashboardStats>> hrDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                dashboardService.getHrDashboard(userDetails.getUsername())));
    }

    @GetMapping("/candidate")
    public ResponseEntity<ApiResponse<CandidateDashboardStats>> candidateDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                dashboardService.getCandidateDashboard(userDetails.getUsername())));
    }
}
