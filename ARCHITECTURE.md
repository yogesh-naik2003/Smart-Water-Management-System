# ðŸ—ï¸  AquaTrack: System Architecture & Technical Specification

This document details the architectural blueprint, data model, billing engine algorithms, deployment configurations, and API interfaces for the **Smart Water Usage Monitoring and Automated Billing Management Platform**.

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    subgraph Client Layer
        RUI[React.js Resident Portal]
        AUI[React.js Admin Operations Panel]
    end

    subgraph API & Gateway Layer
        CORS[CORS & Security Filter]
        JWT[JwtAuthenticationFilter]
        SEC[Spring Security 6 RBAC Engine]
    end

    subgraph Service & Engine Layer
        AUTH[Auth & User Service]
        LOGS[Water Usage Ingestion & CSV Engine]
        BILL[Tiered Tariff & Allocation Billing Engine]
        ALERT[2-Sigma Anomaly & Leak Detection Service]
        PDF[Apache PDFBox Invoice Generator]
        MAIL[JavaMail Transactional Mailer]
    end

    subgraph Data & Storage Layer
        JPA[Spring Data JPA / Hibernate ORM]
        FLYWAY[Flyway Migration Engine V1-V5]
        HIKARI[HikariCP Connection Pool]
        NEON[(Neon Serverless PostgreSQL 18.7)]
    end

    RUI -->|Axios HTTP REST + JWT| CORS
    AUI -->|Axios HTTP REST + JWT| CORS
    CORS --> JWT --> SEC
    SEC --> AUTH & LOGS & BILL & ALERT
    BILL --> PDF
    BILL & ALERT --> MAIL
    AUTH & LOGS & BILL & ALERT --> JPA
    JPA --> HIKARI --> NEON
    FLYWAY --> NEON
```

---

## 2. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    APP_USERS ||--o{ APARTMENTS : creates
    APP_USERS ||--o{ RESIDENTS : profile
    APARTMENTS ||--o{ HOUSEHOLDS : contains
    APARTMENTS ||--o{ TARIFF_PLANS : configures
    APARTMENTS ||--o{ BILLING_CYCLES : manages
    APARTMENTS ||--o{ BULK_WATER_PURCHASES : procures
    APARTMENTS ||--o{ ALERTS : triggers
    HOUSEHOLDS ||--o{ RESIDENTS : houses
    HOUSEHOLDS ||--o{ WATER_METERS : has
    HOUSEHOLDS ||--o{ INVOICES : billed
    HOUSEHOLDS ||--o{ ALERTS : flags
    BILLING_CYCLES ||--o{ INVOICES : generates
    WATER_METERS ||--o{ WATER_USAGE_LOGS : records

    APP_USERS {
        bigint id PK
        varchar email UK
        varchar full_name
        varchar password_hash
        varchar role
        timestamp created_at
    }

    APARTMENTS {
        bigint id PK
        varchar name
        varchar address
        bigint created_by FK
        timestamp created_at
    }

    HOUSEHOLDS {
        bigint id PK
        bigint apartment_id FK
        varchar house_number
        int floor_number
        int number_of_residents
        numeric area_sqft
        timestamp created_at
    }

    WATER_METERS {
        bigint id PK
        bigint household_id FK
        varchar meter_number UK
        varchar meter_type
        varchar unit_of_measure
        boolean active
        date installation_date
    }

    WATER_USAGE_LOGS {
        bigint id PK
        bigint meter_id FK
        date reading_date
        numeric meter_reading_kl
        bigint recorded_by FK
        timestamp created_at
    }

    TARIFF_PLANS {
        bigint id PK
        bigint apartment_id FK
        varchar name
        numeric tier1_limit_kl
        numeric tier1_rate_per_kl
        numeric tier2_rate_per_kl
    }

    BILLING_CYCLES {
        bigint id PK
        bigint apartment_id FK
        varchar name
        date start_date
        date end_date
        varchar status
    }

    BULK_WATER_PURCHASES {
        bigint id PK
        bigint apartment_id FK
        date purchase_date
        numeric volume_kl
        numeric total_cost
        varchar source_type
    }

    INVOICES {
        bigint id PK
        bigint billing_cycle_id FK
        bigint household_id FK
        numeric metered_consumption_kl
        numeric base_charge
        numeric shared_area_charge
        numeric adjustments
        numeric total_amount
        varchar status
    }

    ALERTS {
        bigint id PK
        bigint apartment_id FK
        bigint household_id FK
        varchar alert_type
        varchar severity
        text message
        boolean resolved
        timestamp created_at
    }
```

---

## 3. Database Migration History (Flyway V1â€“V5)

1. **`V1__init_schema.sql`**: Foundation entities (`app_users`, `apartments`, `households`, `residents`, `water_meters`, `water_usage_logs`).
2. **`V2__tariff_and_billing.sql`**: Tariff plan structure (`tariff_plans`, rate tiers, `billing_cycles`, `invoices`).
3. **`V3__bulk_water_and_alerts.sql`**: Bulk procurement tracker (`bulk_water_purchases`) and automated anomaly logging table (`alerts`).
4. **`V4__seed_demo_data.sql`**: Comprehensive test dataset including baseline apartment complexes, sample households, and demo credentials.
5. **`V5__system_settings.sql`**: Global dynamic configuration table for threshold defaults, email triggers, and system operational parameters.

---

## 4. API Reference & Swagger Specification

The platform includes **Springdoc OpenAPI 3** auto-generated documentation.

* **Swagger UI URL:** `http://localhost:8081/swagger-ui/index.html`
* **OpenAPI 3 JSON Spec:** `http://localhost:8081/v3/api-docs`

### Core API Groups:
| Controller | Primary Endpoints | Access |
|---|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| **Dashboard** | `GET /api/dashboard` | Public / Overview |
| **Apartments** | `GET/POST /api/apartments`, `GET /api/apartments/{id}` | Admin / Resident |
| **Households** | `GET/POST /api/apartments/{id}/households` | Admin |
| **Meters & Logs**| `POST /api/meters`, `POST /api/meters/{id}/logs`, `POST /api/meters/bulk-upload` | Admin |
| **Billing & Cycles**| `POST /api/apartments/{id}/billing/cycles`, `POST /api/billing/cycles/{id}/finalize` | Admin |
| **Bulk Purchases** | `GET/POST /api/apartments/{id}/bulk-purchases` | Admin |
| **Invoices** | `GET /api/invoices`, `GET /api/invoices/{id}/pdf` | Resident / Admin |
| **Alerts** | `GET /api/alerts`, `PATCH /api/alerts/{id}/resolve` | Resident / Admin |

---

## 5. Container Deployment Guide (Docker Compose)

To spin up the complete end-to-end stack in an isolated containerized environment:

```bash
# 1. Build and launch all services in detached mode
docker-compose up --build -d

# 2. Check running container health
docker-compose ps

# 3. View live log output
docker-compose logs -f backend
```

Services provisioned:
- `aquatrack_db`: PostgreSQL 15 database on port `5432`
- `aquatrack_backend`: Spring Boot 3.2 application on port `8081`
- `aquatrack_frontend`: React Vite static Nginx server on port `80`

