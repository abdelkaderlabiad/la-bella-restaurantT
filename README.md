# La Bella Restaurant — Full-Stack Web Application

A full-stack restaurant ordering, table reservation, and catalog management web application built for the **3rd Year Computer Science — Web Development (`ING3 SI`)** project at the **University of Laghouat** (2026/2027).

**Live Repository:** `https://github.com/abdelkaderlabiad/la-bella-restaurant`

---

## Table of Contents
1. [Project Description](#project-description)
2. [Key Features](#key-features)
3. [Technologies Used](#technologies-used)
4. [System Architecture & Database Schema](#system-architecture--database-schema)
5. [Project Structure](#project-structure)
6. [Setup & Execution Instructions](#setup--execution-instructions)
7. [API Endpoints Overview](#api-endpoints-overview)
8. [Team Members](#team-members)

---

## Project Description

**La Bella Restaurant** digitizes the dining, ordering, and table reservation workflow into a fast, responsive web platform. Traditional paper menus and phone-only ordering often lead to outdated prices and miscalculated delivery fees. This application solves those issues by providing customers with an interactive, multilingual menu powered by a **Node.js / Express** back-end and a persistent **SQLite** database.

---

## Key Features

- **Responsive Liquid Glass UI:** Mobile-first design with smooth transitions and instant switching between **Light Mode** and **Dark Mode**.
- **Interactive Menu & Filtering:** Browse Meals and Drinks with live search, category filtering, and detailed dish previews.
- **Shopping Cart & Promo Codes:** Add/remove items, adjust quantities, and apply percentage or fixed-amount promotional discounts.
- **GPS Delivery Fee Calculator:** Uses the Browser Geolocation API and the **Haversine distance formula** to compute the exact distance from the restaurant and calculate delivery fees automatically (includes a fallback zone selector if GPS permissions are disabled).
- **One-Click WhatsApp Integration:** Formats complete delivery orders and table reservation requests cleanly for instant dispatch via WhatsApp.
- **Trilingual Support (EN / FR / AR):** Full localization across English, French, and Arabic, including automatic Right-to-Left (`RTL`) layout mirroring.
- **Persistent Back-End Storage:** All menu data, promotional rules, social links, and operational settings are stored in SQLite (`database.sqlite`) and served via a RESTful API.

---

## Technologies Used

### Front-End
- **HTML5 & CSS3:** Semantic markup, CSS Custom Variables, Flexbox/Grid responsive layouts, and Liquid Glass styling.
- **Vanilla JavaScript (ES6+):** Asynchronous `fetch()` API synchronization, cart state management, dynamic DOM rendering, and localization engine.
- **Browser Geolocation API:** Real-time distance calculation for delivery estimation.

### Back-End
- **Node.js & Express.js:** Lightweight RESTful API server and static file host.
- **SQLite (`sql.js`):** WebAssembly SQLite engine with automatic disk persistence in `database.sqlite` (zero native compilation issues across Windows, macOS, and Linux).
- **Security & Utilities:** `jsonwebtoken` (JWT) for protected API operations, `multer` for media uploads, `dotenv` for environment variables, and `cors`.

---

## System Architecture & Database Schema

The application follows a **Client–Server Architecture**:
1. **Client (`public/index.html`):** Fetches live restaurant data on load, handles interactive UI logic, and dispatches asynchronous HTTP requests to the back-end.
2. **Server (`server.js`):** Exposes `/api/*` REST endpoints, validates requests, serves static assets, and executes SQL queries.
3. **Database (`database.sqlite`):** Normalized relational schema consisting of:
   - `products` — Meals and drinks catalog (name, category, price, description, image, availability).
   - `promos` — Discount codes and rules (percentage or fixed-value).
   - `socials` — Dynamic social media links displayed in the footer/menu.
   - `settings` — Key-value operational configurations (opening hours, GPS coordinates, base delivery rates, contact info).

---

## Project Structure

```text
la-bella-restaurant/
├── public/
│   └── index.html          # Consolidated front-end (UI, styling, client JS & API sync)
├── server.js               # Express server, SQLite integration, and REST API routes
├── database.sqlite         # Persistent SQLite database file
├── package.json            # Project metadata, scripts, and dependencies
├── package-lock.json       # Exact dependency lockfile
├── .env                    # Environment variables (PORT, etc.)
├── .gitignore              # Excludes node_modules and temporary files
└── README.md               # Project documentation
