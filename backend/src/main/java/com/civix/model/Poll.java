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
@Document(collection = "polls")
public class Poll {

    @Id
    private String id;

    private String title;
    private String description;

    /** Poll options with denormalised vote counts. */
    @Builder.Default
    private List<Option> options = new ArrayList<>();

    private String createdBy;
    private String creatorName;
    private String targetLocation;

    /** active | closed */
    @Builder.Default
    private String status = "active";

    @Builder.Default
    private int totalVotes = 0;

    private Instant closesAt;

    @Builder.Default
    private Instant createdAt = Instant.now();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Option {
        private String text;
        @Builder.Default
        private int votes = 0;
    }
}
