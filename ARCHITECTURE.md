# DevFlow AI — System Architecture & Engineering Guide

## 1. System Overview

**DevFlow AI** is an enterprise project and capital intelligence platform built for predictive oversight of multi-sector infrastructure portfolios. It pairs deterministic Earned Value Management (EVM) and Monte Carlo schedule forecasting with a four-tier Role-Based Access Control (RBAC) security boundary and an AI copilot.

```
Browser (Next.js 14 App Router)
  │  HTTPS / Custom Domain (HSTS, X-Frame-Options, CSP headers)
  ▼
Next.js Server & API Proxy (/api/* -> BACKEND_ORIGIN)
  │
  ▼
Express 4 REST API (TypeScript)
  ├── SecurityHeaders + Request Correlation ID (X-Request-Id)
  ├── Input Sanitizer (NoSQL $-operator & prototype-pollution stripping)
  ├── Tiered Rate Limiters (apiLimiter, authLimiter, aiLimiter, writeLimiter)
  ├── JWT Authentication & Role Authorization Middleware
  ├── Schema Validators (400 Bad Request structured field errors)
  ├── Domain Engines (RiskEngine, MonteCarloEngine, ExportService, GeminiService)
  └── Data Layer (MongoDB/Mongoose with embedded in-memory store fallback)
```

---

## 2. Four-Tier RBAC Matrix

| Resource / Action | Admin | Officer | Manager | Agency |
| :--- | :---: | :---: | :---: | :---: |
| View Dashboard, Projects, GIS Map, Reports | Yes | Yes | Yes (assigned) | Yes |
| Register / Update Projects | Yes | Yes | Yes (assigned) | No |
| Delete Projects | Yes | No | No | No |
| Submit Field Progress & Photos | Yes | Yes | Yes | Yes |
| Approve / Reject Field Progress Updates | Yes | Yes | No | No |
| Record Expenditure Vouchers & Milestones | Yes | Yes | Yes | No |
| View Settings (key status only for non-admin) | Yes | Yes | Yes | Yes |
| Update Settings / Rotate Gemini Key | Yes | No | No | No |
| User Directory (`GET/POST/PUT/DELETE /api/users`) | Yes | No | No | No |
| Operational Telemetry (`GET /api/telemetry`) | Yes | No | No | No |

Public self-registration (`POST /api/auth/register`) strictly permits `officer`, `manager`, and `agency` roles. `admin` accounts can only be provisioned by an existing Administrator via `POST /api/users`.

---

## 3. Core Data Models

- **User**: `name`, `email` (unique, lowercase), `password` (bcrypt salted hash), `role`, `department`, `organization`, `isActive`, `assignedProjects[]`
- **Project**: `projectId` (unique uppercase), `name`, `sector`, `ministry`, `state`, `district`, `approvedCost`, `revisedCost`, `actualExpenditure`, `plannedProgress`, `actualProgress`, `cpi`, `spi`, `riskScore`, `riskLevel`, `latitude`, `longitude`
- **Milestone**: `projectId`, `title`, `sequence`, `weightage`, `plannedStartDate`, `plannedCompletionDate`, `status`, `progressPercentage`, `isCriticalPath`
- **Issue**: `issueId`, `projectId`, `title`, `category`, `severity`, `status`, `dueDate`, `escalatedToMinistry`, `activityHistory[]`
- **ProjectUpdate**: `projectId`, `physicalProgress`, `periodExpenditure`, `status` (`Pending Review` | `Approved` | `Rejected`), `verifiedPhotos[]` (with EXIF Haversine distance & verification status)
- **Expenditure**: `projectId`, `component`, `plannedAmount`, `actualAmount`, `variance`, `invoiceNumber`, `vendorName`
- **ActivityLog**: Immutable audit trail for logins, role edits, project mutations, and settings changes.

---

## 4. Predictive Math & Risk Engine

1. **Cost Performance Index**: $\text{CPI} = \frac{\text{EV}}{\text{AC}}$ where $\text{EV} = \frac{\text{ActualProgress}}{100} \times \text{ApprovedCost}$
2. **Schedule Performance Index**: $\text{SPI} = \frac{\text{EV}}{\text{PV}}$ where $\text{PV} = \frac{\text{PlannedProgress}}{100} \times \text{ApprovedCost}$
3. **Estimate at Completion**: $\text{EAC} = \frac{\text{ApprovedCost}}{\text{CPI}}$
4. **Composite Risk Score (0–100)**: Baseline (10) + Schedule Slippage ($\le 35$) + Cost Variance/CPI ($\le 25$) + Delayed Milestones ($\le 20$) + Active Issues ($\le 20$).
5. **Monte Carlo Simulation**: 1,500–5,000 triangular/pert-style stochastic trials producing P10, P50, and P90 schedule and cost confidence distributions plus Tornado sensitivity drivers.

---

## 5. Custom Domain & HTTPS Deployment Checklist

1. Point your custom domain DNS (`A`/`AAAA` or `CNAME`) to your TLS-terminating reverse proxy (e.g., Nginx, Caddy, Cloudflare, or AWS ALB).
2. Configure environment variables:
   - Backend: `NODE_ENV=production`, `JWT_SECRET` ($\ge 32$ random bytes), `ALLOWED_ORIGINS=https://app.yourdomain.com`, `MONGODB_URI`, optional `GEMINI_API_KEY`.
   - Frontend: `NEXT_PUBLIC_SITE_URL=https://app.yourdomain.com`, `BACKEND_ORIGIN=http://backend:5000`, `NEXT_PUBLIC_API_URL=/api`.
3. `trust proxy` is enabled in Express so `X-Forwarded-Proto: https` enforces `Strict-Transport-Security` and accurate client IP rate limiting.
4. `robots.ts` and `sitemap.ts` automatically emit canonical URLs grounded on `NEXT_PUBLIC_SITE_URL`.

---

## 6. Automated Tests & Verification

- **Backend Integration & Unit Tests**:
  ```bash
  cd backend
  npm test
  ```
- **Backend Typecheck & Build**:
  ```bash
  cd backend
  npm run build
  ```
- **Frontend Lint & Production Build**:
  ```bash
  cd frontend
  npm run lint
  npm run build
  ```
