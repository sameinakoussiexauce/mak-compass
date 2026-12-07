# Mak Compass

**Campus navigation, alumni mentors, and an AI orientation assistant for first-year students at Makerere University (Kampala, Uganda).**

Built at **Hack Day Makerere** (MLH + Google Developer Group Makerere University, *Powered by Google Gemini*) — December 7, 2026.

---

## The Problem
New students—especially international freshers arriving at Makerere University—often struggle to locate their college buildings, find their lecture rooms, and understand dense administrative terms during orientation week.

## The Solution
**Mak Compass** brings navigation, human support, and AI guidance together in one minimalist, mobile-first web app:
1. **Find My Way:** Select your **Year**, **College**, and **Programme** to get direct Google Maps walking directions to your college building.
2. **Connect with a Mentor:** Match with a verified senior student or alumni mentor from your college via WhatsApp for hands-on campus guidance.
3. **Official Timetables:** Direct access to Makerere University's official timetable portal (`timetable.mak.ac.ug`).
4. **Ask Gemini (Orientation Assistant):** Paste or type confusing orientation speeches or academic terms (e.g., *course unit*, *credit unit*, *AIMS portal*) and get clear, jargon-free explanations and next steps in English or French. Includes an offline demo fallback for reliable campus connectivity.

---

## Tech Stack
* **Frontend:** Semantic HTML5, Vanilla CSS3, Vanilla JavaScript (ES6+), GSAP + ScrollTrigger
* **Backend / Serverless:** Netlify Functions (`netlify/functions/gemini.js`) proxying requests securely to the **Google Gemini API** (`gemini-2.5-flash`)
* **Data:** Structured local JSON (`data/data.json`)

---

## Project Structure
```text
mak-compass/
├── index.html                 # Main single-page application
├── css/
│   └── style.css              # Minimalist deep blue (#1F3FBF) & warm off-white (#F3F1E8) styles
├── js/
│   ├── main.js                # Form logic, Google Maps links, and mentor matching
│   ├── animations.js          # GSAP & ScrollTrigger animations (with prefers-reduced-motion support)
│   └── chat.js                # Ask Gemini chat UI, typing reveal, and offline fallback
├── data/
│   └── data.json              # Makerere colleges, programmes, demo mentors, and offline answers
├── netlify/
│   └── functions/
│       └── gemini.js          # Serverless proxy protecting GEMINI_API_KEY
├── netlify.toml               # Netlify build & functions configuration
└── .gitignore                 # Excludes .env and local build artifacts
