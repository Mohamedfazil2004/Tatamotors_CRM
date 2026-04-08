/**
 * CENTRALIZED API CONFIGURATION
 * 
 * The frontend is on Vercel. The backend is on Railway.
 * We hardcode the Railway URL as a fallback to guarantee it ALWAYS works.
 */
const RAILWAY_URL = "https://tatacrm-production.up.railway.app/api";

const API_BASE_URL = import.meta.env.VITE_API_URL || RAILWAY_URL;

export default API_BASE_URL;
