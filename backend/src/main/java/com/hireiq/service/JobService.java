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
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;

    @Transactional
    public JobResponse createJob(CreateJobRequest request, String hrEmail) {
        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new ResourceNotFoundException("HR user not found"));

        Job job = Job.builder()
                .title(request.getTitle())
                .department(request.getDepartment())
                .location(request.getLocation())
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .responsibilities(request.getResponsibilities())
                .requiredSkills(request.getRequiredSkills())
                .preferredSkills(request.getPreferredSkills())
                .experienceRange(request.getExperienceRange())
                .salaryRange(request.getSalaryRange())
                .educationRequirement(request.getEducationRequirement())
                .interviewQuestionCount(request.getInterviewQuestionCount() != null ? request.getInterviewQuestionCount() : 8)
                .passingScore(request.getPassingScore() != null ? request.getPassingScore() : 60)
                .interviewConfig(request.getInterviewConfig())
                .createdBy(hr)
                .status(Job.Status.ACTIVE)
                .build();

        if (request.getWorkType() != null) {
            try {
                job.setWorkType(Job.WorkType.valueOf(request.getWorkType().toUpperCase()));
            } catch (Exception e) {
                job.setWorkType(Job.WorkType.ONSITE);
            }
        }

        Job saved = jobRepository.save(job);
        return toJobResponse(saved);
    }

    public List<JobResponse> getActiveJobs(String keyword) {
        List<Job> jobs;
        if (keyword != null && !keyword.isBlank()) {
            jobs = jobRepository.searchJobs(keyword);
        } else {
            jobs = jobRepository.findByStatus(Job.Status.ACTIVE);
        }
        return jobs.stream().map(this::toJobResponse).collect(Collectors.toList());
    }

    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + id));
        return toJobResponse(job);
    }

    public List<JobResponse> getJobsByHR(String hrEmail) {
        User hr = userRepository.findByEmail(hrEmail)
                .orElseThrow(() -> new ResourceNotFoundException("HR user not found"));
        return jobRepository.findByCreatedBy(hr).stream()
                .map(this::toJobResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public JobResponse updateJob(Long id, CreateJobRequest request, String hrEmail) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + id));

        if (!job.getCreatedBy().getEmail().equals(hrEmail)) {
            throw new BadRequestException("Not authorized to update this job");
        }

        job.setTitle(request.getTitle());
        job.setDepartment(request.getDepartment());
        job.setLocation(request.getLocation());
        job.setDescription(request.getDescription());
        job.setRequirements(request.getRequirements());
        job.setResponsibilities(request.getResponsibilities());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setPreferredSkills(request.getPreferredSkills());
        job.setExperienceRange(request.getExperienceRange());
        job.setSalaryRange(request.getSalaryRange());
        if (request.getInterviewQuestionCount() != null) job.setInterviewQuestionCount(request.getInterviewQuestionCount());
        if (request.getPassingScore() != null) job.setPassingScore(request.getPassingScore());

        return toJobResponse(jobRepository.save(job));
    }

    @Transactional
    public void closeJob(Long id, String hrEmail) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (!job.getCreatedBy().getEmail().equals(hrEmail)) {
            throw new BadRequestException("Not authorized");
        }
        job.setStatus(Job.Status.CLOSED);
        jobRepository.save(job);
    }

    private JobResponse toJobResponse(Job job) {
        long applicantCount = applicationRepository.countByJob(job);
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .department(job.getDepartment())
                .location(job.getLocation())
                .workType(job.getWorkType() != null ? job.getWorkType().name() : null)
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .responsibilities(job.getResponsibilities())
                .requiredSkills(job.getRequiredSkills())
                .preferredSkills(job.getPreferredSkills())
                .experienceRange(job.getExperienceRange())
                .salaryRange(job.getSalaryRange())
                .educationRequirement(job.getEducationRequirement())
                .status(job.getStatus().name())
                .interviewQuestionCount(job.getInterviewQuestionCount())
                .passingScore(job.getPassingScore())
                .createdById(job.getCreatedBy().getId())
                .createdByName(job.getCreatedBy().getFullName())
                .createdByCompany(job.getCreatedBy().getCompany())
                .applicantCount(applicantCount)
                .createdAt(job.getCreatedAt())
                .build();
    }
}
