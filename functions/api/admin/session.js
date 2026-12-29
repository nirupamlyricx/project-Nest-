import { verifyAdmin } from "./auth.js";

export async function onRequestGet({ request, env }) {
  const authenticated = await verifyAdmin(request, env);

  return Response.json(
    { success: true, authenticated },
    { status: 200 }
  );
}

export async function onRequestDelete() {
  return new Response(
    JSON.stringify({ success: true, message: "Logged out" }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": "pn_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"
      }
    }
  );
}
