package com.storyai.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class FileService {

    public String extractText(MultipartFile file) throws Exception {

        String filename = file.getOriginalFilename();

        if (filename == null) {
            throw new Exception("Invalid file");
        }

        // PDF
        if (filename.endsWith(".pdf")) {
            return extractFromPDF(file);
        }

        // DOCX
        else if (filename.endsWith(".docx")) {
            return extractFromDOCX(file);
        }

        else {
            throw new Exception("Only PDF and DOCX supported");
        }
    }

    private String extractFromPDF(MultipartFile file) throws Exception {
        try (InputStream is = file.getInputStream();
                PDDocument document = PDDocument.load(is)) {

            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private String extractFromDOCX(MultipartFile file) throws Exception {
        try (InputStream is = file.getInputStream();
                XWPFDocument doc = new XWPFDocument(is)) {

            return doc.getParagraphs()
                    .stream()
                    .map(p -> p.getText())
                    .reduce("", (a, b) -> a + "\n" + b);
        }
    }
}