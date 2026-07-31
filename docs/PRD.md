# Product Requirements Document (PRD)

## Project: Visual AI Browser Monitoring Agent

**Version:** 1.0
**Author:** Ayushmaan Kapoor
**Target Role:** Full Stack SDE Intern Assignment
**Platform:** Chrome Extension + Web Dashboard + REST API

---

# 1. Overview

## Product Name

**Visual AI Agent**

## Problem Statement

Users perform hundreds of activities inside the browser every day. Organizations, researchers, or productivity tools may need a secure and permission-based way to monitor browser activity, capture visual context, and generate intelligent summaries.

The Visual AI Agent is a Chrome Extension that captures the active browser tab (with explicit user consent), records browsing metadata, stores it in a backend database, and optionally uses AI to describe what the user is doing.

---

# 2. Goals

Primary Goals

* Monitor browser activity.
* Capture screenshots periodically.
* Track visited websites.
* Store all activity in a database.
* Build a clean REST API.
* Display activity inside a dashboard.

Secondary Goals

* AI-generated activity summaries.
* Search previous activity.
* Filter by website/date.
* Analytics dashboard.

---

# 3. Scope

## In Scope

Chrome Extension, Screenshot Capture, URL Tracking, Backend API, Database, Dashboard, AI Summary, GitHub Repository

## Out of Scope

Cross-browser support, Mobile support, OCR, Employee management, Authentication (optional MVP)

---

# 6. Functional Requirements — Implementation Status

| ID | Requirement | Status |
|----|-------------|--------|
| FR-1 | Install extension | Done (manifest.json) |
| FR-2 | Enable monitoring | Done (popup.js, background.js) |
| FR-3 | Disable monitoring | Done |
| FR-4 | Capture active tab every 5s | Done (chrome.alarms) |
| FR-5 | Collect URL/Title/Timestamp/TabID | Done |
| FR-6 | Send data to backend | Done |
| FR-7 | Accept screenshot uploads | Done (upload.js middleware) |
| FR-8 | Store screenshots | Done (backend/uploads) |
| FR-9 | Save metadata in MongoDB | Done (Activity model) |
| FR-10 | Expose REST APIs | Done |
| FR-11 | Show activity timeline | Done (Dashboard.tsx) |
| FR-12 | Preview screenshots | Done (ActivityCard.tsx) |
| FR-13 | Search by website | Done (SearchBar.tsx) |
| FR-14 | Filter by date | Done (DateFilter.tsx) |
| FR-15 | Delete activity | Done |
| FR-16 | Analyze screenshots (AI) | Done (aiService.js) |
| FR-17 | Store AI description | Done |

See root README.md for setup instructions.
