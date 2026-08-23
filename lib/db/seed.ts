import "dotenv/config";
import { db } from "./index";
import { users, featureToggles } from "./schema";
import { initPostsForLanguage } from "./initPosts";
import { TOGGLES_SCOPE } from "./queries";

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!adminEmail) {
    console.warn("ADMIN_EMAIL is not set; skipping admin user seeding");
  } else {
    await db
      .insert(users)
      .values({
        email: adminEmail,
        name: process.env.ADMIN_NAME || adminEmail.split("@")[0],
        role: "admin",
      })
      .onConflictDoNothing({ target: users.email });
    console.log(`Admin user ready: ${adminEmail}`);
  }

  await db
    .insert(featureToggles)
    .values({ scope: TOGGLES_SCOPE })
    .onConflictDoNothing({ target: featureToggles.scope });
  console.log("Feature toggles ready");

  const english = await initPostsForLanguage("en");
  const chinese = await initPostsForLanguage("zh");
  console.log(
    `Post stats ready: ${english.total} English, ${chinese.total} Chinese`
  );

  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
