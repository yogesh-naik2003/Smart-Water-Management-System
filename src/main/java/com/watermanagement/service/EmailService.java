package com.watermanagement.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender emailSender;

    public EmailService(JavaMailSender emailSender) {
        this.emailSender = emailSender;
    }

    public void sendEmail(String to, String subject, String text) {
        logger.info("Dispatching email notification to [{}], Subject: [{}]", to, subject);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("noreply@waterapp.com");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            emailSender.send(message);
            logger.info("Email successfully sent to [{}]", to);
        } catch (Exception e) {
            logger.warn("SMTP email notification to [{}] failed: {}. (Expected if SMTP server is unconfigured or in offline environment)", to, e.getMessage());
        }
    }

    public void sendMonthlyBillNotification(String to, String residentName, String cycleName, BigDecimal totalAmount, BigDecimal consumptionKl) {
        String subject = "💧 AquaTrack: Your Water Bill for " + cycleName + " is Ready";
        String body = String.format(
                "Dear %s,\n\n" +
                "Your monthly water utility bill for %s has been generated.\n\n" +
                "Summary:\n" +
                "  • Metered Consumption: %s KL\n" +
                "  • Total Amount Due: $%s\n\n" +
                "You can download your itemized invoice PDF and review your peer benchmarking report by logging into your Resident Dashboard.\n\n" +
                "🌱 Water Saving Tip of the Month:\n" +
                "Installing low-flow aerators on kitchen and bathroom taps can reduce overall household water consumption by up to 30%%!\n\n" +
                "Thank you for being part of our smart, sustainable community.\n\n" +
                "Warm regards,\nAquaTrack Utility Management",
                residentName, cycleName, consumptionKl, totalAmount
        );
        sendEmail(to, subject, body);
    }

    public void sendOveruseAlert(String to, String residentName, BigDecimal consumptionKl, String alertMessage) {
        String subject = "🚨 AquaTrack Alert: High Water Consumption Detected";
        String body = String.format(
                "Dear %s,\n\n" +
                "Our automated anomaly detection engine has detected unusually high water consumption for your household.\n\n" +
                "Details:\n" +
                "  • Recorded Usage: %s KL\n" +
                "  • Message: %s\n\n" +
                "Recommended Action & Reduction Tips:\n" +
                "  1. Inspect toilet flappers and fixtures for silent continuous leaks.\n" +
                "  2. Check washing machine and dishwasher hoses for moisture.\n" +
                "  3. Monitor your live meter reading on your dashboard to see if numbers increase when all taps are closed.\n\n" +
                "If you require assistance from maintenance, please contact the facility management office.\n\n" +
                "Sincerely,\nAquaTrack Alert Engine",
                residentName, consumptionKl, alertMessage
        );
        sendEmail(to, subject, body);
    }

    public void sendAnomalyReportToAdmin(String adminEmail, String apartmentName, String anomalySummary) {
        String subject = "⚠️ AquaTrack Admin Report: Anomaly Detected in " + apartmentName;
        String body = String.format(
                "Hello Facility Administrator,\n\n" +
                "An automated alert has been triggered in %s.\n\n" +
                "Anomaly Summary:\n%s\n\n" +
                "Please review the Alert Centre in your AquaTrack Admin Panel to acknowledge or resolve this incident.\n\n" +
                "AquaTrack Automated Monitoring System",
                apartmentName, anomalySummary
        );
        sendEmail(adminEmail, subject, body);
    }
}
