# 💧 AquaTrack - Smart Residential Water Management System

AquaTrack is a full-stack, enterprise-grade web application designed to solve the growing concern of residential water wastage in urban apartment communities. It provides integrated tools to monitor household consumption, allocate shared water purchase costs fairly, and trigger real-time conservation alerts.

## ✨ Key Features

- **🔐 Secure Authentication**: Full JWT-based login and registration system with Role-Based Access Control (Admin vs. Resident).
- **📊 Real-time Dashboard**: A premium, glassmorphism-styled React dashboard featuring smooth Framer Motion animations and Recharts data visualization.
- **📁 CSV Bulk Upload Engine**: Admins can upload raw CSV water meter logs. The Spring Boot backend parses, validates, and stores the records automatically.
- **💰 Tiered Billing Engine**: Automatically calculates per-household water bills based on actual metered consumption using a configurable tiered tariff system.
- **🚨 Anomaly Detection (Alert Centre)**: A scheduled backend engine that scans daily consumption and automatically flags abnormal usage spikes as potential leak indicators.
- **🐳 Fully Dockerized**: Spin up the entire platform (PostgreSQL, Spring Boot Backend, and Nginx-served React Frontend) with a single command.

## 🛠️ Technology Stack

**Frontend:**
- React 18 (TypeScript)
- Vite
- Framer Motion (Animations)
- Recharts (Data Visualization)
- Lucide React (Icons)
- Vanilla CSS (Glassmorphism & Responsiveness)

**Backend:**
- Java 21
- Spring Boot 3
- Spring Security 6 (JWT)
- Spring Data JPA
- Flyway (Database Migrations)
- PostgreSQL (Neon Serverless)

**DevOps:**
- Docker & Docker Compose
- Nginx (Reverse Proxy & Static File Serving)

---

## 🚀 Getting Started

### Option 1: Run via Docker (Recommended)
You can run the entire stack (Database, Backend, and Frontend) instantly using Docker.

1. Ensure **Docker Desktop** is running.
2. Open a terminal in the root directory and run:
   ```bash
   docker compose up -d --build
   ```
3. Open your browser and navigate to `http://localhost`. 

*(Note: The initial build will take a few minutes as it downloads the base images, compiles the Java Maven backend, and builds the React production bundle).*

### Option 2: Run Locally (Without Docker)

**Prerequisites:** Java 21, Node.js 20+, and PostgreSQL.

**1. Database Setup:**
Update `src/main/resources/application.properties` with your PostgreSQL credentials. 

**2. Start the Spring Boot Backend:**
```bash
./mvnw.cmd spring-boot:run
```
*The backend will start on port 8081.*

**3. Start the React Frontend:**
```bash
cd frontend
npm install
npm run dev
```
*The frontend will start on port 5173. Navigate to `http://localhost:5173`.*

---

## 🏗️ Architecture & Modules

1. **`HouseholdModule`**: Manages the mapping of physical apartments to registered users and their respective water meters.
2. **`UsageLogsModule`**: Handles the ingestion of CSV data, validates entries, and stores them in the `water_usage_logs` table.
3. **`AlertEngineService`**: Runs automated health checks on the consumption data, flagging `OVERUSE` anomalies.
4. **`BillingService`**: Aggregates monthly data, applies the `TariffPlan` tiers, and generates final `Invoice` records.

## 🎨 UI/UX Design Philosophy

The interface was designed with a "Premium & Modern" aesthetic. It utilizes deep blues and vibrant gradients, heavy use of CSS backdrop-filters (glassmorphism), and subtle micro-animations on hover and page transitions to ensure the platform feels responsive, alive, and highly engaging for both residents and admins.

---
*Built as a capstone project for SpringBoard Batch 4.*
