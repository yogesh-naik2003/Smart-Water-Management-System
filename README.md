# Smart Water Management System (SpringBoard_Batch4)

A comprehensive Spring Boot-based water utility and billing management application designed to manage apartments, households, residents, water meters, usage logs, and automated billing for residential communities.

## Overview

This project provides a robust backend foundation for a full-scale water utility management system, completing all 4 weeks of feature requirements:

- **Authentication & Security:** JWT-based user registration and login, with role-based access control (Admin & Resident).
- **Core Entities Management:** Track Apartments, Households, Residents, and configure Water Meters.
- **Water Usage Logging:** Record daily meter readings for households.
- **Tiered Tariff Billing Engine:** Dynamically calculates per-household water charges based on metered consumption volume using configurable rate tiers.
- **Bulk Water Purchase Tracking:** Apportions total apartment bulk water costs (e.g., from tankers) across households using a flat area-based distribution as a fallback.
- **Billing Cycle Management:** Open, manage, and finalize billing cycles to generate itemized household invoices.
- **Automated Alert Engine:** A background `@Scheduled` anomaly detection job that catches high-usage threshold breaches and flags statistical outliers (> 2σ above the household average) as potential leaks.
- **PostgreSQL Persistence:** Complete automated schema initialization via Flyway migrations connected to a serverless Neon PostgreSQL cloud database.

## Tech Stack

- **Java 21**
- **Spring Boot 3.2.4**
- **Spring Web MVC (REST APIs)**
- **Spring Data JPA & Hibernate**
- **Spring Security (Stateless JWT Auth)**
- **PostgreSQL (Neon Cloud DB)**
- **Flyway** (Database Migrations)
- **Maven** (Build Tool)
- **JUnit 5 & Mockito** (Unit & Integration Testing)

## Database Setup

The project uses a cloud-based **Neon PostgreSQL** database. The schema is automatically initialized and migrated using **Flyway**.

### Configuration

The application is already configured to connect to the Neon database in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://<neon-host-url>/neondb?sslmode=require&channel_binding=require
spring.datasource.username=<neon_user>
spring.datasource.password=<neon_password>

spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration
```

## Run the Project

### Prerequisites
- **Java 21** installed and configured in `JAVA_HOME`.
- Internet connection to communicate with the Neon cloud database.

### Running the Application

Using the Maven wrapper on Windows (PowerShell):

```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-21.0.10"
.\mvnw.cmd clean install
.\mvnw.cmd spring-boot:run
```

The server runs on **port 8081** by default to prevent conflicts with other services:
`http://localhost:8081/api/...`

### Running the Test Suite

All Service methods and Controllers are covered by comprehensive unit tests and H2-backed integration tests.

```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-21.0.10"
.\mvnw.cmd test
```

## Security Notes

- CSRF is disabled for API usage.
- Session management is stateless (JWT).
- Public access is permitted for `/api/auth/**` and `/error`.
- All other endpoints are strictly authenticated.

## Current Status

**Status: 100% COMPLETE.** 
All four weeks of the core development lifecycle are finished, fully tested (0 failures), and integrated into the Neon cloud environment. 
