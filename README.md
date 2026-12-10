# La Bella Restaurant — Full-Stack Web Application

A full-stack restaurant ordering, table reservation, and management platform built for the **3rd Year Web Development (ING3 SI)** project at the **University of Laghouat**.

## Project Description
**La Bella Restaurant** digitizes the dining and ordering workflow for both customers and restaurant administrators:
- **Customer Experience:** Responsive Liquid Glass UI (Light/Dark modes), interactive Meals & Drinks menu with search/category filtering, shopping cart with promo code discounts, GPS-powered delivery fee calculation (Haversine formula with fallback zone selection), and one-click WhatsApp order/reservation dispatch. Supports **English, French, and Arabic (RTL)**.
- **Admin Dashboard:** Password-protected panel (`JWT` authentication) enabling full CRUD management over menu items (including image uploads), promo codes, social links, opening hours, restaurant coordinates, and delivery pricing.

## Technologies Used
- **Front-End:** HTML5, CSS3 (Custom Variables & Responsive Grid/Flexbox), Vanilla JavaScript (ES6+), Browser Geolocation API.
- **Back-End:** Node.js, Express.js.
- **Database:** SQLite (`sql.js` WebAssembly engine with persistent disk storage in `database.sqlite`).
- **Security & Utilities:** JSON Web Tokens (`jsonwebtoken`) for admin authentication, `dotenv` for environment configuration, `cors`.

## Setup & Execution Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended) and `npm` installed.

### 2. Clone the Repository
```bash
git clone [https://github.com/abdelkaderlabiad/la-bella-restaurant.git](https://github.com/abdelkaderlabiad/la-bella-restaurant.git)
cd la-bella-restaurant
