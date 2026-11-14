# ðŸ’§ AquaTrack: Smart Water Usage Monitoring & Automated Billing Management Platform
## Final Capstone Project Presentation Deck (Weeks 7 & 8 Finalization)
**Presenter / Student:** Yogesh Naik (Batch 4)  
**Track:** Full-Stack Enterprise Java & React  

---

## Slide 1: Project Overview & Title
* **Project Title:** Development of a Smart Water Usage Monitoring and Automated Billing Management Platform
* **Domain:** Smart Cities, IoT Resource Management & Automated Utility FinTech
* **Key Technologies:** Java 21, Spring Boot 3.2, Spring Security 6, JWT, React 18, Vite, Recharts, Neon Cloud PostgreSQL, Flyway, Apache PDFBox, Docker.

---

## Slide 2: Problem Statement & Motivation
* **Urban Water Depletion:** High-density residential societies waste 25â€“35% of purchased water due to unmonitored sub-meters and slow leak identification.
* **Inequitable Utility Billing:** Most apartment complexes split tanker and municipal water costs uniformly across all flats regardless of actual consumption, penalizing conservative households.
* **Manual Operational Friction:** Facilities rely on physical logbooks, manual spreadsheet calculations, and printed paper bills prone to errors and payment delays.

---

## Slide 3: Proposed Solution & Key Outcomes
* **Metered Fairness:** Automated tiered billing charging higher rates for excessive water consumption (> 10 kL/cycle).
* **Proportional Tanker Distribution:** Dynamically apportions bulk water purchase costs by actual metered usage with area-based fallbacks for unmetered flats.
* **Proactive Leak Guard (2-Sigma Anomaly Detection):** Statistically identifies abnormal consumption spikes (> 2Ïƒ above household rolling average) and triggers automated warnings.
* **Transparent Multi-Portal Experience:** Dedicated, role-isolated interfaces for both **Residents** (usage charts, peer benchmarks, PDF invoices, eco-score) and **Facility Administrators** (CSV upload, cycle finalization, tanker entry, tariff setup).

---

## Slide 4: System Architecture & Technology Stack
```mermaid
graph TD
    Client[React.js 18 + Vite SPA Client]
    Gateway[Spring Security 6 + JWT Filter]
    Controller[Spring Boot 3.2 REST Controllers]
    Services[Service Layer: Billing Engine, PDFBox, EmailService, AnomalyEngine]
    Flyway[Flyway Database Migration Engine]
    DB[(Neon Serverless Cloud PostgreSQL 18.7)]
    PDF[Apache PDFBox Invoice Generator]
    Mail[JavaMail Transactional Dispatcher]

    Client -->|Axios REST + Bearer JWT| Gateway
    Gateway --> Controller
    Controller --> Services
    Services --> PDF
    Services --> Mail
    Services --> DB
    Flyway --> DB
```

* **Frontend:** React 18, TypeScript, Vite, Recharts, Framer Motion, Lucide Icons.
* **Backend:** Spring Boot 3.2.4, Spring Data JPA, Spring Security 6, Jakarta Bean Validation.
* **Database & Persistence:** Neon Serverless PostgreSQL, HikariCP, Flyway V1â€“V5.
* **Documentation & DevOps:** Springdoc OpenAPI 3 (Swagger UI), Docker Compose.

---

## Slide 5: Core Modules Implemented (Weeks 1 through 8)

### Milestone 1 (Weeks 1â€“2): Schema, Auth & Core REST APIs
* Robust PostgreSQL schema with JPA cascading relationships.
* Spring Security 6 with JWT authentication & role-based access control (`ADMIN` vs. `RESIDENT`).
* CRUD REST APIs for Apartments, Households, and Smart Water Meters.

### Milestone 2 (Weeks 3â€“4): Automated Billing Engine & Alerts
* Configurable multi-tier tariff engine (Tier 1 base rate + Tier 2 surcharge).
* Bulk tanker purchase tracking & proportional cost allocation algorithms.
* 2-Sigma Gaussian anomaly leak detection running on Spring `@Scheduled` background tasks.

### Milestone 3 (Weeks 5â€“6): Multi-Portal Dashboards & Invoicing
* Role-differentiated dashboards: Resident EcoPortal vs. Society Admin Management Panel.
* Recharts 14-day daily and 6-month historical consumption trends.
* Peer benchmarking against 2-BHK peers and apartment community averages.
* Apache PDFBox downloadable tax invoice generation.
* JavaMail transactional delivery for bills and overuse alerts.

### Milestone 4 (Weeks 7â€“8): System Integration, Testing & Finalization
* 52 / 52 Automated unit and end-to-end integration tests passing with 0 errors.
* Springdoc OpenAPI 3 / Swagger interactive documentation (`/swagger-ui/index.html`).
* k6 and JMeter load testing suites demonstrating < 50ms latency under concurrency.
* Full Docker Compose containerization & deployment setup.

---

## Slide 6: Proportional Cost Distribution Algorithm & Tariff Logic
* **Individual Water Bill Formula:**
  $$\text{Bill}_{\text{household}} = \text{MeteredTierCharge} + \text{SharedApportionedCost} \pm \text{Adjustments}$$
* **Tiered Tariff Rate:**
  * First $10\text{ kL}$: Base Rate ($r_1$)
  * Beyond $10\text{ kL}$: Surcharge Rate ($r_2 = 1.75 \times r_1$)
* **Shared Bulk Water Allocation:**
  $$\text{ApportionedShare} = \text{TotalBulkCost} \times \left( \frac{\text{HouseholdConsumption}_{\text{flat}}}{\sum \text{MeteredConsumption}} \right)$$
* *Fallback Rule:* If a flat has an inactive or unmetered flow, cost defaults to proportional flat carpet area ($A_{\text{flat}} / A_{\text{total}}$).

---

## Slide 7: Live Results & Performance Metrics
* **Unit & Integration Test Coverage:** 52 passing tests across controllers, services, repositories, and end-to-end workflows.
* **API Response Time:** p95 latency **< 45ms** across core metric endpoints.
* **Throughput:** Sustained 100+ concurrent simulated users without packet loss.
* **Database Efficiency:** HikariCP connection pool with sub-10ms query execution on Neon PostgreSQL.

---

## Slide 8: Challenges Encountered & Engineering Solutions
1. **Ambiguous Local DNS with Cloud Database:**
   * *Problem:* Local Wi-Fi DNS failed to resolve serverless `neon.tech` hostnames.
   * *Solution:* Configured direct IP endpoint routing with Neon SNI options (`options=endpoint%3Dep-...`), ensuring uninterrupted cloud connectivity.
2. **Dashboard Role Contamination:**
   * *Problem:* Initial prototype rendered society administrative tools to resident users.
   * *Solution:* Implemented `<AdminOnlyRoute>` guards and dedicated `ResidentDashboardModule` with peer benchmarking and habit checklists.
3. **Transaction Isolation in PDF Generation:**
   * *Problem:* Lazy-loaded entities threw `LazyInitializationException` inside PDFBox renderer.
   * *Solution:* Applied `@Transactional(readOnly = true)` to ensure complete graph resolution within the invoice rendering scope.

---

## Slide 9: Future Scope & Roadmap
* **LoRaWAN / NB-IoT Hardware Integration:** Real-time pulse output ingestion directly from physical ultrasonic water meters via MQTT.
* **Automated Shutoff Solenoid Valves:** Remotely isolate flats upon detecting burst pipe anomalies (> 35 L/min continuous flow).
* **Payment Gateway Integration:** Direct Razorpay / Stripe checkout for instantaneous UPI and credit card settlement within the resident dashboard.
* **Machine Learning Seasonal Forecasting:** Predictive Prophet / LSTM modeling for apartment water procurement forecasting based on weather and seasonal occupancy.

---

## Slide 10: Live Demonstration Script
1. **Sign-In as Resident (`resident@aquatrack.com`)**:
   * Inspect 14-day daily consumption curve & compare against 2-BHK average.
   * Review Tier A+ Eco Champion badge and check off conservation habits.
   * Download the official Apache PDFBox invoice statement.
2. **Sign-In as Society Admin (`admin@aquatrack.com`)**:
   * View all-household usage comparison bar chart.
   * Enter bulk water purchase (Tanker delivery).
   * Review system anomaly alerts in the Alert Centre.
3. **Interactive API Explorer (`/swagger-ui/index.html`)**:
   * Explore JWT-secured REST APIs.

