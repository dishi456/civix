package com.civix.service;

import com.civix.model.Petition;
import com.civix.model.Poll;
import com.civix.repository.*;
import com.civix.security.UserPrincipal;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final PetitionRepository petitionRepository;
    private final PollRepository pollRepository;
    private final UserRepository userRepository;
    private final SignatureRepository signatureRepository;
    private final VoteRepository voteRepository;

    public ReportService(PetitionRepository petitionRepository, PollRepository pollRepository,
                         UserRepository userRepository, SignatureRepository signatureRepository,
                         VoteRepository voteRepository) {
        this.petitionRepository = petitionRepository;
        this.pollRepository = pollRepository;
        this.userRepository = userRepository;
        this.signatureRepository = signatureRepository;
        this.voteRepository = voteRepository;
    }

    /** Community-wide analytics snapshot. */
    public Map<String, Object> overview() {
        List<Petition> petitions = petitionRepository.findAll();
        List<Poll> polls = pollRepository.findAll();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalPetitions", petitions.size());
        result.put("totalPolls", polls.size());
        result.put("totalUsers", userRepository.count());
        result.put("totalSignatures", signatureRepository.count());
        result.put("totalVotes", voteRepository.count());

        long activePetitions = petitions.stream().filter(p -> "active".equals(p.getStatus())).count();
        long activePolls = polls.stream().filter(p -> "active".equals(p.getStatus())).count();
        result.put("activeEngagement", activePetitions + activePolls);

        // Petition status breakdown
        Map<String, Long> petitionStatus = new LinkedHashMap<>();
        petitionStatus.put("active", petitions.stream().filter(p -> "active".equals(p.getStatus())).count());
        petitionStatus.put("under_review", petitions.stream().filter(p -> "under_review".equals(p.getStatus())).count());
        petitionStatus.put("closed", petitions.stream().filter(p -> "closed".equals(p.getStatus())).count());
        result.put("petitionStatusBreakdown", petitionStatus);

        // Poll status breakdown
        Map<String, Long> pollStatus = new LinkedHashMap<>();
        pollStatus.put("active", polls.stream().filter(p -> "active".equals(p.getStatus())).count());
        pollStatus.put("closed", polls.stream().filter(p -> "closed".equals(p.getStatus())).count());
        result.put("pollStatusBreakdown", pollStatus);

        // Category breakdown
        Map<String, Long> categories = new LinkedHashMap<>();
        for (Petition p : petitions) {
            String c = p.getCategory() == null ? "Other" : p.getCategory();
            categories.merge(c, 1L, Long::sum);
        }
        result.put("categoryBreakdown", categories);

        return result;
    }

    /** Per-user activity summary. */
    public Map<String, Object> myActivity(UserPrincipal principal) {
        String uid = principal.getId();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("petitionsCreated", petitionRepository.countByCreatorId(uid));
        result.put("petitionsSigned", signatureRepository.findByUserId(uid).size());
        result.put("pollsCreated", pollRepository.findByCreatedBy(uid).size());
        result.put("pollsVoted", voteRepository.findByUserId(uid).size());
        return result;
    }

    /** CSV export of all petitions for the reports dashboard. */
    public String exportPetitionsCsv() {
        StringBuilder sb = new StringBuilder();
        sb.append("Title,Category,Location,Status,Signatures,Goal,Creator,CreatedAt\n");
        for (Petition p : petitionRepository.findAll()) {
            sb.append(csv(p.getTitle())).append(',')
              .append(csv(p.getCategory())).append(',')
              .append(csv(p.getLocation())).append(',')
              .append(csv(p.getStatus())).append(',')
              .append(p.getSignatureCount()).append(',')
              .append(p.getSignatureGoal()).append(',')
              .append(csv(p.getCreatorName())).append(',')
              .append(p.getCreatedAt()).append('\n');
        }
        return sb.toString();
    }

    private String csv(String value) {
        if (value == null) return "";
        String escaped = value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
