package com.watermanagement.service;

import com.watermanagement.entity.Invoice;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

import com.watermanagement.repository.InvoiceRepository;

@Service
public class InvoicePdfService {

    private final InvoiceRepository invoiceRepository;

    public InvoicePdfService(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    @Transactional(readOnly = true)
    public byte[] generateInvoicePdf(Long invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));

        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                
                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 20);
                contentStream.newLineAtOffset(50, 750);
                contentStream.showText("Smart Water Management - Invoice");
                contentStream.endText();

                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                contentStream.newLineAtOffset(50, 700);
                contentStream.showText("Invoice ID: " + invoice.getId());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Billing Cycle: " + (invoice.getBillingCycle() != null ? invoice.getBillingCycle().getName() : "N/A"));
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Apartment: " + (invoice.getHousehold() != null && invoice.getHousehold().getApartment() != null ? invoice.getHousehold().getApartment().getName() : "N/A"));
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Household: " + (invoice.getHousehold() != null ? invoice.getHousehold().getHouseNumber() : "N/A"));
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Date Issued: " + (invoice.getCreatedAt() != null ? invoice.getCreatedAt().toLocalDate().toString() : java.time.LocalDate.now().toString()));
                contentStream.endText();

                // Break down
                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 14);
                contentStream.newLineAtOffset(50, 580);
                contentStream.showText("Consumption & Cost Breakdown");
                contentStream.endText();

                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                contentStream.newLineAtOffset(50, 550);
                contentStream.showText("Metered Consumption: " + invoice.getMeteredConsumptionKl() + " KL");
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Base Charge: $" + invoice.getBaseCharge());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Shared Area Charge: $" + invoice.getSharedAreaCharge());
                contentStream.newLineAtOffset(0, -20);
                contentStream.showText("Adjustments: $" + invoice.getAdjustments());
                contentStream.endText();

                // Total
                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 16);
                contentStream.newLineAtOffset(50, 450);
                contentStream.showText("Total Amount Due: $" + invoice.getTotalAmount());
                contentStream.endText();

                // Payment Instructions
                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 10);
                contentStream.newLineAtOffset(50, 400);
                contentStream.showText("Payment Instructions: Please pay the total amount due within 15 days.");
                contentStream.newLineAtOffset(0, -15);
                contentStream.showText("Online payment can be made via the resident dashboard.");
                contentStream.endText();
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();

        } catch (IOException e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
    }
}
