# SDG 13: Daily Carbon Footprint Tracker

A full-stack web application built to support **United Nations Sustainable Development Goal 13 (Climate Action)**. It enables individuals to log their daily commute, household electricity usage, and diet, automatically calculates their daily carbon emissions, visualizes their impact, and provides targeted reduction tips.

## Key Features

- **User Authentication:** Secure registration and login powered by `bcryptjs` password hashing and `express-session`.
- **Daily Activity Logging (CRUD):** Log daily transport distance & mode, electricity consumption (kWh), and diet type with server-side validation and automatic CO2 calculation.
- **Interactive Data Dashboard:** View total CO2 emissions, a category-wise breakdown, a **Chart.js** doughnut chart, and a full activity history table with delete functionality.
- **Actionable Climate Tips:** Dynamic backend logic identifies the user's highest-emitting category and displays personalized tips to help lower their footprint.
- **Modern Responsive UI:** Glassmorphic interface with Bootstrap 5, Light/Dark mode toggle (persisted via `localStorage`), and mobile-friendly layouts.

## Tech Stack

- **Frontend:** EJS Templates, HTML5, CSS3 (Glassmorphism), Bootstrap 5, Chart.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication & Security:** `express-session`, `bcryptjs`, `dotenv`

## Emission Factors & Scientific Sources

All carbon calculations are performed on the backend using established scientific and governmental benchmarks:

| Category | Metric | Emission Factor | Source |
| :--- | :--- | :--- | :--- |
| **Commute** | Car / Bus / Train / Walk-Bike | `0.21` / `0.089` / `0.041` / `0` kg CO2/km | UK Government (DEFRA / DESNZ) |
| **Electricity** | Household Grid Power | `0.675` kg CO2/kWh | Central Electricity Authority (CEA), India (FY 2025–26) |
| **Diet** | Meat-heavy / Mixed / Vegetarian / Vegan | `7.19` / `5.63` / `3.81` / `2.89` kg CO2/day | Scarborough et al. (2014), Oxford University |

## Folder Structure

```text
sdg13-carbon-tracker/
├── middleware/
│   └── auth.js          # Session authentication guard
├── models/
│   ├── Entry.js         # Daily carbon log schema
│   └── User.js          # User account schema
├── public/
│   └── css/
│       └── style.css    # Custom glassmorphic & dark mode styles
├── routes/
│   ├── auth.js          # Register, login, and logout routes
│   └── tracker.js       # Dashboard, log form, and delete routes
├── utils/
│   └── carbon.js        # Emission factors, CO2 math, and tip generator
├── views/
│   ├── partials/        # Reusable header and footer templates
│   ├── dashboard.ejs    # Main analytics dashboard & history table
│   ├── log.ejs          # Daily activity input form
│   ├── login.ejs        # Login page
│   └── register.ejs     # Registration page
├── .gitignore
├── package.json
└── server.js            # Express app entry point
```

## Local Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas URI

### Steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/Omgoupale23/sdg13-carbon-tracker.git
   cd sdg13-carbon-tracker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory and add:
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/carbon_tracker
   SESSION_SECRET=your_secret_key_here
   ```

4. **Start the server:**
   ```bash
   node server.js
   ```

5. **Open the app:**
   Visit `http://localhost:3000` in your browser.

## Future Scope
- Monthly and weekly trend line charts to track long-term emission reductions.
- Region-specific electricity grid factors based on user location.
- Exportable monthly sustainability reports (PDF/CSV) and goal-setting badges.