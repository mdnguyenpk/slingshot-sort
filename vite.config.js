import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Dev-only stand-in for api/machines.js (the Vercel serverless function used
// in production). Lets `npm run dev` proxy Pinball Map locally without
// needing `vercel dev` / a Vercel login.
function pinballMapDevProxy(env) {
  return {
    name: "pinball-map-dev-proxy",
    configureServer(server) {
      server.middlewares.use("/api/machines", async (req, res) => {
        const locationId = new URL(req.url, "http://localhost").searchParams.get("locationId");
        if (!locationId) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "locationId is required" }));
          return;
        }

        const token = env.PINBALLMAP_API_TOKEN;
        if (!token) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "PINBALLMAP_API_TOKEN is not configured" }));
          return;
        }

        const upstream = await fetch(
          `https://pinballmap.com/api/v1/locations/${encodeURIComponent(locationId)}/machine_details.json?api_token=${token}`
        );
        const data = await upstream.text();
        res.statusCode = upstream.status;
        res.setHeader("Content-Type", "application/json");
        res.end(data);
      });
    },
  };
}

// Dev-only stand-in for api/matchplay/[...path].js.
function matchplayDevProxy(env) {
  return {
    name: "matchplay-dev-proxy",
    configureServer(server) {
      server.middlewares.use("/api/matchplay", async (req, res) => {
        const token = env.MATCHPLAY_API_TOKEN;
        if (!token) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "MATCHPLAY_API_TOKEN is not configured" }));
          return;
        }

        const path = req.url.split("?")[0].replace(/^\/+/, "");
        const search = new URL(req.url, "http://localhost").search;
        const upstream = await fetch(`https://app.matchplay.events/api/${path}${search}`, {
          headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        });
        const data = await upstream.text();
        res.statusCode = upstream.status;
        res.setHeader("Content-Type", "application/json");
        res.end(data);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), pinballMapDevProxy(env), matchplayDevProxy(env)],
  };
});
