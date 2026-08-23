import { getBySlug, getPostBySlug } from "../lib/posts";

const slug = "selling-your-home-new-zealand-step-by-step";
console.log("getBySlug en:", getBySlug(slug, "en")?.title ?? "NULL");
console.log("getBySlug zh:", getBySlug(slug, "zh")?.title ?? "NULL");
console.log(
  "getPostBySlug en status:",
  getPostBySlug(slug, "en")?.status ?? "NULL"
);
console.log(
  "getPostBySlug zh status:",
  getPostBySlug(slug, "zh")?.status ?? "NULL"
);
