# Contributions Management System

A full-stack application for managing contributions, featuring a React frontend and a Node.js/Express backend.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT Auth

## Local Development Setup

### 1. Backend Setup
Navigate to the backend directory, install dependencies, and start the local development server.

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory (you can use `.env.example` as a template if available) and add your environment variables (e.g., MongoDB connection URI, JWT secret).

```bash
npm run dev
```
The backend server should now be running (typically on `http://localhost:5000` or whatever port is configured).

### 2. Frontend Setup
In a new terminal window, navigate to the frontend directory, install dependencies, and start the Vite development server.

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory if required, and ensure the API URL points to your local backend server.

```bash
npm run dev
```
The frontend should now be running and accessible via your browser (typically on `http://localhost:5173`).

---

## Deployment Instructions

Both the frontend and backend are pre-configured to be deployed seamlessly on **Vercel** using their respective `vercel.json` files.

### Deploying the Backend
1. Push your project code to a repository on GitHub.
2. Go to your [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New** > **Project**.
3. Import your GitHub repository.
4. **Important**: In the project configuration, edit the **Root Directory** and select `backend`.
5. Under **Framework Preset**, leave it as `Other`.
6. Open the **Environment Variables** section and add all necessary production variables (e.g., `MONGO_URI`, `JWT_SECRET`).
7. Click **Deploy**. Vercel will use the `backend/vercel.json` to deploy the Express application as serverless functions.

### Deploying the Frontend
1. Go back to your [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New** > **Project** again.
2. Import the exact same GitHub repository.
3. In the project configuration, edit the **Root Directory** and select `frontend`.
4. Ensure the **Framework Preset** is set to `Vite` (Vercel usually detects this automatically).
5. Open the **Environment Variables** section and add any required variables for the frontend (e.g., your newly deployed backend API URL, typically something like `VITE_API_URL=https://your-backend-url.vercel.app`).
6. Click **Deploy**. Vercel will use `frontend/vercel.json` to handle React Router rewrites and build the static output.

Once both deployments finish, your full-stack application will be live!
