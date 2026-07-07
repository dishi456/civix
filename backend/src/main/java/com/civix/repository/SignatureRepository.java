package com.civix.repository;

import com.civix.model.Signature;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SignatureRepository extends MongoRepository<Signature, String> {
    Optional<Signature> findByPetitionIdAndUserId(String petitionId, String userId);
    boolean existsByPetitionIdAndUserId(String petitionId, String userId);
    List<Signature> findByUserId(String userId);
    List<Signature> findByPetitionId(String petitionId);
}
