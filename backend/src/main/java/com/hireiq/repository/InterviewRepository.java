package com.hireiq.repository;

import com.hireiq.model.Application;
import com.hireiq.model.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    Optional<Interview> findByApplication(Application application);
    Optional<Interview> findByApplicationId(Long applicationId);
    List<Interview> findByStatus(Interview.Status status);
    long countByStatus(Interview.Status status);

    @Query("SELECT i FROM Interview i WHERE i.application.job.createdBy.id = :hrId")
    List<Interview> findAllByHR(Long hrId);

    @Query("SELECT AVG(i.overallScore) FROM Interview i WHERE i.application.job.createdBy.id = :hrId AND i.status = 'COMPLETED'")
    Double getAverageScoreByHR(Long hrId);
}
