# Runs the Civix Spring Boot backend on JDK 21 (Linux/epoll) to avoid the
# host JDK 24 + Windows AF_UNIX NIO-selector issue.
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/civix-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
