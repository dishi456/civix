package com.civix.controller;

import com.civix.security.UserPrincipal;
import com.civix.service.ReportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        return reportService.overview();
    }

    @GetMapping("/my-activity")
    public Map<String, Object> myActivity(@AuthenticationPrincipal UserPrincipal principal) {
        return reportService.myActivity(principal);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export() {
        String csv = reportService.exportPetitionsCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"civix-petitions-report.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv.getBytes());
    }
}
