# Antiphase Technologies & Antiphase Studios

Welcome to the official repository for **Antiphase**, a dual-engine agency bridging the gap between state-of-the-art artificial intelligence engineering and premium creative production.

## 🌐 Overview

Antiphase is composed of two primary divisions:
- **Antiphase Technologies:** Focused on building custom AI-powered software, intelligent business automation systems, and scalable digital infrastructure.
- **Antiphase Studios:** Focused on brand strategy, social media management, AI visual production, and commercial media production.

## 🏗️ Architecture & Tech Stack

This project is the public-facing landing site for the agency. It is built with a focus on extreme performance, sleek design, and uncompromising security.

- **Frontend:** Pure HTML5, CSS3 (Custom Design System with CSS Variables), and Vanilla JavaScript (ES6+).
- **Design Methodology:** A strict, minimalist, black-and-white aesthetic designed to look "state-of-the-art" without relying on bloated frameworks like Tailwind or Bootstrap.
- **Form Handling:** Secure, serverless form submissions powered by [Formspree](https://formspree.io/).
- **Architecture:** Zero-backend static architecture (JAMstack approach) for instant load times and zero server-side attack surface.

## 🔒 Security Posture

As a technology-first agency, security is built into the foundation:
- **Zero-Backend Attack Surface:** No databases to SQL inject, no servers to DDoS.
- **Strict Content-Security-Policy (CSP):** Enforced across all HTML pages to prevent Cross-Site Scripting (XSS). Scripts and styles are strictly whitelisted to `'self'` and trusted CDNs (Google Fonts).
- **No API Key Leakage:** Client-side JavaScript is completely free of hardcoded tokens, secrets, or API keys.

## 🚀 Getting Started

Since this is a static site with no build step or node dependencies, running it locally is incredibly simple.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/antiphase.git
   ```
2. **Serve locally:**
   You can use any local web server to run the project. For example, using Python:
   ```bash
   python3 -m http.server 8000
   ```
3. **View in browser:**
   Open `http://localhost:8000` to view the site.

## 📁 Directory Structure

```text
├── index.html          # Main Landing Page
├── studio.html         # Antiphase Studios Page
├── feedback.html       # Client Reviews & Testimonials
├── contact.html        # Lead Generation & Contact Form
├── ai.html             # AI Assistant Landing Page (Coming Soon)
├── css/
│   ├── tokens.css      # Core design system tokens (colors, spacing, typography)
│   ├── global.css      # Reset and baseline element styles
│   ├── components.css  # Reusable UI components (buttons, nav, cards)
│   └── *.css           # Page-specific styles
├── js/                 
│   ├── nav.js          # Sidebar menu logic
│   ├── animations.js   # Scroll reveals and hover-prefetching
│   └── *.js            # Page-specific logic
└── media/              # Images, icons, and video assets
```

## 📜 License

All rights reserved. This codebase is the proprietary property of Antiphase Technologies and may not be copied, reproduced, or distributed without explicit permission.
