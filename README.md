# NutriTrack AI

NutriTrack AI is a full-stack, production-ready Recipe & Nutrition Tracker web application. It is engineered with Next.js 15 (App Router), TypeScript, Tailwind CSS, PostgreSQL, Prisma ORM, NextAuth.js, and integrates the Edamam APIs alongside Google Gemini AI.

## 🚀 Key Features

*   **Responsive Dashboard**: Track daily calories, water, macro distribution pie charts (Protein, Carbs, Fat), current weight targets, and BMI statistics.
*   **Edamam Recipe Finder**: Search healthy recipes dynamically, filtered by dietary preferences (Keto, Low Carb, Vegan, Vegetarian, Gluten-Free, Dairy-Free).
*   **Recipe Details**: View comprehensive ingredients lists, detailed micronutrient fact charts, and cooking instruction cards.
*   **Meal & Water Logger**: Record breakfast, lunch, dinner, or snack quantities. Instantly log water volumes.
*   **Gemini AI Personal Advisor**:
    *   *AI suggestions*: Recommends tailored meals based on your remaining daily calorie balance.
    *   *AI Healthy Alternatives*: Submit a food craving (e.g. "french fries") and receive lower-calorie substitutes and preparation blueprints.
*   **Analytics Trends**: Chart calorie consumption history, macro lines, weight progressions, and water intakes over time with interactive Recharts.
*   **Data Portability**: Export meal logs instantly as CSV, or compile layout-optimized printable PDF reports.
*   **Modern Design**: Styled with a dark-accented glassmorphic theme, custom loaders, and micro-animations.

---

## 🛠️ Technology Stack

*   **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, Recharts, Zod + React Hook Form.
*   **Backend**: Next.js Server Actions, Route Handlers (API Routes), NextAuth.js (JWT Sessions, Credentials authentication).
*   **Database & ORM**: PostgreSQL, Prisma ORM v6.

---

## ⚙️ Environment Configuration

Create a `.env` file in the root of the project by copying `.env.example`:

```bash
cp .env.example .env
```

Define the following environment variables:

```env
# Next.js Server URL (for NextAuth)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your_nextauth_jwt_secret_key" # Run 'openssl rand -base64 32' to generate

# Database Connections (Neon PostgreSQL or local)
DATABASE_URL="postgresql://user:password@hostname:port/dbname?sslmode=require"
DIRECT_URL="postgresql://user:password@hostname:port/dbname?sslmode=require"

# Edamam Recipe Search & Nutrition APIs
EDAMAM_APP_ID="your_edamam_app_id"
EDAMAM_APP_KEY="your_edamam_app_key"

# Google Gemini API Key
GEMINI_API_KEY="your_google_gemini_api_key"
```

> **Note**: Both **Edamam** and **Gemini** have high-fidelity fallback mocks implemented. If you run the project without adding their API keys, the application will automatically serve local catalogs and mock responses so you can preview all functionalities without registration.

---

## 📦 Getting Started

### 1. Install Dependencies

Install required node modules using `--legacy-peer-deps` (required for React 19 / Recharts peer dependency resolution):

```bash
npm install --legacy-peer-deps
```

### 2. Database Migrations

Run database migrations to generate database assets:

```bash
npx prisma db push
```

#### 💡 Fast Preview (SQLite Fallback)
If you don't have a PostgreSQL database available immediately, you can quickly preview the app by changing the datasource provider in `prisma/schema.prisma` to `sqlite`:

```prisma
// prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}
```
Then run `npx prisma db push` to generate a local SQLite database file instantly!

### 3. Launch Development Server

Start the local hot-reloading server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🧪 Seeding Demo User (Optional)

To easily log in and test with mock logs:
1. Register a new account via the **Sign Up** page.
2. Log in and navigate to the **Profile** tab to customize goals.
3. Log meals in **Meal Logger** and watch charts update immediately!
