import "dotenv/config";
import { createSessionToken } from "../lib/auth/session";

const token = createSessionToken({
  id: "test-admin",
  email: process.env.ADMIN_EMAIL || "admin@example.com",
  name: "Admin",
  role: "admin",
});

const base = process.env.BASE_URL ?? "http://localhost:3210";
const h = { cookie: `admin_session=${token}` };
const json = { ...h, "content-type": "application/json" };

async function hit(label: string, path: string, options?: RequestInit) {
  try {
    const res = await fetch(base + path, {
      ...options,
      headers: { ...(options?.headers ?? {}), ...json },
    });
    const text = await res.text();
    console.log(`${label} -> ${res.status} ${text.slice(0, 160).replace(/\n/g, " ")}`);
  } catch (e) {
    console.log(`${label} -> ERROR ${(e as Error).message}`);
  }
}

async function main() {
  await hit("analytics default", "/api/admin/analytics");
  await hit("analytics all", "/api/admin/analytics?aggregate=all");
  await hit("analytics single-en", "/api/admin/analytics?aggregate=single&language=en");
  await hit("analytics single-zh", "/api/admin/analytics?aggregate=single&language=zh");
  await hit("overview", "/api/admin/overview");
  await hit("comments list", "/api/admin/comments");
  await hit("comments count", "/api/admin/comments/count");
  await hit("comments count zh", "/api/admin/comments/count?language=zh");
  await hit("users list", "/api/admin/users");
  await hit(
    "users create",
    "/api/admin/users",
    { method: "POST", body: JSON.stringify({ email: "probe-test@example.com", name: "Probe", role: "user" }) }
  );
  await hit(
    "users patch missing",
    "/api/admin/users",
    { method: "PATCH", body: JSON.stringify({ id: "nonexistent", role: "admin" }) }
  );
  await hit("database count", "/api/admin/database?table=post_stats&action=count");
  await hit("database all", "/api/admin/database?table=comments&action=all");
  await hit("database bad table", "/api/admin/database?table=secret_table&action=all");
  await hit("init-posts", "/api/admin/init-posts", { method: "POST" });
  await hit("init-english", "/api/admin/init-english-posts", { method: "POST" });
  await hit("init-chinese", "/api/admin/init-chinese-posts", { method: "POST" });
  await hit("toggles get", "/api/admin/toggles");
  await hit(
    "toggles put bad key",
    "/api/admin/toggles",
    { method: "PUT", body: JSON.stringify({ key: "nope", value: true }) }
  );
}

main();
