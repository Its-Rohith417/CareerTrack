
package com.careertrack.backend.controller;

import com.careertrack.backend.entity.JobApplication;
import com.careertrack.backend.repository.JobApplicationRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://career-track-wheat.vercel.app"
})
public class ApplicationController {

    private final JobApplicationRepository repository;

    public ApplicationController(JobApplicationRepository repository) {
        this.repository = repository;
    }

    // Get all applications
    @GetMapping
    public List<JobApplication> getAllApplications() {
        return repository.findAll();
    }

    // Add a new application
    @PostMapping
    public JobApplication addApplication(
            @RequestBody JobApplication application) {
        return repository.save(application);
    }

    // Update an application
    @PutMapping("/{id}")
    public ResponseEntity<JobApplication> updateApplication(
            @PathVariable Long id,
            @RequestBody JobApplication updatedApplication) {

        return repository.findById(id).map(application -> {
            application.setCompany(updatedApplication.getCompany());
            application.setRole(updatedApplication.getRole());
            application.setLocation(updatedApplication.getLocation());
            application.setApplicationDate(
                    updatedApplication.getApplicationDate());
            application.setStatus(updatedApplication.getStatus());
            application.setJobUrl(updatedApplication.getJobUrl());
            application.setNotes(updatedApplication.getNotes());

            return ResponseEntity.ok(repository.save(application));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Delete an application
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(
            @PathVariable Long id) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
