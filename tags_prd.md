# Platform PRD (Draft)

## Overview
This document outlines the core concepts and structure of the platform.  
At a high level, the platform consists of:
- **Users** (the people interacting with the platform)
- **Quizzes** (main resource, may be renamed in the future)
- **Workspaces** (org-level scope, i.e., clients)

The platform is designed to be **configurable and flexible**, so it can serve a diverse set of clients and use cases.

---

## Core Concepts

### 1. Users
- Primary actors in the platform.  
- Users belong to a **workspace**.  
- Users can be organized into **groups** for management purposes.  
- Users can be tagged with different **tags** (e.g., class, section, country, learning objective).  

### 2. Workspaces
- A **workspace** = one client (e.g., “Jagrut”).  
- All configuration, users, groups, and resources are scoped to a workspace.  
- Workspaces allow multi-tenant support.  
- Admins manage their workspace:  
  - Define groups  
  - Define tags & tag types  
  - Invite/manage users  

### 3. Quizzes (Main Resource)
- Current primary resource.  
- All quizzes are scoped to a workspace.  
- Users within a workspace interact with quizzes.  
- Name may change in the future if a more generic abstraction is required.

---

## User Management

### Groups
- Similar to **Google G Suite groups**.  
- Generic concept: not tied to “classes” specifically.  
- Enables more flexibility across diverse clients.  
- Can later be defaulted to “classrooms” if most clients adopt that model.  

### Tags & Tag Types
- **Tags**: Labels that can be applied to users (and possibly resources).  
- **Tag Types**: Categories of tags (e.g., `Class`, `Section`, `Learning Objective`, `Country`).  
- Filters in the UI are grouped by tag type for clarity.  
- Fully configurable:  
  - Different clients can define their own tag types.  
  - Supports filtering and segmentation based on business needs.  

---

## Configurability & Implementation Notes
- The system is built to be **highly configurable**.  
- Tag and group systems allow clients to define their own hierarchy and segmentation.  
- Boilerplate-heavy implementations (like tagging systems, dynamic filters, group management) will be handled efficiently using modern dev tools (e.g., Cursor + LLM support).  
- This ensures:  
  - Faster development cycles  
  - More generic, reusable abstractions  
  - Broader client fit without being locked into a single domain model  

---

## Summary
- **Users** are scoped to a **workspace** (client).  
- **Groups** and **Tags** provide flexible user management.  
- **Quizzes** are the main resource today, but system design is generic enough to accommodate future resources.  
- **Configurability** is a first-class principle, enabling adoption across diverse clients.  
