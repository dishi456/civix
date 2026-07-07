package com.civix.config;

import com.civix.model.Petition;
import com.civix.model.Poll;
import com.civix.model.User;
import com.civix.repository.PetitionRepository;
import com.civix.repository.PollRepository;
import com.civix.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/** Seeds demo accounts and content so the app is populated on first run. */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PetitionRepository petitionRepository;
    private final PollRepository pollRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PetitionRepository petitionRepository,
                      PollRepository pollRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.petitionRepository = petitionRepository;
        this.pollRepository = pollRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // already seeded
        }

        User citizen = userRepository.save(User.builder()
                .name("Sri Citizen")
                .email("citizen@civix.app")
                .password(passwordEncoder.encode("password123"))
                .role("citizen")
                .location("San Diego, CA")
                .verified(true)
                .build());

        User official = userRepository.save(User.builder()
                .name("Alex Official")
                .email("official@civix.app")
                .password(passwordEncoder.encode("password123"))
                .role("official")
                .location("San Diego, CA")
                .verified(true)
                .officialId("SD-2041020002")
                .build());

        petitionRepository.saveAll(List.of(
                Petition.builder()
                        .creatorId(citizen.getId()).creatorName(citizen.getName())
                        .title("Add protected bike lanes on 5th Avenue")
                        .description("5th Avenue sees heavy cyclist traffic but has no protected lanes. "
                                + "We petition the city to install physically separated bike lanes to improve safety.")
                        .category("Transportation").location("San Diego, CA")
                        .status("active").signatureGoal(500).signatureCount(3).build(),
                Petition.builder()
                        .creatorId(citizen.getId()).creatorName(citizen.getName())
                        .title("Increase tree planting in Tier-1 metro neighborhoods")
                        .description("Regarding increased planting of more trees near Tier-1 metro cities "
                                + "to decrease pollution and improve air quality for residents.")
                        .category("Environment").location("San Diego, CA")
                        .status("active").signatureGoal(300).signatureCount(1).build(),
                Petition.builder()
                        .creatorId(citizen.getId()).creatorName(citizen.getName())
                        .title("Repair streetlights in the Eastside district")
                        .description("Several streetlights have been out for months, creating unsafe "
                                + "conditions at night. Requesting urgent repair from public works.")
                        .category("Public Safety").location("San Diego, CA")
                        .status("under_review").signatureGoal(200).signatureCount(0).build()
        ));

        pollRepository.save(Poll.builder()
                .title("Should the city expand weekend public transit hours?")
                .description("Gathering community sentiment on extending bus and trolley service on weekends.")
                .options(List.of(
                        Poll.Option.builder().text("Yes, extend to midnight").votes(2).build(),
                        Poll.Option.builder().text("Yes, but only until 10pm").votes(1).build(),
                        Poll.Option.builder().text("No, current hours are fine").votes(0).build()))
                .createdBy(official.getId()).creatorName(official.getName())
                .targetLocation("San Diego, CA")
                .status("active").totalVotes(3)
                .closesAt(Instant.now().plus(20, ChronoUnit.DAYS))
                .build());
    }
}
