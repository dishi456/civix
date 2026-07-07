package com.civix.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "petitions")
public class Petition {

    @Id
    private String id;

    private String creatorId;
    private String creatorName;

    private String title;
    private String description;
    private String category;
    private String location;

    /** active | under_review | closed */
    @Builder.Default
    private String status = "active";

    @Builder.Default
    private int signatureGoal = 100;

    @Builder.Default
    private int signatureCount = 0;

    /** Official responses / status updates on this petition. */
    @Builder.Default
    private List<OfficialResponse> responses = new ArrayList<>();

    @Builder.Default
    private Instant createdAt = Instant.now();

    @Builder.Default
    private Instant updatedAt = Instant.now();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OfficialResponse {
        private String officialId;
        private String officialName;
        private String message;
        /** Optional status the official set alongside the response. */
        private String statusUpdate;
        @Builder.Default
        private Instant timestamp = Instant.now();
    }
}
