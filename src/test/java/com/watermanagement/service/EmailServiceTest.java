package com.watermanagement.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class EmailServiceTest {

    @Mock
    private JavaMailSender emailSender;

    @InjectMocks
    private EmailService emailService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testSendMonthlyBillNotification() {
        emailService.sendMonthlyBillNotification(
                "resident@example.com",
                "Alice Johnson",
                "October 2026",
                new BigDecimal("185.50"),
                new BigDecimal("22.00")
        );

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(emailSender, times(1)).send(captor.capture());

        SimpleMailMessage sentMsg = captor.getValue();
        assertNotNull(sentMsg);
        assertEquals("resident@example.com", sentMsg.getTo()[0]);
        assertTrue(sentMsg.getSubject().contains("October 2026"));
        assertTrue(sentMsg.getText().contains("Alice Johnson"));
        assertTrue(sentMsg.getText().contains("22.00 KL"));
        assertTrue(sentMsg.getText().contains("$185.50"));
        assertTrue(sentMsg.getText().contains("Water Saving Tip"));
    }

    @Test
    void testSendOveruseAlert() {
        emailService.sendOveruseAlert(
                "resident@example.com",
                "Bob Smith",
                new BigDecimal("45.00"),
                "Consumption spike of 250% over baseline"
        );

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(emailSender, times(1)).send(captor.capture());

        SimpleMailMessage sentMsg = captor.getValue();
        assertNotNull(sentMsg);
        assertEquals("resident@example.com", sentMsg.getTo()[0]);
        assertTrue(sentMsg.getSubject().contains("High Water Consumption Detected"));
        assertTrue(sentMsg.getText().contains("Bob Smith"));
        assertTrue(sentMsg.getText().contains("45.00 KL"));
        assertTrue(sentMsg.getText().contains("silent continuous leaks"));
    }

    @Test
    void testSendAnomalyReportToAdmin() {
        emailService.sendAnomalyReportToAdmin(
                "admin@aquatrack.io",
                "AquaTrack Heights",
                "Continuous leakage detected on Meter MTR-902"
        );

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(emailSender, times(1)).send(captor.capture());

        SimpleMailMessage sentMsg = captor.getValue();
        assertNotNull(sentMsg);
        assertEquals("admin@aquatrack.io", sentMsg.getTo()[0]);
        assertTrue(sentMsg.getSubject().contains("AquaTrack Heights"));
        assertTrue(sentMsg.getText().contains("Continuous leakage detected"));
    }

    @Test
    void testSendEmail_WhenMailSenderFails_DoesNotThrowException() {
        doThrow(new MailSendException("SMTP connection refused"))
                .when(emailSender).send(any(SimpleMailMessage.class));

        // Must handle gracefully without throwing exception to caller
        assertDoesNotThrow(() -> {
            emailService.sendEmail("resident@example.com", "Test Subject", "Test Body");
        });

        verify(emailSender, times(1)).send(any(SimpleMailMessage.class));
    }
}
