import { verifyAdmin } from "./auth.js";

function json(data, status = 200) {
  return Response.json(data, { status });
}

function validProject(data) {
  const categories = ["XML", "Presets", "Fonts", "Overlays", "Effects"];

  return (
    typeof data.title === "string" &&
    data.title.trim().length > 0 &&
    typeof data.description === "string" &&
    categories.includes(data.category) &&
    typeof data.download_url === "string" &&
    /^https?:\/\//i.test(data.download_url) &&
    (!data.thumbnail_url ||
      /^https?:\/\//i.test(data.thumbnail_url))
  );
}

export async function onRequestPost({ request, env }) {
  if (!(await verifyAdmin(request, env))) {
    return json({ success: false, error: "Unauthorized" }, 401);
  }

  try {
    const data = await request.json();

    if (!validProject(data)) {
      return json({ success: false, error: "Invalid project details" }, 400);
    }

    const result = await env.DB.prepare(
      `INSERT INTO projects
      (title, description, category, thumbnail_url, download_url)
      VALUES (?, ?, ?, ?, ?)`
    ).bind(
      data.title.trim(),
      data.description.trim(),
      data.category,
      data.thumbnail_url || "",
      data.download_url.trim()
    ).run();

    return json({
      success: true,
      message: "Project added successfully",
      id: result.meta.last_row_id
    });
  } catch {
    return json({ success: false, error: "Unable to add project" }, 500);
  }
}

export async function onRequestPut({ request, env }) {
  if (!(await verifyAdmin(request, env))) {
    return json({ success: false, error: "Unauthorized" }, 401);
  }

  try {
    const data = await request.json();

    if (!Number.isInteger(Number(data.id)) || !validProject(data)) {
      return json({ success: false, error: "Invalid project details" }, 400);
    }

    await env.DB.prepare(
      `UPDATE projects SET title = ?, description = ?, category = ?,
      thumbnail_url = ?, download_url = ? WHERE id = ?`
    ).bind(
      data.title.trim(),
      data.description.trim(),
      data.category,
      data.thumbnail_url || "",
      data.download_url.trim(),
      Number(data.id)
    ).run();

    return json({ success: true, message: "Project updated successfully" });
  } catch {
    return json({ success: false, error: "Unable to update project" }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!(await verifyAdmin(request, env))) {
    return json({ success: false, error: "Unauthorized" }, 401);
  }

  try {
    const data = await request.json();

    if (!Number.isInteger(Number(data.id))) {
      return json({ success: false, error: "Invalid project ID" }, 400);
    }

    await env.DB.prepare(
      "DELETE FROM projects WHERE id = ?"
    ).bind(Number(data.id)).run();

    return json({ success: true, message: "Project deleted successfully" });
  } catch {
    return json({ success: false, error: "Unable to delete project" }, 500);
  }
}
