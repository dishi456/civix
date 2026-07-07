package com.civix.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "admin_logs")
public class AdminLog {

    @Id
    private String id;

    private String action;
    private String userId;
    private String userName;

    @Builder.Default
    private Instant timestamp = Instant.now();
}
