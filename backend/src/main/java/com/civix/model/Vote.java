package com.civix.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "votes")
@CompoundIndex(name = "poll_user_unique", def = "{'pollId': 1, 'userId': 1}", unique = true)
public class Vote {

    @Id
    private String id;

    private String pollId;
    private String userId;
    private String selectedOption;

    @Builder.Default
    private Instant timestamp = Instant.now();
}
