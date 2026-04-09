/**
 * CENTRALIZED API CONFIGURATION
 * -----------------------------------------------------------------------
 * Set VITE_API_URL in your frontend .env file for each environment:
 *
 *   Local dev   → Leave VITE_API_URL unset (Vite proxy handles /api → localhost:3000)
 *   Vercel      → VITE_API_URL=https://your-backend.railway.app/api
 *   OVHcloud    → VITE_API_URL=https://api.yourdomain.com/api
 *   DigitalOcean→ VITE_API_URL=https://api.yourdomain.com/api
 *
 * NEVER hardcode a platform-specific URL here.
 * -----------------------------------------------------------------------
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
//  ↑ Falls back to '/api' so Vite's dev proxy (vite.config.js) works without an env file

export default API_BASE_URL;
