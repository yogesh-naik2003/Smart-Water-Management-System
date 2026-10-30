# 💧 AquaTrack - Smart Residential Water Management System
## 📍 Milestone 1: Backend Foundation, Authentication & Core Domain Setup (Weeks 1 & 2)

**SpringBoard Batch 4 Capstone Project**  
*Repository Branch:* `milestone-1`

---

## 🌟 Milestone 1 Overview

Milestone 1 establishes the enterprise architecture, relational schema, security foundation, and core domain modeling for the **AquaTrack Smart Residential Water Management Platform**. 

The goal of Weeks 1 & 2 was to deliver a secure, robust, and extensible backend foundation capable of managing apartment complexes, resident identities, household allocations, and smart water meter registrations.

---

## 🚀 Milestone 1 Core Deliverables

### 1. 🔐 Security & Identity Management
- **Stateless Authentication**: Integrated Spring Security 6 with JSON Web Tokens (JWT) for secure, stateless API communication.
- **Password Protection**: BCrypt cryptographic hashing for user password storage.
- **Role-Based Access Control (RBAC)**: Support for user roles including `ADMIN` and `RESIDENT`.
- **Public & Protected Endpoints**: Stateless security filter chain securing all operational endpoints while permitting `/api/auth/**`.

### 2. 🏛️ Relational Domain Model & Database Schema
- **PostgreSQL Database** configured with automated **Flyway Migrations** (`V1__create_foundation_tables.sql`).
- **Core Entities**:
  - `app_users`: Registered user accounts with credentials and roles.
  - `apartments`: Residential apartments/buildings tracked within the community.
  - `households`: Living units linked to apartments, residents, and designated water meters.
  - `residents`: Resident profile data mapped to system users.
  - `water_meters`: Meter hardware metadata, serial numbers, and provisioning state.

### 3. 🌐 RESTful Authentication APIs
- `POST /api/auth/register`: Register new resident users with role assignment and hashed password validation.
- `POST /api/auth/login`: Authenticate users, verify credentials, and issue JWT tokens for subsequent requests.

---

## 🛠️ Technology Stack (Milestone 1)

| Layer | Technology |
| :--- | :--- |
| **Language & Runtime** | Java 17 / 21 |
| **Framework** | Spring Boot 3 (Web MVC, Data JPA, Security) |
| **Security** | Spring Security 6 & JWT (JSON Web Tokens) |
| **Database** | PostgreSQL |
| **Schema Migrations** | Flyway (`V1__create_foundation_tables.sql`) |
| **Build Tool** | Apache Maven (with `mvnw` wrapper) |

---

## 📂 Project Structure (Milestone 1)

```text
SpringBoard_Batch4/
├── src/
│   ├── main/
│   │   ├── java/com/watermanagement/
│   │   │   ├── auth/                       # Authentication controllers, DTOs & responses
│   │   │   ├── config/                     # Password encoder & app configuration
│   │   │   ├── security/                   # Spring Security filter chain & JWT setup
│   │   │   ├── user/                       # User entity, repository, and service
│   │   │   └── WaterManagementApplication.java
│   │   └── resources/
│   │       ├── application.properties      # Database & app configuration
│   │       └── db/migration/
│   │           └── V1__create_foundation_tables.sql # Foundation Flyway schema
│   └── test/                               # Spring Boot application context tests
├── .mvn/
├── mvnw & mvnw.cmd
├── pom.xml
└── README.md
```

---

## ⚙️ Setup & Execution Guide

### 1. Prerequisites
- **Java 17 or 21** installed (`java -version`)
- **Maven** (or use included `./mvnw`)
- **PostgreSQL** running locally or via cloud (e.g. Neon DB)

### 2. Configure Database Credentials
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/water_management_db
spring.datasource.username=<your_db_username>
spring.datasource.password=<your_db_password>

spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration
```

### 3. Build & Run the Backend
On Linux/macOS:
```bash
./mvnw clean install
./mvnw spring-boot:run
```
On Windows:
```cmd
mvnw.cmd clean install
mvnw.cmd spring-boot:run
```
*The backend application will start on port `8081`.*

---

## 🧪 Testing the APIs

### 1. Register a User
```bash
POST http://localhost:8081/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "resident@aquatrack.com",
  "password": "Password@123",
  "role": "ROLE_RESIDENT"
}
```

### 2. Authenticate & Obtain JWT Token
```bash
POST http://localhost:8081/api/auth/login
Content-Type: application/json

{
  "email": "resident@aquatrack.com",
  "password": "Password@123"
}
```
**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Login successful"
}
```

---

## 🔮 Transition to Milestone 2 (Weeks 3 & 4)

Milestone 1 forms the stable groundwork for Milestone 2, which introduces:
- Automated Tiered Tariff Billing Engine & Invoicing
- Water Usage Logs CSV Bulk Ingestion Engine
- Scheduled Anomaly & Water Leak Detection Alert Engine
- Full Glassmorphic React 18 + Vite Frontend Dashboard & Landing Page
- Complete Dockerization (`docker-compose.yml`, Nginx, PostgreSQL)
- Stages 1–5 Integration & Unit Testing Suite

*To view the Milestone 2 codebase and documentation, switch to the `milestone-2` branch.*
