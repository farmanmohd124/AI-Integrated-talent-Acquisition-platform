package com.hireiq.repository;

import com.hireiq.model.Job;
import com.hireiq.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByStatus(Job.Status status);
    List<Job> findByCreatedBy(User createdBy);
    List<Job> findByCreatedByAndStatus(User createdBy, Job.Status status);
    long countByStatus(Job.Status status);
    long countByCreatedBy(User createdBy);

    @Query("SELECT j FROM Job j WHERE j.status = 'ACTIVE' AND " +
           "(LOWER(j.title) LIKE LOWER(CONCAT('%',:keyword,'%')) OR " +
           "LOWER(j.department) LIKE LOWER(CONCAT('%',:keyword,'%')) OR " +
           "LOWER(j.description) LIKE LOWER(CONCAT('%',:keyword,'%')))")
    List<Job> searchJobs(String keyword);
}
