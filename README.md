# Salam Hack — Behavioral Finance AI System 🚀

Salam Hack is a next-generation "Behavioral Finance Operating System" designed to help users understand the psychological triggers behind their spending. It goes beyond simple budgeting by using AI to analyze patterns, moods, and habits.

---

## 🛠 Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Recharts, Lucide React.
- **Backend**: ASP.NET Core 9 (Web API), Entity Framework Core.
- **Database**: PostgreSQL.
- **AI Engine**: Google Gemini API (1.5 Flash).

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [PostgreSQL](https://www.postgresql.org/)

### 2. Database Setup
1. Create a database named `salamhack_db` in PostgreSQL.
2. The backend will automatically run migrations and seed default categories on the first run.
3. To seed demo data for the user "Ahmed", run the SQL script provided in the `scripts/` folder (if available).

### 3. Backend Setup (ASP.NET Core)
1. Navigate to the `SalamHackApi` directory.
2. Open `appsettings.json`.
3. **Important**: Add your [Gemini API Key](https://aistudio.google.com/app/apikey) in the `ApiKey` field:
   ```json
   "Gemini": {
     "ApiKey": "YOUR_GEMINI_API_KEY_HERE",
     "Model": "gemini-1.5-flash"
   }
   ```
4. Update the `ConnectionStrings:DefaultConnection` with your PostgreSQL credentials.
5. Run the backend:
   ```bash
   dotnet run
   ```
   The API will be available at `http://localhost:5067`.

### 4. Frontend Setup (Next.js)
1. Navigate to the root directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧠 AI Coaching Engine
The AI assistant analyzes your transaction history, weekly spending velocity, and mood tags to provide personalized behavioral coaching. It helps identify patterns like "Stress Spending" or "Routine Reliance" and provides actionable steps to improve financial well-being.

---

## 👥 Demo Account
- **Email**: `ahmed@gmail.com`
- **Password**: `ahmed` (Plain text for demo purposes)

---

## ⚖️ License
MIT License. Built for the Salam Hackathon.
