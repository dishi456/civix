package com.civix.service;

import com.civix.model.AdminLog;
import com.civix.repository.AdminLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminLogService {

    private final AdminLogRepository repository;

    public AdminLogService(AdminLogRepository repository) {
        this.repository = repository;
    }

    public void log(String action, String userId, String userName) {
        repository.save(AdminLog.builder()
                .action(action)
                .userId(userId)
                .userName(userName)
                .build());
    }

    public List<AdminLog> recent() {
        return repository.findByOrderByTimestampDesc();
    }
}
