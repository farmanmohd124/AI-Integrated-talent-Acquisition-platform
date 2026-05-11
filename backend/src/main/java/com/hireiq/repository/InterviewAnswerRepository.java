package com.hireiq.repository;

import com.hireiq.model.Interview;
import com.hireiq.model.InterviewAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewAnswerRepository extends JpaRepository<InterviewAnswer, Long> {
    List<InterviewAnswer> findByInterviewOrderByQuestionNumber(Interview interview);
    List<InterviewAnswer> findByInterviewId(Long interviewId);
}
