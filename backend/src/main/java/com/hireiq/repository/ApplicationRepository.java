package com.hireiq.repository;

import com.hireiq.model.Application;
import com.hireiq.model.Job;
import com.hireiq.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByCandidate(User candidate);
    List<Application> findByJob(Job job);
    List<Application> findByJobAndStatus(Job job, Application.Status status);
    Optional<Application> findByCandidateAndJob(User candidate, Job job);
    boolean existsByCandidateAndJob(User candidate, Job job);
    long countByStatus(Application.Status status);
    long countByJob(Job job);

    @Query("SELECT a FROM Application a WHERE a.job.createdBy = :hr ORDER BY a.appliedAt DESC")
    List<Application> findAllByHR(User hr);

    @Query("SELECT a FROM Application a WHERE a.job.createdBy = :hr AND a.status = :status")
    List<Application> findByHRAndStatus(User hr, Application.Status status);
}
