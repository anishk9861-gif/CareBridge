# CareBridge

**CareBridge** is a healthcare website built with **HTML**, **CSS**, and
**JavaScript**. It brings doctor profiles, partner hospitals, medicine
lists, appointment booking, and emergency ambulance help together in one
clean, responsive website that works on phones, tablets, and laptops.

------------------------------------------------------------------------

## What Is CareBridge and Why Is It Useful?

Normally, when someone needs medical help, they have to search across
many places to check doctor fees, see whether a doctor visits at home or
online, find nearby hospitals, and keep track of medicines. CareBridge
makes this simple and clear:

-   **Find and compare doctors easily:** Each doctor card shows their
    name, specialty, years of experience, rating, degrees, past work,
    clinic timings, accepted health plans, consultation modes, and fee
    in ₹.
-   **Pick how you want to meet:** Filter doctors by **All doctors**,
    **Online**, **Home visit**, or **At hospital**. Sort the list by
    **Recommended**, **Rating: High to Low**, **Fee: Low to High**,
    **Fee: High to Low**, **Experience: Most Experienced**, or **Name: A
    to Z**.
-   **Daily health tip and FAQs:** The home page has a **Health Tip of
    the Day** box with previous and next arrows and dots to flip through
    daily wellness tips, plus short health tips and answers to common
    questions.
-   **Search hospitals by city or need:** Search hospitals by name,
    area, PIN code, or service (**Emergency**, **Surgery**, **ICU**,
    **Clinic**). Filter by city and click the map button to view the
    area on Google Maps.
-   **Track medicines and look up generic drugs:** Open a health
    condition (such as viral fever, skin rash, or headache) to see
    suggested medicines and timings. Tick off tablets as you take them;
    your selections are saved in your browser. You can also search or
    filter generic medicines by category, type, or prescription
    requirement.
-   **Book appointments and get emergency help:** Click **Book
    appointment** to open a pop-up where you choose the doctor, visit
    mode, time slot, and your name. A booking confirmation pop-up
    appears afterward. Clicking **Emergency** opens an ambulance request
    pop-up with quick access to **112**.

------------------------------------------------------------------------

## Everything Used to Build CareBridge

### 1. The Three Main Web Languages

-   **HTML (`index.html`) --- The skeleton and content:** Creates all
    the sections/pages (`#home`, `#doctors`, `#hospitals`,
    `#medicines`), search bars, filter tabs, sort dropdown,
    doctor/hospital/medicine cards, FAQs, and pop-up windows.
-   **CSS (`style.css`) --- The look and layout:** Controls colors
    (using the CareBridge purple `#7C5CFC` and medical blue `#0A5FB4`),
    fonts, spacing, card borders, pop-ups, and responsive rules
    (`@media`) so the layout adjusts properly on phones, tablets, and
    desktop screens.
-   **JavaScript (`script.js`) --- The brain that makes things happen:**
    Listens for clicks, typing, and dropdown changes to switch views,
    filter and sort cards, show match counts or "no results" messages,
    switch health tips, expand extra patient reviews, remember login and
    ticked medicines in the browser, and open or close pop-ups.

### 2. Fonts and Built-in Browser Features

-   **Google Fonts (`Sora` and `Nunito`):** Gives headings and the logo
    a clean, modern look (`Sora`) and keeps body text and buttons easy
    to read (`Nunito`).
-   **Browser `localStorage`:** Saves the demo login status/account and
    ticked medicine checkboxes in the browser so they stay even after
    refreshing.
-   **Browser Hash and Web Crypto:** Uses URL hashes (`#doctors`,
    `#hospitals`, `#medicines`) to switch screens smoothly and
    `crypto.subtle` (SHA-256, with a simple fallback hash) in the demo
    login box.

### 3. Developer Tools Used

-   **VS Code:** Used to write and organize the code and run terminal
    commands.
-   **Git and GitHub:** Used to save code snapshots (commits), manage
    branches, and upload or share the project on GitHub.

------------------------------------------------------------------------

## How the Files Are Organized

``` text
carebridge/
├── index.html      # All pages, cards, forms, FAQs, and pop-up windows
├── style.css       # Colors, spacing, responsive mobile/desktop rules, and card styles
├── script.js       # Search, filters, sorting, health tips, checklists, and pop-ups
└── README.md       # Project guide and explanation
```
