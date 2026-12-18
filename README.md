# CertVault — Certificate & Achievement Logger

A lightweight, client-side web application for logging workshops, hackathons, certifications, and awards — complete with an auto-generated **LinkedIn Post Generator**.

Built for Skill Development Lab with zero external backend dependencies. All data is persisted in `localStorage` and can be exported or imported as JSON.

## Features
- **Achievement CRUD:** Add, edit, and delete certifications, hackathons, workshops, and awards.
- **Certificate Image Previews:** Attach certificate screenshots stored locally via Base64 data URLs.
- **Auto-Generated LinkedIn Posts:** Instantly generate announcement posts in three tones (*Professional*, *Storytelling*, *Short & Punchy*) with shuffled opening hooks, auto-formatted hashtags, and a live 3,000-character counter.
- **Live Search & Filtering:** Filter by category or search across titles, issuers, skills, and takeaways.
- **Stats Dashboard:** Real-time breakdown of logged achievements.
- **JSON Backup:** Export and import your entire achievement history in one click.

## Tech Stack
- HTML5
- CSS3 (Responsive grid, glassmorphism, dark theme)
- Vanilla JavaScript (ES6+, `localStorage`, Clipboard API, FileReader API)

## Getting Started
1. Clone the repository:
   ```bash
   git clone [https://github.com/YOUR_USERNAME/cert-achievement-logger.git](https://github.com/YOUR_USERNAME/cert-achievement-logger.git)
