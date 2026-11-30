# Role-Based AI Features & Endpoint Reference

HostelVoice integrates practical, role-based AI capabilities powered by a unified service wrapper that interfaces with the **Google Gemini API** (`gemini-2.0-flash` / `gemini-1.5-flash`). Every feature guarantees strictly typed JSON schema outputs, confidence scoring, editable previews for non-technical users, and instant deterministic local fallbacks when `GEMINI_API_KEY` is omitted, offline, or rate-limited.

---

## 1. Unified Architecture & Fallback Strategy

The core AI functions are implemented in `src/lib/aiService.ts`. Calls are made using `callGeminiStructured<T>()`, which enforces `response_mime_type: "application/json"`.

```
                    ┌────────────────────────────┐
                    │      Client UI Action      │
                    │ (Upload, Triage, Query)    │
                    └─────────────┬──────────────┘
                                  │
                                  ▼
                    ┌────────────────────────────┐
                    │   Next.js API Endpoints    │
                    │   `/api/ai/*` Routes       │
                    └─────────────┬──────────────┘
                                  │
                   ┌──────────────┴──────────────┐
                   │                             │
       [If GEMINI_API_KEY set]         [Offline / No Key]
                   │                             │
                   ▼                             ▼
       ┌───────────────────────┐     ┌───────────────────────┐
       │ Gemini 2.0 Flash REST │     │ Deterministic Engine  │
       │ Multimodal (PDF, PNG) │     │ Regex, Heuristics,    │
       │ JSON Schema Output    │     │ Pattern Matchers      │
       └───────────┬───────────┘     └───────────┬───────────┘
                   │                             │
                   └──────────────┬──────────────┘
                                  │
                                  ▼
                    ┌────────────────────────────┐
                    │  Normalized JSON Response  │
                    │   with Confidence Scores   │
                    └────────────────────────────┘
```

---

## 2. API Endpoints & Request/Response Schemas

### Endpoint 1: Smart Admission Document Extraction
- **Route**: `POST /api/ai/admission-extract`
- **Purpose**: Parses admission application PDFs, scanned student IDs, Word docs, and CSV tables into pre-filled verification records with confidence indicators and duplicate USN detection.
- **Request Body**:
```json
{
  "fileName": "VTU_Hostel_Admission_Sneha.pdf",
  "fileContent": "Candidate Name: Sneha Sundaram\nUSN: 1MV24CS188...",
  "base64Data": "<base64 string if file is image or binary PDF>",
  "mimeType": "application/pdf",
  "existingStudents": [
    { "usn": "1MV24CS119", "name": "Rahul Sharma", "roomNumber": "101" }
  ]
}
```
- **Response Schema (`ExtractedAdmissionData`)**:
```json
{
  "success": true,
  "data": {
    "fullName": { "value": "Sneha Sundaram", "confidence": 0.94 },
    "usn": { "value": "1MV24CS188", "confidence": 0.96, "isDuplicate": false },
    "branch": { "value": "Computer Science & Engineering", "confidence": 0.91 },
    "semester": { "value": "1st Semester", "confidence": 0.88 },
    "phone": { "value": "+91 98452 11990", "confidence": 0.93 },
    "email": { "value": "sneha.cs24@sirmvit.edu", "confidence": 0.95 },
    "fatherName": { "value": "Sundaram M.", "confidence": 0.89 },
    "guardianContact": { "value": "+91 98450 99881", "confidence": 0.92 },
    "roomPreference": { "value": "2-Sharing Bed (Attached Bath)", "confidence": 0.85 },
    "feeStatus": { "value": "Paid in Full (₹90,250)", "confidence": 0.90 },
    "feeAmount": { "value": "₹90,250", "confidence": 0.95 },
    "isDuplicateDetected": false,
    "overallConfidence": 0.92
  }
}
```

---

### Endpoint 2: Mess Complaint Triage & Food Ration Predictor
- **Route**: `POST /api/ai/mess-triage`
- **Actions**:
  1. `action: "cluster"`: Clusters student food feedback into ranked majority issues with root causes and drafts an official student circular.
  2. `action: "rations"`: Predicts meal prep quantities (Rice, Dal, Veg, Chapatis, Milk) based on headcount, approved outpass leaves, and day-of-week trends.
- **Request Body (Complaint Triage)**:
```json
{
  "action": "cluster",
  "complaints": [
    { "id": "1", "title": "Watery Dal", "description": "Lentils were completely settled, dal was watery." }
  ]
}
```
- **Response Schema (`MessComplaintAnalysis`)**:
```json
{
  "success": true,
  "data": {
    "totalAnalyzed": 16,
    "timeWindow": "Past 7 Days",
    "primaryIssue": "Watery Dal & Lentil Viscosity (44% of complaints)",
    "clusters": [
      {
        "clusterId": "cl_1",
        "topic": "Watery Dal & Thin Sambar Seasoning",
        "count": 7,
        "percentage": 44,
        "severity": "high",
        "kitchenActionPlan": "Enforce standard 1:3 lentil-to-water ratio with 15-minute slow boil.",
        "recommendedResolutionNotice": "Standardized recipe ratio enforced by Head Chef."
      }
    ],
    "autoDraftedNotice": {
      "title": "MESS QUALITY ASSURANCE & KITCHEN SOP NOTICE",
      "body": "Based on resident feedback, we have standardized the lentil-to-water ratio...",
      "issuedBy": "Mess & Catering Committee, Sir MVIT Hostels",
      "effectiveDate": "30 Nov 2026"
    }
  }
}
```
- **Request Body (Food Ration Predictor)**:
```json
{
  "action": "rations",
  "rationParams": {
    "activeHeadcount": 214,
    "approvedLeaves": 44,
    "dayOfWeek": "Friday",
    "mealType": "dinner",
    "menuItems": ["Steamed Rice", "Tadka Dal", "Mixed Veg Curry", "Rotis"]
  }
}
```
- **Response Schema (`FoodRationPrediction`)**:
```json
{
  "success": true,
  "data": {
    "dayOfWeek": "Friday",
    "mealType": "DINNER",
    "activeHeadcount": 214,
    "approvedLeaves": 44,
    "netExpectedDiners": 170,
    "estimatedFoodWasteSavingsKg": 15,
    "items": [
      {
        "name": "Sona Masoori Rice",
        "predictedKg": 21,
        "unit": "kg",
        "bufferMarginKg": 1,
        "costEstimate": 1155,
        "rationale": "125g dry grain per confirmed diner with a 5% contingency buffer."
      }
    ]
  }
}
```

---

### Endpoint 3: Smart Maintenance Ticket Triage & Auto-Escalation
- **Route**: `POST /api/ai/ticket-triage`
- **Actions**:
  1. `action: "triage"`: Auto-categorizes incoming grievance into Electrical, Plumbing, Housekeeping, Wi-Fi, assigns urgency score (1-10), and routes to the right technician.
  2. `action: "systemic"`: Analyzes cross-room complaints to detect systemic plumbing or electrical faults.
  3. `action: "briefing"`: Generates the daily executive warden morning briefing.
- **Request Body**:
```json
{
  "action": "triage",
  "ticket": {
    "title": "Ceiling fan regulator stuck at max speed",
    "description": "Fan makes buzzing noise and switch doesn't slow it down.",
    "roomNumber": "204",
    "block": "Block-A"
  }
}
```
- **Response Schema (`TicketTriageResult`)**:
```json
{
  "success": true,
  "data": {
    "category": "electrical",
    "urgencyScore": 8,
    "priority": "high",
    "assignedTechnicianRole": "Senior Campus Electrician Govind",
    "assignedStaffContact": "+91 98451 88991",
    "slaTargetHours": 4,
    "technicalSummary": "Defective step capacitor on modular fan regulator.",
    "recommendedAction": "Replace 2.5uF capacitor and check phase-neutral terminal tightness.",
    "requiresWardenImmediateAttention": false
  }
}
```

---

### Endpoint 4: Management "Ask Your Data" Analytics & Executive Reports
- **Route**: `POST /api/ai/ask-data`
- **Actions**:
  1. `action: "query"`: Plain English natural language query on hostel occupancy, fees, SLA compliance, and maintenance defects.
  2. `action: "report"`: 1-Click weekly 360° executive audit health report.
- **Request Body**:
```json
{
  "action": "query",
  "query": "Which hostel block had the highest unresolved plumbing issues this month?",
  "hostelData": { "totalStudents": 214, "totalRooms": 120 }
}
```
- **Response Schema (`ManagementQueryResult`)**:
```json
{
  "success": true,
  "data": {
    "query": "Which hostel block had the highest unresolved plumbing issues this month?",
    "directAnswer": "Block-A recorded the highest volume of plumbing grievances this month (62%), concentrated around Floor 2 washbasin valve seepage.",
    "keyMetrics": [
      { "label": "Block-A Plumbing Issues", "value": "8 Tickets", "change": "+2 vs last mo", "trend": "up" },
      { "label": "Avg Resolution Time", "value": "3.4 Hours", "trend": "neutral" }
    ],
    "tableData": {
      "headers": ["Block / Location", "Active Tickets", "Resolved", "SLA Adherence %", "Primary Defect"],
      "rows": [
        ["Block-A Floor 2", 4, 12, "92%", "Washbasin Valve Drip"],
        ["Block-B Floor 3", 2, 9, "94%", "Geyser Sensor Calibration"]
      ]
    },
    "chartData": {
      "type": "bar",
      "title": "Monthly Maintenance Tickets by Hostel Block",
      "labels": ["Block-A Floor 1", "Block-A Floor 2", "Block-B Floor 1", "Block-B Floor 2"],
      "values": [9, 16, 5, 7]
    },
    "recommendations": [
      "Calibrate the 2nd floor PRV (Pressure Reducing Valve) in Block-A."
    ]
  }
}
```

---

## 3. Role-Based Feature Modules Summary

| Role | UI Location | AI Capabilities |
| :--- | :--- | :--- |
| **Admission & Admin Staff** | `CleanInchargeDashboard` (`admission_approvals`) & `CleanWardenDashboard` (`admissions`) | Drag-and-drop Smart Admission Upload (PDF, Image, Word, CSV) with multimodal field extraction, confidence badges, duplicate detection, and editable review. |
| **Mess & Catering Staff** | `CleanInchargeDashboard` (`diner_gauge` & food feedback) | Semantic complaint clustering, frequency ranking, actionable kitchen SOPs, 1-click notice drafting to students, and Headcount & Out-Pass Daily Ration Predictor. |
| **Wardens & Maintenance** | `CleanWardenDashboard` (`complaints`) & `CleanInchargeDashboard` (`repairs`) | Auto-categorization, 1-10 severity score, technician auto-routing, systemic recurring cross-room fault detector, and daily morning executive briefing. |
| **Resident Students** | `CleanStudentDashboard` (Complaints tab & Navbar Copilot Pill) | Natural language grievance drafting, broken fixture photo upload triage with auto-filled category/priority, 24/7 copilot for rules, menus, and ticket tracking. |
| **Principal & Management** | `CleanWardenDashboard` (Dashboard view & `analytics` tab) | "Ask Your Data" plain English query bar with live generated tables & trend charts, plus 1-Click Weekly Executive Health Audit Reports (printable/PDF). |

---

## 4. UI/UX Principles for Non-Technical Staff

1. **Clear Action Buttons & Icons**: Every AI feature has an explicit visual icon (✨ Sparkles, 📤 Upload, 🔍 Query) with plain-language action labels.
2. **Instant Visual Feedback**: Animated loading skeletons notify staff of active AI processing.
3. **Editable Previews Before Commit**: Non-technical staff retain full final authority — all extracted fields, drafted notices, and ration numbers can be tweaked before saving to the database.
4. **Resilient Offline Fallbacks**: Even without a live internet connection or `GEMINI_API_KEY`, all parsing, calculations, and analytics return reliable deterministic outputs.
