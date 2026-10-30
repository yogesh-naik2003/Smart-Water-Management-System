# 💧 AquaTrack - Smart Residential Water Management System
## 📍 Milestone 3: Resident Portal, Admin Panel, Peer Benchmarking & Transactional Notifications (Weeks 5 & 6)

**SpringBoard Batch 4 Capstone Project**  
*Repository Branches:* `milestone-3` / `main`

---

## 🌟 Executive Summary

**AquaTrack** is an enterprise-grade residential water management platform engineered to resolve urban water wastage, promote equitable utility cost sharing, and foster proactive conservation habits.

Building directly upon the **Backend Foundation of Milestone 1 (Weeks 1–2)** and the **Automated Billing & Anomaly Engines of Milestone 2 (Weeks 3–4)**, **Milestone 3 (Weeks 5–6)** introduces the complete resident-facing and administrative management suite:
- **Interactive React.js Resident Dashboard**: Recharts line graphs for 14-day daily and 6-month consumption trends, active billing cycle summary, invoice history, and an interactive water-saving tips feed.
- **Consumption Comparison & Peer Benchmarking**: Transparent comparison of household consumption relative to apartment average and similar-sized units (2-BHK / 3-BHK), driving peer-motivated conservation.
- **Apartment Admin Operations Panel**: Multi-module administrative portal featuring all-household comparison bar charts, CSV meter log upload interface, billing cycle lifecycle controls, tariff rate configuration form, and bulk tanker purchase entry.
- **Downloadable PDF Invoices**: Server-side PDF generation using **Apache PDFBox** rendering itemized consumption breakdowns, base charges, shared tanker allocations, and payment instructions.
- **Transactional Email Delivery**: Integrated notifications for monthly utility bills, high-consumption alerts with reduction advice, and facility admin anomaly reports.

---

## 📊 Milestone Progression Matrix (Weeks 1 through 6)

| Feature / Module | Milestone 1 (Weeks 1–2) | Milestone 2 (Weeks 3–4) | Milestone 3 (Weeks 5–6: Current) |
| :--- | :---: | :---: | :---: |
| **Authentication & RBAC** | ✅ Core JWT & BCrypt | ✅ Unified Portal Auth | ✅ Resident & Admin Role Views |
| **Database & Migrations** | ✅ V1 Foundation | ✅ V1 through V5 Flyway | ✅ Complete Schema & Settings |
| **Usage Logs & Ingestion**| ❌ | ✅ Backend CSV Parser | ✅ Admin Drag-and-Drop CSV Uploader |
| **Tiered Tariff Billing** | ❌ | ✅ Billing Engine | ✅ Dynamic Tariff Configuration Form |
| **Bulk Water Apportionment**| ❌ | ✅ Area-based Logic | ✅ Tanker Entry Form & Allocation |
| **Anomaly & Leak Alerts** | ❌ | ✅ 2-Sigma Anomaly Scanner | ✅ Real-time Alerts & Admin Resolution |
| **PDF Invoice Generation**| ❌ | ❌ | ✅ Apache PDFBox Itemized Bill PDF |
| **Transactional Email** | ❌ | ❌ | ✅ JavaMail / Bill Alerts & Tips |
| **Resident Dashboard** | ❌ | ❌ | ✅ Recharts Trends, Cycle & Tips |
| **Peer Benchmarking** | ❌ | ❌ | ✅ Comparison vs Peers & Eco-Rating |
| **Admin Operations Panel**| ❌ | ❌ | ✅ Household Bar Charts & Full Ops |
| **Automated Test Suite** | ❌ Context only | ✅ Stages 1–5 Integration | ✅ 46 / 46 Passing Unit & Integration Tests |

---

## ✨ Key Features Delivered in Milestone 3

### 1. 🏡 Resident Dashboard & Analytics
- **Recharts Consumption Trends**: Toggle seamlessly between 14-day daily readings and 6-month macro trends with smooth cubic splines and tooltip telemetry.
- **Billing Cycle Progress Monitor**: Visual gauge tracking current metered consumption against the Tier 1 quota (15.0 kL) with estimated accrued costs.
- **Peer Benchmarking Comparison**: Evaluates household usage against identical-sized units and apartment community averages, awarding eco-badges (`Tier A+ Eco Champion`).
- **Curated Water-Saving Feed**: Practical reduction tips (aerators, shower habits, flapper leak checks) with potential daily savings counters and interactive "Practiced Today" tracking.
- **Invoice Archive**: Direct table listing finalized bills with one-click official PDF downloads.

### 2. 🏢 Apartment Admin Operations Panel
- **All-Household Usage Comparison**: Multi-bar chart contrasting all community apartments against the Tier 1 limit and complex-wide baseline.
- **Meter Reading Upload Interface**: Drag-and-drop CSV upload zone with sample template download, automated data normalization, and parsing summaries.
- **Billing Cycle Management**: Open new billing cycles, track active cycles, and execute calculation/finalization runs that issue resident invoices.
- **Tiered Tariff Rate Configuration**: Real-time adjustment of Tier 1 thresholds, base rates, and excess penalty rates.
- **Bulk Water Tanker Entry**: Log incoming commercial tanker water deliveries (volume in kL, invoice cost, vendor name) and automatically apportion shared overhead across apartments by square footage.

### 3. 📄 Downloadable PDF Invoicing (Apache PDFBox)
- Built on **Apache PDFBox 3.x**.
- Formats official invoices including:
  - Header branding and community identification
  - Metered volume (kL) and tiered base cost
  - Apportioned shared area tanker charges
  - Account adjustments and total amount due
  - Payment instructions and due dates

### 4. 📬 Transactional Email Delivery (JavaMail)
- **Monthly Bill Notifications**: Dispatches finalized invoice summaries and water-saving advice when billing cycles close.
- **Overuse & Anomaly Alerts**: Alerts residents of unusual spikes with specific diagnostic tips (e.g. toilet cistern flapper leaks).
- **Admin Anomaly Reports**: Notifies facility management immediately when 2-sigma usage outliers are detected by the scheduled background engine.

---

## 🛠️ Technology Stack

```text
Frontend:
├── React 18 & TypeScript
├── Vite Build System
├── Recharts (LineChart, BarChart, ReferenceLine, Tooltips)
├── Framer Motion (Page Transitions)
├── Lucide React (Modern UI Icons)
└── Axios (JWT Interception)

Backend:
├── Java 21 & Spring Boot 3
├── Spring Security 6 (Stateless JWT Authentication)
├── Spring Data JPA & Hibernate
├── Apache PDFBox (High-Fidelity PDF Invoicing)
├── JavaMail (Transactional Email Notifications)
├── Flyway (Migrations V1 through V5)
└── PostgreSQL

Testing & DevOps:
├── JUnit 5 & Mockito (Unit & Service Tests)
├── Spring MockMvc (End-to-End API Integration Tests)
├── Docker & Docker Compose
└── Nginx (Production Reverse Proxy)
```

---

## 🚀 Setup & Execution Guide

### Option 1: Docker (Single Command)
1. Ensure **Docker Desktop** is running.
2. Run in the root directory:
   ```bash
   docker compose up -d --build
   ```
3. Open your browser and navigate to `http://localhost`.

### Option 2: Local Development

#### 1. Backend:
```cmd
mvnw.cmd clean install
mvnw.cmd spring-boot:run
```
*(On Linux/macOS: `./mvnw spring-boot:run`)*  
*Backend runs on `http://localhost:8081`.*

#### 2. Frontend:
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🧪 Comprehensive Testing Results

Run the full automated test suite:
```cmd
mvnw.cmd test
```

```text
-------------------------------------------------------
 T E S T S
-------------------------------------------------------
Running com.watermanagement.controller.ApartmentControllerTest ... PASSED
Running com.watermanagement.controller.HouseholdControllerTest ... PASSED
Running com.watermanagement.controller.MeterControllerTest ... PASSED
Running com.watermanagement.controller.UsageLogControllerTest ... PASSED
Running com.watermanagement.controller.GlobalExceptionHandlerTest ... PASSED
Running com.watermanagement.integration.AuthIntegrationTest ... PASSED
Running com.watermanagement.integration.PropertyProvisioningIntegrationTest ... PASSED
Running com.watermanagement.integration.UsageAndAlertIntegrationTest ... PASSED
Running com.watermanagement.integration.BillingLifecycleIntegrationTest ... PASSED
Running com.watermanagement.integration.Milestone2EndpointsIntegrationTest ... PASSED
Running com.watermanagement.service.AlertEngineServiceTest ... PASSED
Running com.watermanagement.service.ApartmentServiceTest ... PASSED
Running com.watermanagement.service.BillingServiceTest ... PASSED
Running com.watermanagement.service.HouseholdServiceTest ... PASSED
Running com.watermanagement.service.MeterServiceTest ... PASSED
Running com.watermanagement.service.UsageLogServiceTest ... PASSED
Running com.watermanagement.water_management.WaterManagementApplicationTests ... PASSED

Results:
Tests run: 46, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS [Total time: 21.185 s]
```

---

## 🌐 API Endpoints Reference

| Endpoint | Method | Role | Description |
| :--- | :---: | :---: | :--- |
| `/api/auth/register` | `POST` | Public | Register new user account |
| `/api/auth/login` | `POST` | Public | Authenticate and obtain JWT token |
| `/api/dashboard` | `GET` | Public | Community metrics, quick stats, top consumers |
| `/api/apartments/{id}/tariff-plans` | `POST` / `GET` | Admin | Configure and view tiered tariff plans |
| `/api/apartments/{id}/billing-cycles` | `POST` / `GET` | Admin | Open new billing cycle & list cycles |
| `/api/apartments/{id}/billing-cycles/{cId}/finalize` | `POST` | Admin | Finalize billing, compute charges & email bills |
| `/api/apartments/{id}/bulk-purchases` | `POST` / `GET` | Admin | Log tanker water deliveries & cost sharing |
| `/api/invoices` | `GET` | Authenticated | List household invoices |
| `/api/invoices/{id}/pdf` | `GET` | Authenticated | Stream Apache PDFBox generated bill PDF |
| `/api/usage-logs/upload` | `POST` | Admin | Bulk CSV meter readings ingestion |
| `/api/alerts` | `GET` | Admin | View real-time anomaly and leak alerts |
| `/api/alerts/{id}/resolve` | `POST` | Admin | Mark anomaly alerts as resolved |
| `/api/reports/monthly-consumption` | `GET` | Admin | Community water consumption analytics |
| `/api/settings` | `GET` / `POST` | Admin | Configure complex name and email notifications |

---

*Built with ❤️ for SpringBoard Batch 4.*
