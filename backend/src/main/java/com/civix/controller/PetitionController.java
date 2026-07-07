package com.civix.controller;

import com.civix.dto.PetitionDtos.*;
import com.civix.exception.ApiException;
import com.civix.model.Petition;
import com.civix.model.Signature;
import com.civix.security.UserPrincipal;
import com.civix.service.PetitionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/petitions")
public class PetitionController {

    private final PetitionService petitionService;

    public PetitionController(PetitionService petitionService) {
        this.petitionService = petitionService;
    }

    @GetMapping
    public List<Petition> list(@RequestParam(required = false) String category,
                               @RequestParam(required = false) String location,
                               @RequestParam(required = false) String status) {
        return petitionService.list(category, location, status);
    }

    @GetMapping("/mine")
    public List<Petition> mine(@AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return petitionService.byCreator(principal.getId());
    }

    @GetMapping("/signed")
    public List<Petition> signed(@AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return petitionService.signedBy(principal.getId());
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable String id,
                                   @AuthenticationPrincipal UserPrincipal principal) {
        Petition petition = petitionService.get(id);
        boolean hasSigned = principal != null && petitionService.hasSigned(id, principal.getId());
        return Map.of("petition", petition, "hasSigned", hasSigned);
    }

    @GetMapping("/{id}/signatures")
    public List<Signature> signatures(@PathVariable String id) {
        return petitionService.signatures(id);
    }

    @PostMapping
    public ResponseEntity<Petition> create(@Valid @RequestBody PetitionRequest req,
                                           @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(petitionService.create(req, principal));
    }

    @PutMapping("/{id}")
    public Petition update(@PathVariable String id, @Valid @RequestBody PetitionRequest req,
                           @AuthenticationPrincipal UserPrincipal principal) {
        return petitionService.update(id, req, principal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        petitionService.delete(id, principal);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/sign")
    public Petition sign(@PathVariable String id,
                         @AuthenticationPrincipal UserPrincipal principal) {
        return petitionService.sign(id, principal);
    }

    @PostMapping("/{id}/respond")
    public Petition respond(@PathVariable String id, @Valid @RequestBody ResponseRequest req,
                            @AuthenticationPrincipal UserPrincipal principal) {
        return petitionService.respond(id, req, principal);
    }

    @PatchMapping("/{id}/status")
    public Petition changeStatus(@PathVariable String id, @Valid @RequestBody StatusRequest req,
                                 @AuthenticationPrincipal UserPrincipal principal) {
        return petitionService.changeStatus(id, req.status(), principal);
    }

    private void requireAuth(UserPrincipal principal) {
        if (principal == null) {
            throw ApiException.unauthorized("Authentication required");
        }
    }
}
