package com.civix.repository;

import com.civix.model.Vote;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface VoteRepository extends MongoRepository<Vote, String> {
    Optional<Vote> findByPollIdAndUserId(String pollId, String userId);
    boolean existsByPollIdAndUserId(String pollId, String userId);
    List<Vote> findByUserId(String userId);
}
