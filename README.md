# Weather Activity Ranker

A full-stack web application designed to evaluate and rank how desirable a city will be to visit over the next 7 days based on various activities (Skiing, Surfing, Outdoor Sightseeing, Indoor Sightseeing). Weather data is sourced from Open-Meteo.

## Architecture Overview

The system is separated into a Node.js backend graphQL API and a React frontend.

### Backend (Node.js, Express, Apollo GraphQL)
- **Technical Choices:** I chose Apollo Server and GraphQL to structure the data fetching cleanly and cleanly abstract the third-party integrations (Open-Meteo) from the client. TypeScript enforces structural boundaries, especially around the core activity scoring models.
- **Microservice Design:** The API routing, data-fetching (`meteo.service`), and domain logic (`scoring.service`) are strongly decoupled to simplify testing and scale independently.

### Frontend (React, Vite, Tailwind CSS, Shadcn UI)
- **Technical Choices:** Vite provides a fast development environment for React. Tailwind CSS combined with Shadcn UI radically speeds up building accessible, highly responsive, and beautiful custom interface components. Apollo Client cleanly manages the GraphQL state.

## How AI Assisted the Process

AI was used to:
1. **Accelerate Documentation and Planning:** Synthesizing the provided requirements into a well-defined `implementation_plan.md` artifact.
2. **Rapid Prototyping and Code Generation:** Bootstrapping the Node/Express backend scaffolding and producing boilerplate queries, TS interfaces, and component structures in the React app.
3. **Drafting Domain Rules:** Providing baseline heuristic algorithms for the `scoring.service.ts` logic based on basic meteorological factors (e.g. matching snowfall to Skiing scores).
4. **Troubleshooting:** Navigating complex tooling mismatches (Apollo Server CJS vs Node16 module resolution errors, Shadcn and Tailwind v3/v4 compatibility issues) iteratively.

### Omissions
- **End-to-End & Integration Testing:** While unit tests were added for the core scoring heuristics (`scoring.service.ts`), a robust test suite spanning API integration layers and the React Frontend was omitted.
- **Error Handling Depth:** The frontend displays simple generic error alerts upon GraphQL failures or city lookup faults. It does not provide rich error telemetry or granular HTTP debugging.
- **Complex UI Polish:** The frontend relies on robust but minimally tailored utilities. Advanced data visualization (like charts describing precisely *why* an activity scores poorly) is omitted.
- **Caching & Rate Limiting:** Direct repeated queries to the Backend will subsequently trigger repeated un-cached queries to the Open-Meteo API.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm or yarn

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd collinson-challenge
```

### 2. Setup identifying folders
The project is divided into two parts: `frontend` and `backend`. You will need to install dependencies and run both concurrently for the app to function.

#### 🔧 Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory if you need to override the default port (optional). By default it runs on `http://localhost:4000`.
4. Start the development server:
   ```bash
   npm run dev
   ```
   The backend GraphQL server will start at `http://localhost:4000/graphql`.

#### 💻 Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will be accessible at `http://localhost:5173`.

### 3. Usage
- Open your browser and navigate to `http://localhost:5173`.
- In the search bar, type the name of a city (e.g., "London", "Tokyo", "Moscou").
- View the 7-day forecast specifically broken down into suitability scores across four key activities: Skiing, Surfing, Outdoor Sightseeing, and Indoor Sightseeing.

## 🧪 Testing
The backend has a suite of unit tests for the core business logic (the activity scoring).
To run the backend tests:
```bash
cd backend
npm run test
```

## 📦 Deployment considerations
When deploying this repository:
- **Backend:** Ensure `NODE_OPTIONS=--dns-result-order=ipv4first` is active in your environment variables to avoid `fetch`/DNS issues with outgoing Open-Meteo API calls depending on your provider's IPv6 configuration.
- **Frontend:** Build the frontend using `npm run build` from the `frontend` folder, and serve the `dist` contents statically using your provider of choice (e.g. Vercel, Netlify). Make sure the `VITE_API_URL` environment variable points to your deployed backend URL.

