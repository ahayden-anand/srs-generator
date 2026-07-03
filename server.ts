import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI
const geminiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!geminiApiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined in the workspace secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST API for SRS Generation
app.post("/api/generate-srs", async (req, res) => {
  try {
    const {
      projectName,
      projectDescription,
      platform,
      industry = "General SaaS",
      techPreferences = "Any modern stack",
      additionalNotes = "",
    } = req.body;

    if (!projectName || !projectDescription || !platform) {
      res.status(400).json({ error: "Missing required parameters: projectName, projectDescription, and platform are required." });
      return;
    }

    const ai = getAiClient();

    // Set headers for streaming text
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const prompt = `You are an expert Software Business Analyst.
Generate a comprehensive, highly professional, and realistic Software Requirements Specification (SRS) based on the following project idea:

- **Project Name**: ${projectName}
- **Project Description**: ${projectDescription}
- **Target Platform**: ${platform}
- **Industry/Domain Context**: ${industry}
- **Technology Preferences**: ${techPreferences}
- **Additional Parameters/Scope Requirements**: ${additionalNotes || "None specified"}

Generate the SRS in clean, beautiful Markdown. You MUST adhere to the following strict sections and guidelines. Avoid generic template fillers or bracketed placeholders (e.g. "[Insert Date here]"); instead, make realistic and specific assumptions to output an immediately readable, fully realized document.

Here is the format you MUST follow:

# 📄 Software Requirements Specification

## 1. Project Overview
- **Project Name**: ${projectName}
- **Purpose**: A clear, highly specific definition of why this system is being built and what business goals it accomplishes.
- **Problem Statement**: What exact pain point or market gap does this address?
- **Proposed Solution**: A description of the system, including its main capabilities and how it resolves the problem statement.
- **Scope**: What is included in this software version, and what is explicitly excluded (the boundaries).

---

## 2. Target Users
List the primary and secondary users of the system (at least 2-3 detailed user personas/types) with their specific goals, technical familiarity, and why they would use this application.

---

## 3. Functional Requirements
Generate exactly 12-15 highly detailed functional requirements. Break them down with numbered or bulleted details.
These should cover core mechanics of the app such as (but not limited to):
- User Registration & Authentication (if applicable)
- Main Workspace / Core Workflows (specific to the app's primary feature)
- CRUD Operations (creating, reading, updating, and deleting records)
- Search, Filter & Discovery (advanced queries, pagination)
- Notification & Communication logic
- Administrative or Management Console / Moderation (if applicable)

At the end of Section 3, generate a clean, highly professional Mermaid.js flowchart (enclosed in a single "\`\`\`mermaid" code block, using standard flowchart syntax, e.g. "graph TD" or "graph LR") mapping out the primary system workflow or user journey from start to finish. Ensure the nodes are descriptive and logically connected.

---

## 4. Non-Functional Requirements
Detail specific standards and metrics for each of the following categories, tailored directly to the scale and nature of ${projectName}:
- **Performance**: Latency, page load speeds, response limits under load.
- **Security**: Data protection, encryption in transit and at rest, password policies, compliance.
- **Scalability**: Horizontal/vertical scaling, database limits, caching strategies.
- **Availability**: Target uptime (e.g., 99.9%), backup schedules, disaster recovery.
- **Reliability**: Fault tolerance, retry mechanisms, acceptable error rates.
- **Accessibility**: WCAG compliance, screen reader compatibility, responsive resizing.

---

## 5. User Stories
Generate exactly 10 comprehensive user stories using the strict format:
**As a** [user role],
**I want to** [action or goal],
**So that** [value or benefit].

These stories must cover all main paths of the application (onboarding, core feature, settings, history, and admin tasks).

---

## 6. Database Schema
Generate realistic database tables modeled as standard SQL/relational or Firestore collection patterns, depending on the stack.
For each table/collection, include:
- **Table/Collection Name**
- **Description**
- **Columns/Fields** with explicit types (e.g., VARCHAR, INT, TIMESTAMP, JSON)
- **Primary Key (PK)**
- **Foreign Keys (FK)** with relations (e.g., References Users.id)

Provide at least 4-5 tables to demonstrate a complete system relationship.

At the end of Section 6, generate a clean, highly professional Mermaid.js Entity-Relationship diagram (enclosed in a single "\`\`\`mermaid" code block, using standard "erDiagram" syntax) illustrating the database tables, attributes, primary keys, foreign keys, and their cardinality relationships (e.g. one-to-many, many-to-many, etc.). Ensure it is syntactically valid and easy to visualize.

---

## 7. REST API Endpoints
Generate a comprehensive list of API endpoints mapped as a clear Markdown table. Include at least 8-10 endpoints representing all CRUD, auth, and feature workflows.
Use this markdown table format:
| Method | Endpoint | Description | Request Body / Query Params | Success Response (200/201) |

---

## 8. Recommended Tech Stack
Provide standard, concrete technical recommendations for:
- **Frontend**: Specific framework, router, state management, styling libraries (and why it fits).
- **Backend**: Server runtime, framework, API protocol (e.g., Express REST, NestJS, GraphQL).
- **Database**: Specific storage engine (e.g., PostgreSQL, Firestore, Redis) with justification.
- **Authentication**: JWT, Firebase Auth, Auth0, etc.
- **Deployment**: Cloud hosting platforms (e.g., Cloud Run, Vercel, AWS ECS) and CI/CD pipelines.

Briefly explain the rationale behind each recommendation based on the platform (${platform}) and domain.

---

## 9. Development Roadmap
Break the software delivery lifecycle into four distinct, realistic execution phases:
- **Phase 1**: Foundation & MVP Core (weeks 1-4)
- **Phase 2**: Key Workflows & User Operations (weeks 5-8)
- **Phase 3**: Integrations, Notifications & Advanced Features (weeks 9-12)
- **Phase 4**: Testing, Hardening, Launch, & Handover (weeks 13-16)

Specify concrete milestones and deliverables for each phase.

---

## 10. Future Enhancements
Suggest exactly 5 realistic, innovative future improvements or next-gen features (e.g., AI automation, advanced analytics, native mobile apps, webhooks, multi-tenant white-labeling) that would take ${projectName} to the next level.

---

Remember: Write in high-level, extremely professional technical prose. Do not leave any section empty or copy-pasted. Ensure every detail relates specifically to ${projectName}.`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(chunk.text);
      }
    }

    res.end();
  } catch (error: any) {
    console.error("Error generating SRS:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message || "An error occurred while generating the specification." });
    } else {
      res.write(`\n\n[ERROR: ${error.message || "An error occurred during generation."}]`);
      res.end();
    }
  }
});

// Configure Vite or Static Assets Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SRS Generator Server running on port ${PORT}`);
  });
}

startServer();
