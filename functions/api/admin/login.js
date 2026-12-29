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

export async function onRequestPost({ request, env }) {
  try {
    if (!env.ADMIN_PASSWORD || !env.ADMIN_SECRET) {
      return Response.json(
        { success: false, error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const body = await request.json();

    if (body.password !== env.ADMIN_PASSWORD) {
      return Response.json(
        { success: false, error: "Incorrect password" },
        { status: 401 }
      );
    }

    const payload = btoa(JSON.stringify({
      exp: Date.now() + 8 * 60 * 60 * 1000
    }));

    const token = payload + "." + await sign(payload, env.ADMIN_SECRET);

    return Response.json(
      { success: true, message: "Login successful" },
      {
        headers: {
          "Set-Cookie": `pn_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`
        }
      }
    );
  } catch {
    return Response.json(
      { success: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}
