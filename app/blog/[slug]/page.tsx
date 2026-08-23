import React from "react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getSession } from "@/lib/auth/server";
import BlogPostClient from "./BlogPostClient";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params;

  const h = await headers();
  const lang = h.get("x-locale") || "en";
  const searchParams = h.get("x-search-params") || "";
  const isDraftMode = searchParams.includes("draft=true");

  try {
    const { getPostBySlug, getDraftBySlug } = await import("@/lib/posts");

    let post;
    let isDraft = false;

    if (isDraftMode) {
      const session = await getSession();
      if (!session) {
        notFound();
      }
      post = getDraftBySlug ? getDraftBySlug(slug, lang as "en" | "zh") : null;
      isDraft = true;
    } else {
      post = getPostBySlug(slug, lang as "en" | "zh");
    }

    if (!post) {
      notFound();
    }

    const postWithDate = {
      ...post,
      date: post.publishedAt || post.createdAt,
      author: post.author || "Unknown Author",
      isDraft: isDraft,
      status: isDraft ? "draft" : (post.status || "published")
    };

    return (
      <BlogPostClient
        key={`${lang}-${slug}`}
        post={postWithDate}
        isDraft={isDraft}
      />
    );
  } catch (error) {
    console.error("Failed to get post:", error);
    notFound();
  }
}
