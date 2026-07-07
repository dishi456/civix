package com.civix.repository;

import com.civix.model.Poll;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PollRepository extends MongoRepository<Poll, String> {
    List<Poll> findByStatus(String status);
    List<Poll> findByCreatedBy(String createdBy);
    long countByStatus(String status);
}
