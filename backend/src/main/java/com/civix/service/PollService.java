package com.civix.service;

import com.civix.dto.PollDtos.*;
import com.civix.exception.ApiException;
import com.civix.model.Poll;
import com.civix.model.Vote;
import com.civix.repository.PollRepository;
import com.civix.repository.VoteRepository;
import com.civix.security.UserPrincipal;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class PollService {

    private final PollRepository pollRepository;
    private final VoteRepository voteRepository;
    private final AdminLogService adminLogService;

    public PollService(PollRepository pollRepository, VoteRepository voteRepository,
                       AdminLogService adminLogService) {
        this.pollRepository = pollRepository;
        this.voteRepository = voteRepository;
        this.adminLogService = adminLogService;
    }

    public List<Poll> list(String location) {
        List<Poll> polls = pollRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        // Close polls whose deadline passed.
        polls.forEach(this::refreshStatus);
        if (location != null && !location.isBlank()) {
            return polls.stream()
                    .filter(p -> p.getTargetLocation() != null
                            && p.getTargetLocation().toLowerCase().contains(location.toLowerCase()))
                    .toList();
        }
        return polls;
    }

    public Poll get(String id) {
        Poll poll = pollRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Poll not found"));
        refreshStatus(poll);
        return poll;
    }

    public List<Poll> byCreator(String userId) {
        return pollRepository.findByCreatedBy(userId);
    }

    public List<Poll> votedBy(String userId) {
        List<String> pollIds = voteRepository.findByUserId(userId).stream()
                .map(Vote::getPollId).toList();
        return pollRepository.findAllById(pollIds);
    }

    public Poll create(PollRequest req, UserPrincipal principal) {
        Instant closesAt = req.closesAt();
        Poll poll = Poll.builder()
                .title(req.title())
                .description(req.description())
                .options(req.options().stream()
                        .map(o -> Poll.Option.builder().text(o).votes(0).build())
                        .toList())
                .createdBy(principal.getId())
                .creatorName(principal.getUser().getName())
                .targetLocation(req.targetLocation())
                .closesAt(closesAt)
                .status("active")
                .build();
        poll = pollRepository.save(poll);
        adminLogService.log("POLL_CREATED: " + poll.getTitle(),
                principal.getId(), principal.getUser().getName());
        return poll;
    }

    public Poll vote(String id, VoteRequest req, UserPrincipal principal) {
        Poll poll = get(id);
        if (!"active".equals(poll.getStatus())) {
            throw ApiException.badRequest("This poll is closed");
        }
        boolean valid = poll.getOptions().stream()
                .anyMatch(o -> o.getText().equals(req.selectedOption()));
        if (!valid) {
            throw ApiException.badRequest("Invalid option selected");
        }
        if (voteRepository.existsByPollIdAndUserId(id, principal.getId())) {
            throw ApiException.conflict("You have already voted in this poll");
        }
        voteRepository.save(Vote.builder()
                .pollId(id)
                .userId(principal.getId())
                .selectedOption(req.selectedOption())
                .build());
        poll.getOptions().stream()
                .filter(o -> o.getText().equals(req.selectedOption()))
                .forEach(o -> o.setVotes(o.getVotes() + 1));
        poll.setTotalVotes(poll.getTotalVotes() + 1);
        return pollRepository.save(poll);
    }

    public boolean hasVoted(String pollId, String userId) {
        return voteRepository.existsByPollIdAndUserId(pollId, userId);
    }

    public String selectedOption(String pollId, String userId) {
        return voteRepository.findByPollIdAndUserId(pollId, userId)
                .map(Vote::getSelectedOption).orElse(null);
    }

    public void delete(String id, UserPrincipal principal) {
        Poll poll = get(id);
        if (!poll.getCreatedBy().equals(principal.getId())) {
            throw ApiException.forbidden("You can only delete your own polls");
        }
        pollRepository.delete(poll);
        adminLogService.log("POLL_DELETED: " + poll.getTitle(),
                principal.getId(), principal.getUser().getName());
    }

    private void refreshStatus(Poll poll) {
        if (poll.getClosesAt() != null
                && poll.getClosesAt().isBefore(Instant.now())
                && "active".equals(poll.getStatus())) {
            poll.setStatus("closed");
            pollRepository.save(poll);
        }
    }
}
