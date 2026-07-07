package com.civix.repository;

import com.civix.model.Petition;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PetitionRepository extends MongoRepository<Petition, String> {
    List<Petition> findByCreatorId(String creatorId);
    List<Petition> findByStatus(String status);
    long countByStatus(String status);
    long countByCreatorId(String creatorId);
}
