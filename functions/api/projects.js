export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB
      .prepare(
        "SELECT id, title, description, category, thumbnail_url, download_url FROM projects WHERE is_published = 1 ORDER BY created_at DESC"
      )
      .all();

    return Response.json({
      success: true,
      projects: results
    });
  } catch (error) {
    return Response.json(
      { success: false, error: "Unable to load projects" },
      { status: 500 }
    );
  }
}
