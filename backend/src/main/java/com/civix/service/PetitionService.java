package com.civix.service;

import com.civix.dto.PetitionDtos.*;
import com.civix.exception.ApiException;
import com.civix.model.Petition;
import com.civix.model.Signature;
import com.civix.repository.PetitionRepository;
import com.civix.repository.SignatureRepository;
import com.civix.security.UserPrincipal;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PetitionService {

    private static final Set<String> VALID_STATUS = Set.of("active", "under_review", "closed");

    private final PetitionRepository petitionRepository;
    private final SignatureRepository signatureRepository;
    private final AdminLogService adminLogService;

    public PetitionService(PetitionRepository petitionRepository,
                           SignatureRepository signatureRepository,
                           AdminLogService adminLogService) {
        this.petitionRepository = petitionRepository;
        this.signatureRepository = signatureRepository;
        this.adminLogService = adminLogService;
    }

    public List<Petition> list(String category, String location, String status) {
        return petitionRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .filter(p -> category == null || category.isBlank()
                        || category.equalsIgnoreCase(p.getCategory()))
                .filter(p -> location == null || location.isBlank()
                        || p.getLocation() != null && p.getLocation().toLowerCase().contains(location.toLowerCase()))
                .filter(p -> status == null || status.isBlank()
                        || status.equalsIgnoreCase(p.getStatus()))
                .collect(Collectors.toList());
    }

    public Petition get(String id) {
        return petitionRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Petition not found"));
    }

    public List<Petition> byCreator(String creatorId) {
        return petitionRepository.findByCreatorId(creatorId);
    }

    public Petition create(PetitionRequest req, UserPrincipal principal) {
        Petition petition = Petition.builder()
                .creatorId(principal.getId())
                .creatorName(principal.getUser().getName())
                .title(req.title())
                .description(req.description())
                .category(req.category())
                .location(req.location())
                .signatureGoal(req.signatureGoal())
                .status("active")
                .build();
        petition = petitionRepository.save(petition);
        adminLogService.log("PETITION_CREATED: " + petition.getTitle(),
                principal.getId(), principal.getUser().getName());
        return petition;
    }

    public Petition update(String id, PetitionRequest req, UserPrincipal principal) {
        Petition petition = get(id);
        if (!petition.getCreatorId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only edit your own petitions");
        }
        petition.setTitle(req.title());
        petition.setDescription(req.description());
        petition.setCategory(req.category());
        petition.setLocation(req.location());
        petition.setSignatureGoal(req.signatureGoal());
        petition.setUpdatedAt(Instant.now());
        return petitionRepository.save(petition);
    }

    public void delete(String id, UserPrincipal principal) {
        Petition petition = get(id);
        if (!petition.getCreatorId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only delete your own petitions");
        }
        signatureRepository.findByPetitionId(id).forEach(signatureRepository::delete);
        petitionRepository.delete(petition);
        adminLogService.log("PETITION_DELETED: " + petition.getTitle(),
                principal.getId(), principal.getUser().getName());
    }

    public Petition sign(String id, UserPrincipal principal) {
        Petition petition = get(id);
        if (!"active".equals(petition.getStatus())) {
            throw ApiException.badRequest("This petition is not open for signatures");
        }
        if (signatureRepository.existsByPetitionIdAndUserId(id, principal.getId())) {
            throw ApiException.conflict("You have already signed this petition");
        }
        signatureRepository.save(Signature.builder()
                .petitionId(id)
                .userId(principal.getId())
                .userName(principal.getUser().getName())
                .build());
        petition.setSignatureCount(petition.getSignatureCount() + 1);
        petition.setUpdatedAt(Instant.now());
        return petitionRepository.save(petition);
    }

    public boolean hasSigned(String petitionId, String userId) {
        return signatureRepository.existsByPetitionIdAndUserId(petitionId, userId);
    }

    public List<Signature> signatures(String petitionId) {
        return signatureRepository.findByPetitionId(petitionId);
    }

    public List<Petition> signedBy(String userId) {
        List<String> ids = signatureRepository.findByUserId(userId).stream()
                .map(Signature::getPetitionId).toList();
        return petitionRepository.findAllById(ids);
    }

    /** Officials respond to a petition, optionally updating its status. */
    public Petition respond(String id, ResponseRequest req, UserPrincipal principal) {
        requireOfficial(principal);
        Petition petition = get(id);
        String statusUpdate = req.statusUpdate();
        if (statusUpdate != null && !statusUpdate.isBlank()) {
            validateStatus(statusUpdate);
            petition.setStatus(statusUpdate);
        }
        petition.getResponses().add(Petition.OfficialResponse.builder()
                .officialId(principal.getId())
                .officialName(principal.getUser().getName())
                .message(req.message())
                .statusUpdate(statusUpdate)
                .build());
        petition.setUpdatedAt(Instant.now());
        adminLogService.log("OFFICIAL_RESPONSE on " + petition.getTitle(),
                principal.getId(), principal.getUser().getName());
        return petitionRepository.save(petition);
    }

    public Petition changeStatus(String id, String status, UserPrincipal principal) {
        requireOfficial(principal);
        validateStatus(status);
        Petition petition = get(id);
        petition.setStatus(status);
        petition.setUpdatedAt(Instant.now());
        adminLogService.log("PETITION_STATUS -> " + status + " on " + petition.getTitle(),
                principal.getId(), principal.getUser().getName());
        return petitionRepository.save(petition);
    }

    private void validateStatus(String status) {
        if (!VALID_STATUS.contains(status)) {
            throw ApiException.badRequest("Invalid status. Use active, under_review or closed");
        }
    }

    private void requireOfficial(UserPrincipal principal) {
        if (!"official".equals(principal.getUser().getRole())) {
            throw ApiException.forbidden("Only officials can perform this action");
        }
    }
}
