import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { CATEGORIES } from "@/lib/categories";
import { BELTS, AGES } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts().filter((p) => !p.noindex).map((p) => ({
    url: `${SITE_URL}/posts/${p.slug}`, lastModified: new Date(p.updated || p.date),
  }));
  const all = getAllPosts().filter((p) => !p.noindex);
  const cats = CATEGORIES.filter((c) => all.some((p) => p.category === c.label)).map((c) => ({ url: `${SITE_URL}/category/${c.slug}` }));
  const levels = BELTS.filter((b) => all.some((p) => p.belt === b)).map((b) => ({ url: `${SITE_URL}/level/${b}` }));
  const ages = AGES.filter((a) => all.some((p) => p.age === a)).map((a) => ({ url: `${SITE_URL}/age/${a}` }));
  const fixed = ["", "/start", "/posts", "/training", "/about", "/editorial-policy", "/resources", "/sheets", "/tools/hikaku", "/tools/ai-shiwake", "/tools/datsudeji-check", "/tools/jitou-score", "/tools/datsu-digi-game-okiba.html", "/tools/gaisan-drill.html", "/problems", "/glossary", "/contact", "/privacy", "/sitemap"].map((p) => ({ url: `${SITE_URL}${p}` }));
  return [...fixed, ...levels, ...ages, ...cats, ...posts];
}
