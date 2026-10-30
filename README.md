# 💧 AquaTrack - Smart Residential Water Management System
## 📍 Milestone 2: Automated Billing, Anomaly Detection, Modern UI & Dockerization (Weeks 3 & 4)

**SpringBoard Batch 4 Capstone Project**  
*Repository Branches:* `milestone-2` / `main`

---

## 🌟 Executive Overview

**AquaTrack** is a full-stack, enterprise-grade residential water management platform engineered to resolve water wastage, unmetered over-consumption, and inequitable utility cost distribution across modern apartment complexes. 

Building directly upon the foundational architecture established in **Milestone 1 (Weeks 1 & 2)**, **Milestone 2 (Weeks 3 & 4)** delivers the complete, production-ready system featuring:
- Automated Tiered Tariff Billing Engine & Invoicing
- Background Anomaly & Leak Detection Alert Engine
- High-Throughput Meter Usage CSV Ingestion Engine
- Dynamic System Settings & Comprehensive Monthly Analytics Reporting
- A glassmorphism-styled React 18 (TypeScript) Frontend with dedicated public landing page
- Multi-Stage Integration & Unit Testing Suite (Stages 1–5)
- Full Dockerization with Nginx reverse proxy

---

## 📊 Milestone Progression Matrix

| Feature / Capability | Milestone 1 (Weeks 1 & 2) | Milestone 2 (Weeks 3 & 4 - Current) |
| :--- | :---: | :---: |
| **Authentication & RBAC** | ✅ JWT, BCrypt, Roles | ✅ Integrated with Frontend & Interceptors |
| **Domain Entities & Schema** | ✅ V1 Foundation Tables | ✅ V1 through V5 Flyway Migrations |
| **Water Usage Logs Engine** | ❌ | ✅ CSV Bulk Ingestion & Daily Tracking |
| **Tiered Tariff & Billing** | ❌ | ✅ Automated Calculations & Invoice Generation |
| **Billing Cycles & Invoicing** | ❌ | ✅ Cycle Lifecycle, Status & Itemized Invoices |
| **Anomaly Detection (Alerts)** | ❌ | ✅ Scheduled Spike & Leak Detection Engine |
| **System Settings & Controls**| ❌ | ✅ Configurable Thresholds & Platform Settings |
| **Monthly Reporting** | ❌ | ✅ Comprehensive Aggregation & PDF Exports |
| **Frontend User Interface** | ❌ (Backend only) | ✅ React 18 + Vite + Glassmorphic UI + Landing Page |
| **Integration Test Suite** | ❌ Context only | ✅ Stages 1–5 End-to-End Integration Tests |
| **Containerization (DevOps)** | ❌ | ✅ Dockerfiles, Docker Compose & Nginx |

---

## ✨ Key Features (Milestone 2)

### 1. 💰 Tiered Billing & Invoice Engine
- **Configurable Tariff Tiers**: Base tier, standard tier, and premium penalty tier based on cubic meter usage.
- **Automated Billing Cycles**: Triggers monthly billing runs, calculates consumption per household, applies tariffs, and produces itemized invoices.
- **Transparent Resident View**: Residents inspect their consumption breakdowns, active invoices, payment statuses, and downloadable records.

### 2. 🚨 Real-time Anomaly & Leak Detection
- **Automated Scanner**: Background task continuously inspects metered consumption patterns against historical baselines and configurable thresholds.
- **Severity Flagging**: Identifies abnormal spikes, continuous high-flow leaks, and flags alerts as `WARNING`, `CRITICAL`, or `RESOLVED`.
- **Admin Alert Center**: Real-time management console for facility admins to review, acknowledge, and resolve detected anomalies.

### 3. 📁 CSV Bulk Meter Log Ingestion
- Ingests water meter records in bulk via CSV uploads.
- Validates meter serial numbers, timestamp sequences, and cumulative readings.
- Eliminates manual data entry errors for community managers.

### 4. 📈 Analytics, Reporting & System Settings
- **Monthly Usage Reports**: Aggregates community-wide water inflow, household consumption, shared overhead, and revenue collection.
- **System Settings Console**: Dynamic control over anomaly thresholds, billing grace periods, and community parameters.

### 5. 🎨 Modern Glassmorphic Frontend & Landing Page
- **Public Showcase Landing Page (`HomePage.tsx`)**: Highlighting platform capabilities, smart digital twin metrics, and resident advantages.
- **Interactive Portal (`App.tsx`)**: Glassmorphism cards, animated tab navigation, Recharts data visualization, and role-adaptive views (Admin vs Resident).

### 6. 🐳 Containerized Deployment
- Instant multi-container stack deployment using Docker Compose:
  - **`frontend`**: Production Vite bundle served via high-performance Nginx reverse proxy.
  - **`backend`**: Multi-stage Spring Boot 3 Java 21 container.
  - **`database`**: PostgreSQL instance configured with automated Flyway migrations.

---

## 🛠️ Technology Stack

```text
Frontend:
├── React 18 (TypeScript)
├── Vite Build Tool
├── Lucide React (Icons)
├── Recharts (Interactive Visualizations)
├── Vanilla CSS (Modern Glassmorphism & Responsiveness)
└── Axios (HTTP & JWT Interception)

Backend:
├── Java 21 & Spring Boot 3
├── Spring Security 6 (Stateless JWT Authentication)
├── Spring Data JPA & Hibernate
├── Flyway (Migrations V1 through V5)
└── PostgreSQL (Neon Serverless & Local Support)

DevOps & Quality:
├── Docker & Docker Compose
├── Nginx Reverse Proxy
├── JUnit 5 & Mockito (Unit Testing)
└── Spring MockMvc (Integration Testing Stages 1–5)
```

---

## 🏗️ Architecture & Module Structure

```text
SpringBoard_Batch4/
├── frontend/                               # React 18 + Vite Frontend Application
│   ├── public/                             # Static assets, hero images, and icons
│   ├── src/
│   │   ├── HomePage.tsx                    # Public feature showcase & landing page
│   │   ├── App.tsx                         # Core portal, dashboard, billing & alerts
│   │   ├── index.css                       # Glassmorphic UI design system
│   │   └── main.tsx                        # Entry point
│   ├── Dockerfile                          # Frontend production container
│   ├── nginx.conf                          # Nginx reverse proxy configuration
│   └── package.json
├── src/
│   ├── main/
│   │   ├── java/com/watermanagement/
│   │   │   ├── auth/                       # JWT Authentication controllers & DTOs
│   │   │   ├── config/                     # Global exception handling & security beans
│   │   │   ├── controller/                 # REST Controllers (Billing, Alert, Report, Setting, etc.)
│   │   │   ├── dto/                        # Request/Response Data Transfer Objects
│   │   │   ├── entity/                     # JPA Entities (Invoice, WaterUsageLog, SystemSetting, etc.)
│   │   │   ├── repository/                 # Spring Data Repositories
│   │   │   ├── security/                   # JwtFilter & SecurityFilterChain
│   │   │   ├── service/                    # Business Services (BillingService, AlertEngine, UsageLog)
│   │   │   └── user/                       # User management
│   │   └── resources/
│   │       ├── application.properties      # Backend configuration
│   │       └── db/migration/               # Flyway V1 to V5 database migrations
│   └── test/                               # Integration tests (Stages 1 to 5) & Unit tests
├── Dockerfile                              # Backend Spring Boot container
├── docker-compose.yml                      # Multi-service composition
├── pom.xml                                 # Maven dependencies & build configuration
└── README.md
```

---

## 🚀 Getting Started

### Option 1: Run with Docker (Recommended)

1. Ensure **Docker Desktop** is running.
2. Clone the repository and navigate to the project directory:
   ```bash
   git clone https://github.com/yogesh-naik2003/SpringBoard_Batch4.git
   cd SpringBoard_Batch4
   ```
3. Launch the complete platform:
   ```bash
   docker compose up -d --build
   ```
4. Access the web interface at `http://localhost`.

---

### Option 2: Run Locally (Without Docker)

#### Prerequisites
- **Java 21** installed
- **Node.js 20+** and npm installed
- **PostgreSQL** running locally or a cloud database (e.g. Neon DB)

#### 1. Backend Setup
1. Verify database credentials in `src/main/resources/application.properties`.
2. Start the Spring Boot backend:
   ```cmd
   mvnw.cmd clean install
   mvnw.cmd spring-boot:run
   ```
   *(On Linux/macOS: `./mvnw spring-boot:run`)*  
   *Backend runs on `http://localhost:8081`.*

#### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Frontend development server runs on `http://localhost:5173`.*

---

## 🧪 Testing & Verification

Run the comprehensive unit and multi-stage integration tests:

```cmd
mvnw.cmd test
```

### Integration Test Stages Covered:
- **Stage 1**: Authentication & User Role Provisioning (`AuthIntegrationTest`)
- **Stage 2**: Property, Apartment & Meter Provisioning (`PropertyProvisioningIntegrationTest`)
- **Stage 3**: Meter Readings & Anomaly Spike Detection (`UsageAndAlertIntegrationTest`)
- **Stage 4**: Billing Cycles, Tariffs & Invoice Generation (`BillingLifecycleIntegrationTest`)
- **Stage 5**: Resilient Error Handling (`GlobalExceptionHandlerTest`)

---

## 🌐 API Reference Overview

| Endpoint | Method | Role | Description |
| :--- | :---: | :---: | :--- |
| `/api/auth/register` | `POST` | Public | Register a new user |
| `/api/auth/login` | `POST` | Public | Authenticate and obtain JWT token |
| `/api/dashboard` | `GET` | Authenticated | Fetch aggregated consumption & quick stats |
| `/api/usage-logs/upload` | `POST` | Admin | Bulk CSV meter reading upload |
| `/api/billing/calculate` | `POST` | Admin | Compute billing for a target cycle |
| `/api/billing/cycles` | `GET` | Authenticated | List all community billing cycles |
| `/api/invoices` | `GET` | Authenticated | Retrieve household invoices |
| `/api/alerts` | `GET` | Admin | View real-time leak and overuse alerts |
| `/api/reports/monthly` | `GET` | Admin | Community water usage & revenue analytics |
| `/api/settings` | `GET/POST` | Admin | View and update system thresholds |

---

*Built with ❤️ as the Capstone Project for SpringBoard Batch 4.*
