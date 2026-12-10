# CareBridge

**Connecting people to better healthcare — online, at home, and at the hospital.**

## What is CareBridge? 

**CareBridge** is a simple, all-in-one healthcare website designed to act as a **bridge between patients and the right medical care**.

Many people don't know which specialist to visit when they feel unwell, how much a consultation will cost, or which nearby hospital has an ICU or emergency ward. CareBridge solves this by bringing everything into one easy-to-use place:

* **Not sure which doctor to see?** Describe your symptoms to **BridgeBot AI**, and it guides you to the right type of specialist.

* **Want to compare doctors?** Browse verified specialists, see their fees upfront, and choose whether to meet **online**, **at home**, or **at a hospital**.

* **Need a hospital or medicine info?** Find partner hospitals by city with Google Maps directions, track your daily medicines with a checklist, or look up generic medicines.

* **Facing an emergency?** Request an ambulance or call **112** in one tap.

### Who is it useful for?

* **Patients & families** looking for quick, transparent healthcare guidance without making dozens of phone calls.

* **Elderly patients or parents with young children** who need home-visit doctors or simple medicine checklists.

* **Students & developers** demonstrating a modern, responsive healthcare web app with live AI integration and zero backend setup.

## Key Features

* **Single-Page Navigation:** Smooth hash-based routing (`#home`, `#doctors`, `#hospitals`, `#medicines`, `#bridgebot`) with hover mega-menus on desktop and a scrollable navigation bar on mobile.

* **Find Doctors:**

  * Filter specialists by consultation mode (**All**, **Online**, **Home visit**, **At hospital**).

  * Search by doctor name, specialty, or everyday symptoms (e.g., *fever*, *chest pain*, *skin rash*, *headache*).

  * Pre-selected doctor booking directly from any doctor card.

* **Partner Hospitals:**

  * Filter hospitals by city (New Delhi, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad, Pune) or search by name, area, PIN code, or service (Emergency, ICU, Surgery, Clinic).

  * One-click Google Maps directions.

* **Medicines & Generic Finder:**

  * Interactive condition-based medicine checklists saved automatically in your browser (`localStorage`).

  * Generic medicine finder with search and filters for **Category**, **Type**, and **Prescription status**.

* **BridgeBot AI (Care Assistant):**

  * Conversational symptom helper that suggests the right specialty, displays matching doctors, and flags emergencies.

  * Works offline or without API keys in **Basic mode** (keyword matching).

* **Appointment Booking & Emergency Modals:**

  * Interactive appointment booking form with validation and confirmation summary.

  * 24/7 Emergency ambulance request modal and direct `112` call links.

* **Demo Authentication:**

  * Local browser-based account creation and login (`localStorage` + SHA-256 password hashing via Web Crypto API).

* **Fully Responsive:** Works smoothly across desktop, tablet, and mobile screens.

## How We Implemented the AI (BridgeBot)

One-line summary: **"The AI decides WHAT kind of doctor you need. Our code decides WHO."**

BridgeBot runs directly in the browser using JavaScript's `fetch()` API—no custom backend server is required. Here is how it works step by step:

1. **User describes symptoms:** You type how you feel (for example, *"I have a skin rash that itches"*) and click **Send**.

2. **System instructions are attached:** Before sending your message, `script.js` adds a set of rules telling the AI:

   * Act as BridgeBot, a friendly care assistant (never diagnose or prescribe doses).

   * Keep replies short and simple.

   * Pick a specialty strictly from the list of specialties read live from our **Doctors** page.

   * Flag life-threatening symptoms (like chest pain or trouble breathing) as an emergency.

   * Reply strictly in structured **JSON** format: `{"reply": "...", "specialty": "...", "emergency": false}`.

3. **AI processes the chat:** The conversation history is sent to **Groq** (our primary AI service, chosen because it is fast and free). If Groq is unavailable, it automatically tries **Google Gemini** (optional backup).

4. **Smart doctor matching:** Our JavaScript reads the AI's JSON answer, displays the friendly reply, searches our Doctors page for that exact specialty, and shows the **top 2 highest-rated doctors** as interactive cards with **Book appointment** and **View profile** buttons.

5. **Emergency handling:** If the AI returns `"emergency": true`, BridgeBot immediately displays **Call 112** and **Request ambulance** buttons instead.

6. **Automatic fallback (Basic Mode):** If there is no internet, no API key, or all AI models are busy, BridgeBot automatically switches to **Basic mode**, matching your words against a built-in symptoms dictionary so the chat never breaks.

## How We Implement & Use the API Key

All AI settings and keys are kept separate in a single file: **`config.js`**.

### How the code uses the key

1. `index.html` loads `config.js` **before** `script.js`.

2. `config.js` defines global variables: `GROQ_KEY`, `GROQ_MODELS`, `GEMINI_KEY`, and `GEMINI_MODELS`.

3. When you send a message in BridgeBot, `script.js` reads `GROQ_KEY` and sends it securely in the HTTP request header:

   * **Groq:** `Authorization: Bearer <GROQ_KEY>` to `https://api.groq.com/openai/v1/chat/completions`

   * **Gemini (backup):** `x-goog-api-key: <GEMINI_KEY>` to Google's Generative Language API.

4. **Model rotation for free limits:** `config.js` stores a *list* of models (`GROQ_MODELS`). Each model has its own free daily limit. If one model is busy (`503`) or reaches its limit (`429`), `script.js` automatically tries the next model in the list and remembers whichever one worked.

### How to Set Up Your Own API Key (2 Minutes)

1. Go to [console.groq.com](https://console.groq.com) and sign in with Google or GitHub.

2. Click **API Keys** → **Create API Key** and copy the key (it starts with `gsk_`).

3. Open `config.js` and paste your key between the quotes:

   ```
   var GROQ_KEY = 'gsk_your_actual_key_here';
   
   ```

4. *(Optional)* To add a Google Gemini backup key from [aistudio.google.com](https://aistudio.google.com):

   ```
   var GEMINI_KEY = 'your_gemini_key_here';
   
   ```

5. Save `config.js` and refresh `index.html`. The badge at the top of BridgeBot will change from **Basic mode** to **AI connected (Groq)**.

> **Important Security Note:** Because CareBridge is a frontend-only demo with no backend server, any key placed in `config.js` can be viewed in the browser. This is fine for local college demos, **but never upload `config.js` with a real API key to a public GitHub repository.** In a real production app, API keys should always be stored on a secure backend server.

## Project Structure

```
carebridge/
├── index.html          # Page structure, sections, cards, and modals
├── style.css           # Responsive styling, themes, and animations
├── script.js           # Routing, search, filters, login, modals, and BridgeBot AI
├── config.js           # API keys and model lists for BridgeBot AI
├── HOW_TO_EXPLAIN.txt  # Plain-English walkthrough for demos and presentations
└── README.md           # Project documentation

```

## Getting Started

CareBridge requires **no build tools, installations, or backend server**.

1. Download or clone the project folder and keep all files together.

2. Double-click `index.html` to open it in any modern web browser (Chrome, Edge, Firefox, Safari).

## Demo Disclaimers

* **Sample Data:** All doctors, hospitals, fees, and patient reviews are sample data for demonstration purposes.

* **Not Medical Advice:** BridgeBot AI and the Medicines section are for informational and educational demo purposes only and do not provide real medical diagnoses or prescriptions.

* **Local Storage Only:** Demo accounts, booked appointments, and medicine checklists are stored locally in your browser and are not sent to any server.

## Tech Stack

* **HTML5** — Semantic markup, native `<details>` accordions, accessible forms

* **CSS3** — CSS Custom Properties, Grid, Flexbox, responsive media queries

* **Vanilla JavaScript** — Fetch API, Web Crypto API, `localStorage`

* **AI APIs** — Groq API (primary) & Google Gemini API (optional backup)

* **Fonts** — Google Fonts (`Sora` & `Nunito`)