package com.hireiq.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${hireiq.email.from}")
    private String fromEmail;

    @Value("${hireiq.email.from-name}")
    private String fromName;

    @Value("${hireiq.app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendWelcomeEmail(String toEmail, String name, String role) {
        String subject = "Welcome to HireIQ!";
        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #6366f1;">Welcome to HireIQ, %s!</h1>
              <p>Your account has been created successfully as a <strong>%s</strong>.</p>
              %s
              <p style="color: #666; font-size: 12px; margin-top: 30px;">
                If you have any questions, reply to this email.
              </p>
            </div>
            """.formatted(
                name, role,
                role.equals("CANDIDATE")
                    ? "<p>Browse open positions, apply, and complete AI interviews — all from your dashboard.</p>"
                    : "<p>Start posting jobs, configuring AI interviews, and managing your hiring pipeline.</p>"
            );
        sendEmail(toEmail, subject, html);
    }

    @Async
    public void sendNewApplicationNotification(String hrEmail, String candidateName, String jobTitle) {
        String subject = "New application: " + jobTitle;
        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #6366f1;">New Application Received</h2>
              <p><strong>%s</strong> has applied for <strong>%s</strong>.</p>
              <p>Log in to your HireIQ dashboard to review the application.</p>
            </div>
            """.formatted(candidateName, jobTitle);
        sendEmail(hrEmail, subject, html);
    }

    @Async
    public void sendInterviewCompletedNotificationToHR(String hrEmail, String candidateName,
                                                        String jobTitle, Integer score) {
        String subject = "Interview completed: " + candidateName + " — " + jobTitle;
        String scoreText = score != null ? "Score: <strong>" + score + "/100</strong>" : "Score: Pending";
        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #6366f1;">AI Interview Completed</h2>
              <p><strong>%s</strong> has completed their AI interview for <strong>%s</strong>.</p>
              <p>%s</p>
              <p>Log in to HireIQ to review the full scorecard, transcript, and video.</p>
            </div>
            """.formatted(candidateName, jobTitle, scoreText);
        sendEmail(hrEmail, subject, html);
    }

    @Async
    public void sendInterviewCompletedToCandidateEmail(String candidateEmail, String name, String jobTitle) {
        String subject = "Interview submitted — " + jobTitle;
        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #6366f1;">Interview Submitted!</h2>
              <p>Hi %s,</p>
              <p>Your AI interview for <strong>%s</strong> has been submitted successfully.</p>
              <p>The hiring team will review your responses and get back to you within a few business days.</p>
              <p>You can track your application status in your HireIQ dashboard.</p>
            </div>
            """.formatted(name, jobTitle);
        sendEmail(candidateEmail, subject, html);
    }

    @Async
    public void sendApplicationStatusUpdate(String candidateEmail, String name,
                                             String jobTitle, String status, String reason) {
        String subject = "Application update: " + jobTitle;
        String statusMessage = switch (status) {
            case "SHORTLISTED" -> "Congratulations! You've been shortlisted for " + jobTitle + ".";
            case "OFFERED" -> "Great news! You've received an offer for " + jobTitle + "!";
            case "REJECTED" -> "Thank you for applying to " + jobTitle + ". After careful review, we won't be moving forward at this time.";
            default -> "Your application for " + jobTitle + " has been updated to: " + status;
        };

        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #6366f1;">Application Update</h2>
              <p>Hi %s,</p>
              <p>%s</p>
              %s
              <p>Log in to HireIQ to see full details.</p>
            </div>
            """.formatted(
                name,
                statusMessage,
                reason != null ? "<p><em>" + reason + "</em></p>" : ""
            );
        sendEmail(candidateEmail, subject, html);
    }

    @Async
    public void sendVerificationEmail(String toEmail, String name, String token) {
        String subject = "Verify your HireIQ email";
        String verifyLink = frontendUrl + "/verify-email?token=" + token;
        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #fafaf9;">
              <div style="background: white; border-radius: 16px; padding: 40px; border: 1px solid #e4e4e7;">
                <div style="text-align: center; margin-bottom: 32px;">
                  <div style="display: inline-flex; background: #6855ff; border-radius: 12px; padding: 10px 16px;">
                    <span style="color: white; font-weight: 800; font-size: 20px;">HireIQ</span>
                  </div>
                </div>
                <h2 style="color: #0d0d0d; margin-bottom: 8px;">Verify your email</h2>
                <p style="color: #52525b;">Hi %s, welcome to HireIQ! Click below to verify your email and activate your account.</p>
                <div style="text-align: center; margin: 32px 0;">
                  <a href="%s" style="background: #6855ff; color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 15px; display: inline-block;">
                    Verify Email Address
                  </a>
                </div>
                <p style="color: #a1a1aa; font-size: 13px; text-align: center;">Link expires in 24 hours. If you didn't create an account, ignore this email.</p>
              </div>
            </div>
            """.formatted(name, verifyLink);
        sendEmail(toEmail, subject, html);
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String name, String token) {
        String subject = "Reset your HireIQ password";
        String resetLink = frontendUrl + "/reset-password?token=" + token;
        String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #6366f1;">Reset Your Password</h2>
              <p>Hi %s,</p>
              <p>We received a request to reset your HireIQ password. Click the button below to set a new password:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="%s" style="background: #6366f1; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
                  Reset Password
                </a>
              </div>
              <p style="color: #666; font-size: 13px;">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
            </div>
            """.formatted(name, resetLink);
        sendEmail(toEmail, subject, html);
    }

    private void sendEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, fromName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Email sent to: {}, subject: {}", to, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            // Don't throw — email failures should not break the main flow
        }
    }
}
