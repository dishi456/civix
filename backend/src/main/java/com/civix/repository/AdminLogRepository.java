package com.civix.repository;

import com.civix.model.AdminLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AdminLogRepository extends MongoRepository<AdminLog, String> {
    List<AdminLog> findByOrderByTimestampDesc();
}
