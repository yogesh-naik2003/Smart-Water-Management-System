# ðŸ’§ AquaTrack: Smart Water Usage Monitoring and Automated Billing Management Platform

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.4-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18.7-336791.svg)](https://www.postgresql.org/)
[![OpenAPI](https://img.shields.io/badge/Swagger-OpenAPI%203-85EA2D.svg)](http://localhost:8081/swagger-ui/index.html)
[![Tests](https://img.shields.io/badge/Tests-52%20Passing-success.svg)](https://github.com/yogesh-naik2003/SpringBoard_Batch4)

**Capstone Project:** Smart Residential Water Management & Proportional Utility Cost Distribution  
**Branches:** `milestone-1`, `milestone-2`, `milestone-3`, `milestone-4`, and cumulative `main`

---

## ðŸ“‹ Project Statement & Outcomes

Residential water wastage is a critical challenge in urban high-density apartment communities. Traditional building management lacks integrated tools to track household consumption, equitably allocate shared water procurement costs (such as private water tankers), and proactively detect hidden fixture leaks.

**AquaTrack** is an enterprise-grade full-stack web platform built using **Spring Boot 3.2** and **React.js 18** that delivers:
1. **Tiered Tariff Billing Engine**: Computes fair per-household bills based on actual metered consumption, applying progressive conservation rates (Tier 1 base quota vs. Tier 2 overuse rate).
2. **Proportional Cost Apportionment**: Dynamically divides bulk water tanker procurement across households in proportion to individual metered usage, with area-based fallbacks for unmetered flats.
3. **2-Sigma Anomaly & Leak Detection**: Statistically scans daily readings via `@Scheduled` tasks to identify outlier spikes ($> 2\sigma$ above household baseline) before catastrophic property damage occurs.
4. **Downloadable Apache PDFBox Invoices**: Generates official tax statements with itemized consumption breakdowns, common-area allocations, and UPI/banking settlement instructions.
5. **Role-Separated Dashboards**:
   * **Resident Portal**: 14-day daily and 6-month historical Recharts consumption trends, peer benchmarking against similar 2-BHK units, eco-score rating, and actionable water-saving habit feed.
   * **Admin Panel**: Society-wide usage comparison bar charts, CSV meter readings drag-and-drop uploader, billing cycle lifecycle controls, tariff rate configuration, and bulk purchase entry.
6. **Transactional Notifications**: Automated email delivery (JavaMail) for monthly utility bill availability, overuse alerts with diagnostic reduction tips, and facility manager anomaly alerts.

---

## ðŸ“Š Milestone Progression Matrix (Weeks 1 through 8)

| Feature / Capability | Milestone 1 (Wks 1â€“2) | Milestone 2 (Wks 3â€“4) | Milestone 3 (Wks 5â€“6) | Milestone 4 (Wks 7â€“8: Final) |
|---|:---:|:---:|:---:|:---:|
| **Schema & Flyway Migrations (V1â€“V5)** | âœ… Complete | âœ… Complete | âœ… Complete | âœ… **Validated (PostgreSQL 18.7)** |
| **Spring Security 6 & JWT RBAC** | âœ… Complete | âœ… Complete | âœ… Complete | âœ… **Role-Guarded Access** |
| **Meter Reading Ingestion & CSV Parser** | âœ… Manual Logs | âœ… Backend Parser | âœ… Drag-and-Drop CSV | âœ… **Validated & Tested** |
| **Tiered Tariff Billing Engine** | â Œ | âœ… Complete | âœ… Configurable Form | âœ… **End-to-End Verified** |
| **Bulk Water Tanker Apportionment** | â Œ | âœ… Formula Engine | âœ… Entry Form & History | âœ… **Proportional + Area Fallback** |
| **2-Sigma Statistical Anomaly Alerts**| â Œ | âœ… Scanner Engine | âœ… Admin Alert Centre | âœ… **Scheduled Automation** |
| **Apache PDFBox Invoice Generation** | â Œ | â Œ | âœ… PDFBox Renderer | âœ… **Single-Click Download** |
| **Transactional Email Dispatch** | â Œ | â Œ | âœ… JavaMail Integration | âœ… **Bills, Alerts & Tips** |
| **React Resident Portal & Trends** | â Œ | â Œ | âœ… Recharts Splines | âœ… **Dedicated Sub-Sections** |
| **Peer Benchmarking & Eco Score** | â Œ | â Œ | âœ… 2-BHK Benchmarks | âœ… **Tier A+ Champion Badge** |
| **Admin Operations Control Panel** | â Œ | â Œ | âœ… Full Operations Suite | âœ… **Restricted Route Guards** |
| **OpenAPI 3 / Swagger Documentation**| â Œ | â Œ | â Œ | âœ… **Live `/swagger-ui/index.html`** |
| **k6 & JMeter Load Testing Suite** | â Œ | â Œ | â Œ | âœ… **Concurrency Tested (p95 < 50ms)** |
| **Docker Compose Containerization** | â Œ | â Œ | â Œ | âœ… **Full Stack Multi-Container** |
| **Automated Test Suite (JUnit 5)** | 12 Tests | 32 Tests | 49 Tests | âœ… **52 / 52 Tests Passing (0 Errors)** |

---

## ðŸš€ Quick Start & Local Execution

### 1. Prerequisites
* **Java**: JDK 21+ (`java -version`)
* **Node.js**: v18+ (`npm -v`)
* **Database**: Neon Serverless Cloud PostgreSQL *(pre-configured with Flyway)*

### 2. Run Backend (Spring Boot)
```bash
# Set Java 21 environment and run Spring Boot on port 8081
./mvnw.cmd spring-boot:run
```
* Backend URL: `http://localhost:8081`
* Interactive Swagger UI: `http://localhost:8081/swagger-ui/index.html`
* OpenAPI JSON Specification: `http://localhost:8081/v3/api-docs`

### 3. Run Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
* Frontend Application: `http://localhost:5173`

---

## ðŸ”‘ Demo Credentials

| Role | Email | Password | Access Highlights |
|---|---|---|---|
| **Resident** | `resident@aquatrack.com` | `Password123!` | Personal consumption trends, peer comparison, water-saving tips, and downloadable PDF invoices |
| **Admin** | `admin@aquatrack.com` | `Admin123!` | CSV meter reading uploader, tariff setup, bulk purchase entry, and billing cycle finalization |

---

## ðŸ“š Documentation & Deliverables

* **[ARCHITECTURE.md](file:///c:/Users/Yogi/OneDrive/Documents/all%20projects/SpringBoard_Batch4/ARCHITECTURE.md)**: System architecture flow, complete Mermaid Entity-Relationship Diagram (ERD), Flyway migration history, and Docker deployment guide.
* **[PRESENTATION.md](file:///c:/Users/Yogi/OneDrive/Documents/all%20projects/SpringBoard_Batch4/PRESENTATION.md)**: 10-slide capstone project presentation deck covering problem statement, architecture, billing algorithms, performance results, and live demo script.
* **[testing/k6-load-test.js](file:///c:/Users/Yogi/OneDrive/Documents/all%20projects/SpringBoard_Batch4/testing/k6-load-test.js)**: k6 stress test script simulating 100 concurrent virtual users.
* **[testing/jmeter-test-plan.jmx](file:///c:/Users/Yogi/OneDrive/Documents/all%20projects/SpringBoard_Batch4/testing/jmeter-test-plan.jmx)**: Apache JMeter test plan for load testing.
* **[docker-compose.yml](file:///c:/Users/Yogi/OneDrive/Documents/all%20projects/SpringBoard_Batch4/docker-compose.yml)**: Multi-container orchestration definition for database, backend, and frontend.
