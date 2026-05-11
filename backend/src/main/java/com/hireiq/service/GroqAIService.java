package com.hireiq.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hireiq.dto.Dtos.*;
import com.hireiq.model.Interview;
import com.hireiq.model.InterviewAnswer;
import com.hireiq.model.Job;
import com.hireiq.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GroqAIService {

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Value("${groq.api.url}")
    private String groqApiUrl;

    @Value("${groq.model}")
    private String groqModel;

    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    /**
     * Generate the next interview question based on conversation so far.
     * Uses Groq Llama 3.3 70B free tier.
     */
    public NextQuestionResponse generateNextQuestion(
            Job job,
            User candidate,
            List<InterviewAnswer> previousAnswers,
            int currentQuestionNumber,
            int totalQuestions) {

        String systemPrompt = buildInterviewerSystemPrompt(job, candidate);
        String userMessage = buildNextQuestionPrompt(previousAnswers, currentQuestionNumber, totalQuestions);

        String response = callGroqAPI(systemPrompt, userMessage);

        try {
            JsonNode json = objectMapper.readTree(response);
            String content = json.path("choices").get(0)
                    .path("message").path("content").asText();

            JsonNode parsed = objectMapper.readTree(content);

            return NextQuestionResponse.builder()
                    .questionText(parsed.path("question").asText())
                    .questionType(parsed.path("type").asText("BEHAVIORAL"))
                    .questionNumber(currentQuestionNumber)
                    .totalQuestions(totalQuestions)
                    .isFollowUp(parsed.path("isFollowUp").asBoolean(false))
                    .isComplete(parsed.path("isComplete").asBoolean(false))
                    .acknowledgement(parsed.path("acknowledgement").asText(""))
                    .build();
        } catch (Exception e) {
            log.error("Error parsing Groq response: {}", e.getMessage());
            return getFallbackQuestion(currentQuestionNumber, totalQuestions);
        }
    }

    /**
     * Score a candidate's answer on 6 dimensions.
     */
    public InterviewAnswer scoreAnswer(InterviewAnswer answer, Job job) {
        String systemPrompt = buildScoringSystemPrompt(job);
        String userMessage = buildScoringPrompt(answer);

        String response = callGroqAPI(systemPrompt, userMessage);

        try {
            JsonNode json = objectMapper.readTree(response);
            String content = json.path("choices").get(0)
                    .path("message").path("content").asText();

            JsonNode scores = objectMapper.readTree(content);

            answer.setRelevanceScore(scores.path("relevance").asInt(5));
            answer.setDepthScore(scores.path("depth").asInt(5));
            answer.setStructureScore(scores.path("structure").asInt(5));
            answer.setTechnicalAccuracyScore(scores.path("technicalAccuracy").asInt(5));
            answer.setExamplesUsedScore(scores.path("examplesUsed").asInt(5));
            answer.setCommunicationScore(scores.path("communication").asInt(5));
            answer.setAiAnnotation(scores.path("annotation").asText(""));

            // Calculate composite (0-100)
            int composite = (
                answer.getRelevanceScore() +
                answer.getDepthScore() +
                answer.getStructureScore() +
                answer.getTechnicalAccuracyScore() +
                answer.getExamplesUsedScore() +
                answer.getCommunicationScore()
            ) * 10 / 6;
            answer.setCompositeScore(composite);

        } catch (Exception e) {
            log.error("Error scoring answer: {}", e.getMessage());
            setDefaultScores(answer);
        }

        return answer;
    }

    /**
     * Generate final interview scorecard after all answers submitted.
     */
    public Interview generateScorecard(Interview interview, Job job, List<InterviewAnswer> answers) {
        String systemPrompt = """
            You are an expert HR evaluator. Generate a comprehensive interview scorecard.
            Return ONLY valid JSON with no markdown or extra text.
            """;

        String answersText = answers.stream()
                .map(a -> "Q" + a.getQuestionNumber() + " [" + a.getQuestionType() + "]: " +
                          a.getQuestionText() + "\nA: " + a.getAnswerText() +
                          "\nScore: " + a.getCompositeScore() + "/100")
                .reduce("", (a, b) -> a + "\n\n" + b);

        String userMessage = """
            Job: %s at %s
            Interview answers and scores:
            %s
            
            Return JSON: {
              "technicalScore": 0-100,
              "behavioralScore": 0-100,
              "communicationScore": 0-100,
              "situationalScore": 0-100,
              "cultureFitScore": 0-100,
              "overallScore": 0-100,
              "recommendation": "STRONG_HIRE|HIRE|HOLD|NO_HIRE",
              "confidencePercent": 0-100,
              "summary": "2-3 sentence summary",
              "strengths": "top 3 strengths as bullet points",
              "areasForImprovement": "top 2-3 gaps",
              "redFlags": "any red flags or empty string"
            }
            """.formatted(job.getTitle(),
                         job.getCreatedBy() != null ? job.getCreatedBy().getCompany() : "Company",
                         answersText);

        String response = callGroqAPI(systemPrompt, userMessage);

        try {
            JsonNode json = objectMapper.readTree(response);
            String content = json.path("choices").get(0)
                    .path("message").path("content").asText();

            JsonNode card = objectMapper.readTree(content);

            interview.setTechnicalScore(card.path("technicalScore").asInt(50));
            interview.setBehavioralScore(card.path("behavioralScore").asInt(50));
            interview.setCommunicationScore(card.path("communicationScore").asInt(50));
            interview.setSituationalScore(card.path("situationalScore").asInt(50));
            interview.setCultureFitScore(card.path("cultureFitScore").asInt(50));
            interview.setOverallScore(card.path("overallScore").asInt(50));
            interview.setConfidencePercent(card.path("confidencePercent").asInt(70));
            interview.setAiSummary(card.path("summary").asText(""));
            interview.setStrengths(card.path("strengths").asText(""));
            interview.setAreasForImprovement(card.path("areasForImprovement").asText(""));
            interview.setRedFlags(card.path("redFlags").asText(""));

            String rec = card.path("recommendation").asText("HOLD");
            try {
                interview.setRecommendation(Interview.Recommendation.valueOf(rec));
            } catch (Exception e) {
                interview.setRecommendation(Interview.Recommendation.HOLD);
            }

        } catch (Exception e) {
            log.error("Error generating scorecard: {}", e.getMessage());
            setDefaultScorecard(interview);
        }

        return interview;
    }

    /**
     * Score a resume against a job description.
     */
    public Map<String, Object> scoreResume(String resumeText, Job job) {
        String systemPrompt = "You are an expert HR recruiter. Score a resume against a job description. Return ONLY valid JSON.";
        String userMessage = """
            Job Title: %s
            Required Skills: %s
            Experience Required: %s
            
            Resume:
            %s
            
            Return JSON: {
              "score": 0-100,
              "matchedSkills": ["skill1", "skill2"],
              "missingSkills": ["skill1"],
              "reason": "2-sentence explanation",
              "recommendation": "PROCEED|REVIEW|REJECT"
            }
            """.formatted(job.getTitle(), job.getRequiredSkills(), job.getExperienceRange(), resumeText);

        String response = callGroqAPI(systemPrompt, userMessage);

        try {
            JsonNode json = objectMapper.readTree(response);
            String content = json.path("choices").get(0)
                    .path("message").path("content").asText();
            return objectMapper.convertValue(objectMapper.readTree(content), Map.class);
        } catch (Exception e) {
            log.error("Resume scoring failed: {}", e.getMessage());
            return Map.of("score", 50, "reason", "Unable to score resume automatically");
        }
    }

    // ========== Private helpers ==========

    private String buildInterviewerSystemPrompt(Job job, User candidate) {
        return """
            You are Aria, a professional AI interviewer for %s.
            You are interviewing %s for the position of %s.
            
            Your personality: Warm, professional, encouraging. Like a senior interviewer at a top company.
            
            Rules:
            - Ask ONE question at a time
            - Acknowledge the previous answer briefly before asking the next
            - If the answer is shallow, generate a follow-up question
            - Never reveal scoring criteria
            - Never ask about age, religion, ethnicity, marital status, or disability
            - Keep questions relevant to the job role
            
            Job Context:
            Title: %s
            Department: %s
            Required Skills: %s
            
            Return ONLY valid JSON with no markdown or code blocks:
            {
              "acknowledgement": "brief acknowledgement of previous answer or empty for first question",
              "question": "the interview question",
              "type": "TECHNICAL|BEHAVIORAL|SITUATIONAL|CULTURE_FIT",
              "isFollowUp": true/false,
              "isComplete": true/false
            }
            """.formatted(
                job.getCreatedBy() != null ? job.getCreatedBy().getCompany() : "our company",
                candidate.getFullName(),
                job.getTitle(),
                job.getTitle(),
                job.getDepartment(),
                job.getRequiredSkills() != null ? job.getRequiredSkills() : "Not specified"
            );
    }

    private String buildNextQuestionPrompt(List<InterviewAnswer> previousAnswers, int current, int total) {
        if (previousAnswers.isEmpty()) {
            return """
                This is the FIRST question. Question 1 of %d.
                Start with a warm greeting and ask the candidate to briefly introduce themselves.
                Set isComplete to false.
                """.formatted(total);
        }

        if (current > total) {
            return """
                The interview is COMPLETE. All %d questions have been asked.
                Return acknowledgement of the last answer, a warm closing message as the question field,
                set isComplete to true.
                """.formatted(total);
        }

        InterviewAnswer last = previousAnswers.get(previousAnswers.size() - 1);
        String previousContext = previousAnswers.stream()
                .map(a -> "Q: " + a.getQuestionText() + "\nA: " + a.getAnswerText())
                .reduce("", (a, b) -> a + "\n\n" + b);

        return """
            Previous conversation:
            %s
            
            Now ask question %d of %d.
            Last answer score was approximately %d/100.
            %s
            
            If last score < 50, ask a follow-up on the same topic.
            If last score >= 50, move to the next topic area.
            Vary question types across TECHNICAL, BEHAVIORAL, SITUATIONAL, CULTURE_FIT.
            """.formatted(
                previousContext,
                current,
                total,
                last.getCompositeScore() != null ? last.getCompositeScore() : 50,
                current <= total / 2 ? "Focus on technical skills." : "Focus on behavioral and culture fit."
            );
    }

    private String buildScoringSystemPrompt(Job job) {
        return """
            You are an expert HR evaluator scoring interview answers for the role of %s.
            Score each answer on 6 dimensions (0-10 each).
            Return ONLY valid JSON with no markdown or code blocks.
            """.formatted(job.getTitle());
    }

    private String buildScoringPrompt(InterviewAnswer answer) {
        return """
            Question [%s]: %s
            
            Candidate's Answer: %s
            
            Score on each dimension (0-10):
            Return JSON: {
              "relevance": 0-10,
              "depth": 0-10,
              "structure": 0-10,
              "technicalAccuracy": 0-10,
              "examplesUsed": 0-10,
              "communication": 0-10,
              "annotation": "1-2 sentence explanation of scores"
            }
            """.formatted(
                answer.getQuestionType(),
                answer.getQuestionText(),
                answer.getAnswerText()
            );
    }

    private String callGroqAPI(String systemPrompt, String userMessage) {
        try {
            WebClient client = webClientBuilder.build();

            Map<String, Object> requestBody = Map.of(
                    "model", groqModel,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userMessage)
                    ),
                    "temperature", 0.7,
                    "max_tokens", 1024
            );

            return client.post()
                    .uri(groqApiUrl)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + groqApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
        } catch (Exception e) {
            log.error("Groq API call failed: {}", e.getMessage());
            return "{\"choices\":[{\"message\":{\"content\":\"{}\"}}]}";
        }
    }

    private NextQuestionResponse getFallbackQuestion(int current, int total) {
        String[] fallbackQuestions = {
            "Tell me about yourself and your professional background.",
            "What are your key strengths relevant to this role?",
            "Describe a challenging project you worked on and how you handled it.",
            "How do you handle working under pressure or tight deadlines?",
            "Where do you see yourself professionally in the next 3-5 years?"
        };
        int idx = Math.min(current - 1, fallbackQuestions.length - 1);
        return NextQuestionResponse.builder()
                .questionText(fallbackQuestions[idx])
                .questionType("BEHAVIORAL")
                .questionNumber(current)
                .totalQuestions(total)
                .isFollowUp(false)
                .isComplete(current > total)
                .acknowledgement(current > 1 ? "Thank you for that answer." : "")
                .build();
    }

    private void setDefaultScores(InterviewAnswer answer) {
        answer.setRelevanceScore(5);
        answer.setDepthScore(5);
        answer.setStructureScore(5);
        answer.setTechnicalAccuracyScore(5);
        answer.setExamplesUsedScore(5);
        answer.setCommunicationScore(5);
        answer.setCompositeScore(50);
        answer.setAiAnnotation("Score generated with default values due to processing error.");
    }

    private void setDefaultScorecard(Interview interview) {
        interview.setTechnicalScore(50);
        interview.setBehavioralScore(50);
        interview.setCommunicationScore(50);
        interview.setSituationalScore(50);
        interview.setCultureFitScore(50);
        interview.setOverallScore(50);
        interview.setConfidencePercent(60);
        interview.setRecommendation(Interview.Recommendation.HOLD);
        interview.setAiSummary("Scorecard generated with default values.");
        interview.setStrengths("Unable to determine strengths automatically.");
        interview.setAreasForImprovement("Please review transcript manually.");
    }
}
