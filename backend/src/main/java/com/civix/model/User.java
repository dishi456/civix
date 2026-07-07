package com.civix.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    /** citizen | official */
    private String role;

    private String location;

    /** Officials become verified once an admin confirms their ID. */
    private boolean verified;

    /** Optional government / official identifier. */
    private String officialId;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
