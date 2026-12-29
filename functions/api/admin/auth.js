async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value)
  );

  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function verifyAdmin(request, env) {
  try {
    const cookie = request.headers.get("Cookie") || "";
    const match = cookie.match(/(?:^|;\s*)pn_admin=([^;]+)/);

    if (!match || !env.ADMIN_SECRET) return false;

    const [payload, signature] = match[1].split(".");
    if (!payload || !signature) return false;

    const expected = await sign(payload, env.ADMIN_SECRET);

    if (signature !== expected) return false;

    const data = JSON.parse(atob(
      payload.replace(/-/g, "+").replace(/_/g, "/")
    ));

    return Number.isFinite(data.exp) && data.exp > Date.now();
  } catch {
    return false;
  }
}
