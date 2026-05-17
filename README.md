# CommunityAid NYC

A full-stack web app that helps New Yorkers find free meals, shelters, clinics, clothing drives, donation centers, and free community events across the five boroughs.

Capstone project for **CISC 4900 — Independent Study**, Brooklyn College (CUNY), Summer 2026.

## Why

Resources for people in need are scattered across dozens of city websites, nonprofit pages, and PDFs. CommunityAid NYC pulls a curated set into one searchable, filterable directory — and lets community members submit new resources for an admin to review.

## Stack

- **Frontend:** React (Vite)
- **Backend:** Spring Boot (Java)
- **Database:** PostgreSQL
- **Architecture:** Monorepo (`/frontend` + `/backend`)

## MVP features

1. Browse a combined list of resources and events
2. Filter by category, borough, and ZIP code
3. Detail page for each resource
4. Public submit-a-resource form (submissions enter a pending state)
5. Admin dashboard for approving or rejecting submissions
6. Responsive design

## Stretch goals (post-MVP)

- User accounts with saved bookmarks
- Map view with Leaflet
- Smart ranking / relevance logic
- "Near me" geolocation
- NYC Open Data API integration for live resource feeds

## Project structure

```
communityaid-nyc/
├── frontend/      # React app (created during scaffolding)
├── backend/       # Spring Boot app (created during scaffolding)
├── README.md
├── LICENSE
└── .gitignore
```

## Running locally

_To be filled in once the frontend and backend are scaffolded._

## Course context

- **Course:** CISC 4900 — Independent and Group Studies
- **Institution:** Brooklyn College, CUNY
- **Term:** Summer 2026 Session 1 (June 1 – July 7, 2026)
- **Student:** Abir Saif

## License

[MIT](LICENSE)
