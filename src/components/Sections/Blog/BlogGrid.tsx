"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  ArrowUpNarrowWide,
  Calendar,
  RotateCcw,
  X,
} from "lucide-react";
import Dropdown from "@src/components/Dropdown";
import DateCalendarDropdown from "@src/components/Dropdown/DateCalendarDropdown";
import Pagination from "@src/components/Pagination";
import {
  BLOG_POSTS,
  formatBlogDateKeyLabel,
  parseBlogPublishedDate,
  toBlogDateKey,
} from "@src/constants/blog";

type SortOrder = "new-old" | "old-new";

const POSTS_PER_PAGE = 20;

export default function BlogGrid() {
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<SortOrder>("new-old");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const sectionRef = useRef<HTMLElement>(null);

  const topics = useMemo(() => {
    const unique = Array.from(new Set(BLOG_POSTS.map((p) => p.topic)));
    return ["All", ...unique];
  }, []);

  const indexedPosts = useMemo(
    () =>
      BLOG_POSTS.map((post, index) => ({
        post,
        index,
        dateKey: toBlogDateKey(post.publishedAt),
      })),
    []
  );

  const latestPostDate = useMemo(() => {
    const sortedKeys = indexedPosts
      .map((item) => item.dateKey)
      .filter(Boolean)
      .sort((a, b) => b.localeCompare(a));
    return sortedKeys[0] ? parseBlogPublishedDate(sortedKeys[0]) ?? undefined : undefined;
  }, [indexedPosts]);

  const topicFilteredPosts = useMemo(() => {
    if (selectedTopic === "All") return indexedPosts;
    return indexedPosts.filter((item) => item.post.topic === selectedTopic);
  }, [indexedPosts, selectedTopic]);

  const articleCountsByDate = useMemo(() => {
    return topicFilteredPosts.reduce<Record<string, number>>((acc, item) => {
      if (item.dateKey) {
        acc[item.dateKey] = (acc[item.dateKey] ?? 0) + 1;
      }
      return acc;
    }, {});
  }, [topicFilteredPosts]);

  const filteredPosts = useMemo(() => {
    const byDate = selectedDate
      ? topicFilteredPosts.filter((item) => item.dateKey === selectedDate)
      : topicFilteredPosts;

    const sorted = [...byDate].sort((a, b) => {
      if (sortOrder === "new-old") {
        return b.dateKey.localeCompare(a.dateKey) || a.index - b.index;
      }
      return a.dateKey.localeCompare(b.dateKey) || b.index - a.index;
    });

    return sorted.map((item) => item.post);
  }, [topicFilteredPosts, selectedDate, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedPosts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);
  }, [filteredPosts, safeCurrentPage]);

  const hasActiveFilters =
    selectedTopic !== "All" || selectedDate !== null || sortOrder !== "new-old";

  const handleTopicChange = (topic: string) => {
    setSelectedTopic(topic);
    setCurrentPage(1);
  };

  const handleSortChange = (order: SortOrder) => {
    setSortOrder(order);
    setCurrentPage(1);
  };

  const handleDateChange = (dateKey: string | null) => {
    setSelectedDate(dateKey);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSelectedTopic("All");
    setSelectedDate(null);
    setSortOrder("new-old");
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={sectionRef}
      className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12"
    >
      {/* Topic, Sort & Calendar Filter Bar */}
      <div className="space-y-4 border-b border-border/70 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {topics.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => handleTopicChange(topic)}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#0B1813] text-white shadow-sm"
                      : "border border-border bg-white text-muted-foreground hover:border-[#12D18E] hover:text-foreground"
                  }`}
                >
                  {topic === "All" ? "All Articles" : topic}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Dropdown
              options={[
                {
                  value: "new-old",
                  label: "New – Old",
                  icon: <ArrowDownWideNarrow className="size-3.5 text-[#12D18E]" />,
                },
                {
                  value: "old-new",
                  label: "Old – New",
                  icon: <ArrowUpNarrowWide className="size-3.5 text-[#12D18E]" />,
                },
              ]}
              value={sortOrder}
              onChange={(val) => handleSortChange(val as SortOrder)}
              variant="pill"
              size="sm"
              triggerClassName="h-9 rounded-full px-3.5 text-xs sm:text-sm font-semibold cursor-pointer"
              contentClassName="min-w-[10.5rem]"
            />

            <DateCalendarDropdown
              selectedDate={selectedDate}
              onSelectDate={handleDateChange}
              articleCountsByDate={articleCountsByDate}
              defaultMonth={latestPostDate}
              placeholder="All Dates"
            />

            {selectedDate && (
              <button
                type="button"
                onClick={() => handleDateChange(null)}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-white px-3 text-xs font-semibold text-muted-foreground transition-colors hover:border-[#12D18E] hover:text-foreground cursor-pointer"
                aria-label="Clear selected date filter"
              >
                <X className="size-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-muted-foreground">
          <p>
            Showing {filteredPosts.length}{" "}
            {filteredPosts.length === 1 ? "article" : "articles"}
            {selectedDate
              ? ` published on ${formatBlogDateKeyLabel(selectedDate)}`
              : ""}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B875B] hover:underline cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State when filters match zero articles */}
      {filteredPosts.length === 0 && (
        <div className="rounded-3xl border border-border bg-white p-10 sm:p-14 text-center shadow-sm space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#12D18E]/10 text-[#0B875B]">
            <Calendar className="size-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="font-display text-xl font-extrabold text-foreground">
              No articles match your current filter
            </h3>
            <p className="text-sm text-muted-foreground">
              {selectedDate
                ? `No newsroom articles were published on ${formatBlogDateKeyLabel(
                    selectedDate
                  )}${selectedTopic !== "All" ? ` under "${selectedTopic}"` : ""}.`
                : "Try selecting another topic or clearing your active filters."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 rounded-full bg-[#0B1813] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#12D18E] hover:text-[#0B1220] cursor-pointer"
          >
            <RotateCcw className="size-4" />
            <span>Show All Articles</span>
          </button>
        </div>
      )}

      {/* Responsive Uniform Blog Cards Grid */}
      {paginatedPosts.length > 0 && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {paginatedPosts.map((post, idx) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.4, ease: "easeOut", delay: Math.min(idx, 5) * 0.06 }}
              className="group h-full flex flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#12D18E]/60 hover:shadow-xl"
            >
              <Link href={`/blog/${post.slug}`} className="flex flex-col h-full">
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#0B1813] shrink-0">
                  <Image
                    src={post.coverImage}
                    alt=""
                    fill
                    aria-hidden="true"
                    className="object-cover scale-110 blur-xl opacity-45"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <Image
                    src={post.coverImage}
                    alt={post.coverAlt}
                    fill
                    priority={idx < 3}
                    className="object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground min-h-[1.75rem]">
                      <span className="rounded-full bg-[#12D18E]/10 px-2.5 py-0.5 font-semibold text-[#0B875B]">
                        {post.topic}
                      </span>
                      <span>·</span>
                      <span>{post.publishedAt}</span>
                      <span>·</span>
                      <span>{post.readingTime}</span>
                    </div>

                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-foreground leading-snug tracking-tight line-clamp-3 min-h-[4.5rem] sm:min-h-[5.25rem] group-hover:text-[#0B875B] transition-colors">
                      {post.title}
                    </h2>

                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 min-h-[4.25rem]">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border/60 flex items-center justify-between mt-auto">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1813] group-hover:text-[#0B875B] transition-colors">
                      <span>Read Article</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {post.dateline}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
            ))}
          </div>

          <Pagination
            currentPage={safeCurrentPage}
            totalItems={filteredPosts.length}
            pageSize={POSTS_PER_PAGE}
            onPageChange={handlePageChange}
            itemLabel={filteredPosts.length === 1 ? "article" : "articles"}
            showWhenSinglePage
          />
        </div>
      )}
    </section>
  );
}

