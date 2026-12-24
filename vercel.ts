import type { VercelConfig } from "@vercel/config/v1";

// REST stays on the frontend origin, so refresh cookies work without third-party cookies.
export function frontendConfig(value?: string): VercelConfig {
  if (!value)
    throw new Error(
      "Set VITE_RAILWAY_ORIGIN to your public Railway HTTPS origin",
    );
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error(
      "VITE_RAILWAY_ORIGIN must be an HTTPS origin with no path or credentials",
    );
  return {
    framework: null,
    installCommand: "npm ci --include=dev",
    buildCommand: "npm run build",
    outputDirectory: "client/dist",
    rewrites: [
      { source: "/api/:path*", destination: url.origin + "/api/:path*" },
      { source: "/(.*)", destination: "/index.html" },
    ],
    headers: [
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ],
  };
}

export const config = frontendConfig(process.env.VITE_RAILWAY_ORIGIN);
