import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostView from "@src/components/Sections/Blog/BlogPostView";
import {
  BLOG_POSTS,
  getBlogPostBySlug,
  getRelatedBlogPosts,
  toBlogDateKey,
} from "@src/constants/blog";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Press Release Not Found | Trekk Mobility",
    };
  }

  return {
    title: `${post.title} | Trekk Mobility`,
    description: post.excerpt,
    keywords: post.seoKeywords,
    alternates: {
      canonical: `https://www.trekkmobility.com/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `https://www.trekkmobility.com/blog/${post.slug}`,
      images: [{ url: post.coverImage, alt: post.coverAlt }],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedBlogPosts(post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: `https://www.trekkmobility.com${post.coverImage}`,
    datePublished: toBlogDateKey(post.publishedAt) || "2026-11-24",
    author: {
      "@type": "Organization",
      name: "Trekk Mobility",
      url: "https://www.trekkmobility.com",
    },
    publisher: {
      "@type": "Organization",
      name: "Trekk Mobility",
      url: "https://www.trekkmobility.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.trekkmobility.com/blog/${post.slug}`,
    },
    ...(post.pressReference
      ? {
          citation: post.pressReference.url,
          isBasedOn: post.pressReference.url,
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogPostView post={post} relatedPosts={relatedPosts} />
    </>
  );
}

