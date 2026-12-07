import type { Metadata } from "next";
import Footer from "@/components/ui/Footer";
import ArticleView from "./ArticleView";
import { ARTICLE_URL, SLUG, TITLE } from "./meta";

// This static route takes precedence over /Ecosystem/blogs/[slug] for this one article.
// The listing card comes from src/views/_shared/eco/blogs-data.js (same slug).
const DESCRIPTION = "Having a backup supplier feels like smart risk management, until both fail on the exact same day.";
const COVER = `/assets/images/Ecosystem/blog-covers/${SLUG}.svg`;

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ContexQ` },
  description: DESCRIPTION,
  alternates: { canonical: ARTICLE_URL },
  openGraph: {
    type: "article",
    url: ARTICLE_URL,
    title: TITLE,
    description: DESCRIPTION,
    publishedTime: "2026-12-04",
    images: [{ url: "/assets/icons/logo_low.png", alt: "ContexQ" }],
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  datePublished: "2026-12-04",
  mainEntityOfPage: ARTICLE_URL,
  image: `https://contexq.com${COVER}`,
  publisher: { "@type": "Organization", name: "ContexQ", url: "https://contexq.com" },
};

export default function TwoSuppliersArticlePage() {
  return (
    <div className="bg-[#FAFAFA]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ArticleView />
      <Footer />
    </div>
  );
}
