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
@Document(collection = "signatures")
@CompoundIndex(name = "petition_user_unique", def = "{'petitionId': 1, 'userId': 1}", unique = true)
public class Signature {

    @Id
    private String id;

    private String petitionId;
    private String userId;
    private String userName;

    @Builder.Default
    private Instant timestamp = Instant.now();
}
