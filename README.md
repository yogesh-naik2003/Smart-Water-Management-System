# SpringBoard_Batch4

A Spring Boot-based water management application designed to manage apartment, household, resident, and water meter data for a residential community.

## Overview

This project provides the backend foundation for a water utility management system with:

- User registration and login
- Role-based access control
- Apartment and household tracking
- Resident management
- Water meter registration and monitoring
- PostgreSQL persistence with Flyway migrations

## Tech Stack

- Java 17
- Spring Boot 4.1.1
- Spring Web MVC
- Spring Data JPA
- Spring Security
- PostgreSQL
- Flyway
- Maven

## Project Structure

```text
SpringBoard_Batch4/
├── src/
│   ├── main/
│   │   ├── java/com/watermanagement/
│   │   │   ├── auth/
│   │   │   ├── config/
│   │   │   ├── security/
│   │   │   └── user/
│   │   └── resources/
│   │       ├── application.properties
│   │       └── db/migration/
│   ��── test/
├── .mvn/
├── .gitignore
├── .gitattributes
├── mvnw
├── mvnw.cmd
├── pom.xml
├── README.md
└──
```

## Core Features

### Authentication

The application exposes authentication endpoints under `/api/auth`:

- `POST /api/auth/register` - Register a new resident user
- `POST /api/auth/login` - Login with email and password

### Data Model

The database schema includes core entities:

- `app_users`
- `apartments`
- `households`
- `residents`
- `water_meters`

These tables support resident-based water consumption management for apartment communities.

## Database Setup

The project uses PostgreSQL and Flyway to initialize the schema.

### Configuration

The application connects to PostgreSQL using settings in `src/main/resources/application.properties`.

Example:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/water_management_db
spring.datasource.username=<your_db_user>
spring.datasource.password=<your_db_password>

spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration
```

## Prerequisites

Before running the application, ensure you have:

- Java 17+
- Maven
- PostgreSQL installed and running
- Database named `water_management_db` created

## Run the Project

### Using Maven

```bash
./mvnw clean install
./mvnw spring-boot:run
```

### Using the wrapper on Windows

```bash
mvnw.cmd clean install
mvnw.cmd spring-boot:run
```

## Security Notes

- CSRF is disabled for API usage
- Session management is stateless
- Public access is allowed only for `/api/auth/**`
- All other endpoints require authentication

## Current Status

This repository currently includes the backend foundation for a water management platform, including authentication and database schema setup for apartment-based user and meter management.

## Future Enhancements

Potential upcoming work could include:

- Water consumption tracking and billing
- Apartment/admin dashboards
- Meter readings and usage reports
- Notification and alert systems
- Role-based admin vs resident flows

## License

This project does not currently declare a license in the repository metadata.

## Contributing

This is a training / batch project. Contributions are welcome if you are working within the project scope and maintain coding standards established by the repository owner.
