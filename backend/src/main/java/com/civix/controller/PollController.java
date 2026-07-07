package com.civix.controller;

import com.civix.dto.PollDtos.*;
import com.civix.exception.ApiException;
import com.civix.model.Poll;
import com.civix.security.UserPrincipal;
import com.civix.service.PollService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/polls")
public class PollController {

    private final PollService pollService;

    public PollController(PollService pollService) {
        this.pollService = pollService;
    }

    @GetMapping
    public List<Poll> list(@RequestParam(required = false) String location) {
        return pollService.list(location);
    }

    @GetMapping("/mine")
    public List<Poll> mine(@AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return pollService.byCreator(principal.getId());
    }

    @GetMapping("/voted")
    public List<Poll> voted(@AuthenticationPrincipal UserPrincipal principal) {
        requireAuth(principal);
        return pollService.votedBy(principal.getId());
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable String id,
                                   @AuthenticationPrincipal UserPrincipal principal) {
        Poll poll = pollService.get(id);
        boolean hasVoted = principal != null && pollService.hasVoted(id, principal.getId());
        String selected = principal == null ? null : pollService.selectedOption(id, principal.getId());
        return Map.of("poll", poll, "hasVoted", hasVoted,
                "selectedOption", selected == null ? "" : selected);
    }

    @PostMapping
    public ResponseEntity<Poll> create(@Valid @RequestBody PollRequest req,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(pollService.create(req, principal));
    }

    @PostMapping("/{id}/vote")
    public Poll vote(@PathVariable String id, @Valid @RequestBody VoteRequest req,
                     @AuthenticationPrincipal UserPrincipal principal) {
        return pollService.vote(id, req, principal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        pollService.delete(id, principal);
        return ResponseEntity.noContent().build();
    }

    private void requireAuth(UserPrincipal principal) {
        if (principal == null) {
            throw ApiException.unauthorized("Authentication required");
        }
    }
}
