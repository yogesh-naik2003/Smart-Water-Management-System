package com.watermanagement.service;

import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.BillingCycle;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Invoice;
import com.watermanagement.repository.InvoiceRepository;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

class InvoicePdfServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;

    @InjectMocks
    private InvoicePdfService invoicePdfService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testGenerateInvoicePdf_Success() throws Exception {
        Apartment apt = new Apartment("Ocean Breeze Residency", "45 Coastal Hwy", null);
        Household hh = new Household(apt, "B-304");
        BillingCycle cycle = new BillingCycle("October 2026", LocalDate.of(2026, 10, 1), LocalDate.of(2026, 10, 31));

        Invoice invoice = new Invoice(cycle, hh);
        ReflectionTestUtils.setField(invoice, "id", 101L);
        invoice.setMeteredConsumptionKl(new BigDecimal("24.50"));
        invoice.setBaseCharge(new BigDecimal("120.00"));
        invoice.setSharedAreaCharge(new BigDecimal("35.00"));
        invoice.setAdjustments(BigDecimal.ZERO);
        invoice.setTotalAmount(new BigDecimal("155.00"));

        when(invoiceRepository.findById(101L)).thenReturn(Optional.of(invoice));

        byte[] pdfBytes = invoicePdfService.generateInvoicePdf(101L);

        assertNotNull(pdfBytes);
        assertTrue(pdfBytes.length > 500, "PDF size should be at least 500 bytes");

        // Verify valid PDF magic bytes
        assertEquals('%', (char) pdfBytes[0]);
        assertEquals('P', (char) pdfBytes[1]);
        assertEquals('D', (char) pdfBytes[2]);
        assertEquals('F', (char) pdfBytes[3]);
        assertEquals('-', (char) pdfBytes[4]);

        // Verify Apache PDFBox can parse the generated PDF document
        try (PDDocument doc = Loader.loadPDF(pdfBytes)) {
            assertEquals(1, doc.getNumberOfPages());
            assertNotNull(doc.getPage(0));
        }
    }

    @Test
    void testGenerateInvoicePdf_NotFound_ThrowsException() {
        when(invoiceRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> {
            invoicePdfService.generateInvoicePdf(999L);
        });
    }
}
