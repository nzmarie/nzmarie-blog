const base = "http://localhost:3210";

async function hit(path, options) {
  try {
    const res = await fetch(base + path, options);
    const text = await res.text();
    console.log(`${options?.method ?? "GET"} ${path} -> ${res.status} ${text.slice(0, 200)}`);
  } catch (e) {
    console.log(`${options?.method ?? "GET"} ${path} -> ERROR ${e.message}`);
  }
}

(async () => {
  await hit("/api/stats?postId=2024-01-10-will-ai-replace-human-developers&language=en");
  await hit("/api/admin/toggles");
  await hit("/api/admin/users");
  await hit("/api/comments?postId=2024-01-10-will-ai-replace-human-developers&language=en");
  await hit(
    "/api/stats",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: "2024-01-10-will-ai-replace-human-developers", language: "en", action: "like" }),
    }
  );
})();
