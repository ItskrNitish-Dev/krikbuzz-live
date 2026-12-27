function canonicalOrigin(input: string, production: boolean) {
  let value = input.trim();
  if (/^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?\/?$/i.test(value))
    value = "https://" + value;
  const url = URL.parse(value);
  if (
    !url ||
    !["https:", "http:"].includes(url.protocol) ||
    (production && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.hostname.includes("*")
  )
    throw new Error(
      "Invalid ORIGIN. Use one HTTPS origin without a path or credentials.",
    );
  return url.origin;
}

export function resolveHosting(vars: NodeJS.ProcessEnv) {
  const railway = vars.RAILWAY_PUBLIC_DOMAIN?.trim();
  const configured = vars.ORIGIN?.trim();
  const production = vars.NODE_ENV === "production";
  const serve = vars.SERVE_CLIENT?.trim().toLowerCase();
  const custom = vars.PUBLIC_ORIGIN?.trim();
  const combined =
    serve === "true" || (!configured && serve !== "false" && !!railway);
  const origin = custom || (combined && railway ? railway : configured);
  if (!origin)
    throw new Error(
      "Missing ORIGIN. Generate a Railway public domain or set ORIGIN to the frontend HTTPS URL.",
    );
  return {
    ORIGIN: canonicalOrigin(origin, production),
    SERVE_CLIENT: serve || (combined ? "true" : "false"),
  };
}
