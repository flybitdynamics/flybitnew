'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import ReadingProgressBar from './ReadingProgressBar';
import TableOfContents from './TableOfContents';
import BlogShareButtons from './BlogShareButtons';
import AuthorBox from './AuthorBox';
import FaqSection from './FaqSection';
import BlogCard from './BlogCard';
import type { BlogPost } from '@/lib/blogs/types';
import { formatStoryDate } from '@/lib/stories/utils';
import { DEFAULT_BLOG_IMAGE } from '@/lib/public-assets';
import { blogClosingHtml } from '@/lib/seo/closing-links';

function formatBlogContent(content: string): string {
  let formatted = content;

  // Replace HTML entities like &amp; with & in headers/text
  formatted = formatted.replace(/&amp;/g, '&');

  // Strip <br> tags (replace with spaces)
  formatted = formatted.replace(/<br\s*\/?>/gi, ' ');

  // ── STEP 1: Convert numbered headings into styled h3 elements ─────────────
  // Match <p> containing only a number + title (like "1 Concept & Story Development")
  formatted = formatted.replace(
    /<p[^>]*>\s*(\d+)[\s.\)]+([^<]{2,80}?)\s*<\/p>/g,
    (_, num, text) => {
      return `<h3 style="font-family:var(--font-sans),sans-serif;font-size:1rem;font-weight:700;color:#ffffff;margin:1.8rem 0 0.5rem;display:block;letter-spacing:0.02em">${num}. ${text.trim()}</h3>`;
    }
  );

  // ── STEP 1b: Detect non-numbered title lines (short lines without terminal punctuation) ──
  // These are section headings like "Step-by-Step: Designing Aerial Animations",
  // "Why Aerial Animation Design Matters", "Flybit Dynamics – Drone Show Company in India"
  formatted = formatted.replace(
    /<p[^>]*>\s*([^<]{5,80}?)\s*<\/p>/g,
    (match, text) => {
      const trimmed = text.trim();
      // Must not end with sentence-ending punctuation AND have no lowercase start
      // (these are title-case heading lines)
      const looksLikeHeading =
        !/[.!?]$/.test(trimmed) &&           // doesn't end in period/! 
        trimmed.split(' ').length <= 12 &&    // 12 words or fewer
        /^[A-Z0-9]/.test(trimmed);           // starts with capital letter or number
      if (looksLikeHeading) {
        return `<h4 style="font-family:var(--font-sans),sans-serif;font-size:0.95rem;font-weight:700;color:#ffffff;margin:1.4rem 0 0.4rem;display:block">${trimmed}</h4>`;
      }
      return match;
    }
  );

  // ── STEP 2: Convert bullet point paragraphs to proper lists ───────────────
  // A <p> that contains bullet characters (•) gets converted to a list item
  formatted = formatted.replace(
    /<p[^>]*>\s*[•·]\s*([^<]+?)\s*<\/p>/g,
    `<li>$1</li>`
  );

  // Wrap consecutive <li> elements in a <ul>
  formatted = formatted.replace(
    /(<li>[\s\S]*?<\/li>)(\s*<li>[\s\S]*?<\/li>)*/g,
    (match) => `<ul class="blog-list">${match}</ul>`
  );

  // ── STEP 3: Smart paragraph merging ───────────────────────────────────────
  // Only merge two consecutive <p> tags if the FIRST one ends mid-sentence
  // (i.e., does NOT end with . ! ? : or is not a heading-like short line)
  // This preserves intentional paragraph breaks while fixing line-wrapping artifacts
  let changed = true;
  while (changed) {
    changed = false;
    formatted = formatted.replace(
      /<p([^>]*)>([\s\S]*?)<\/p>\s*<p([^>]*)>/g,
      (match, attrs1, inner1, attrs2) => {
        // Trim inner content
        const trimmed = inner1.trim();
        // If the first p ends with sentence-ending punctuation, keep as separate p
        if (/[.!?:—]$/.test(trimmed)) {
          return match; // no merge
        }
        // If very short (likely a continuation line), merge
        changed = true;
        return `<p${attrs1}>${inner1} `;
      }
    );
  }

  // keep Cloudflare's Email Obfuscation from turning addresses into broken /cdn-cgi links
  return `<!--email_off-->${formatted}<!--/email_off-->`;
}

interface BlogPageViewProps {
  blog: BlogPost;
  relatedBlogs: BlogPost[];
}

export default function BlogPageView({ blog, relatedBlogs }: BlogPageViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDesc, setModalDesc] = useState('');

  const openModal = (title: string, desc: string) => {
    setModalTitle(title);
    setModalDesc(desc);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-black text-text">
      {/* Visual top indicator bar */}
      <ReadingProgressBar />

      <Navbar onOpenModal={openModal} />

      <div className="pt-36 px-6 md:px-20 pb-12 max-w-[1400px] mx-auto">
        {/* Breadcrumb path */}
        <nav className="text-[0.68rem] text-text-dim mb-8 font-sans tracking-wide">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-gold transition-colors">
            Blog
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text-muted">{blog.title}</span>
        </nav>

        {/* Article Header */}
        <header className="mb-10 max-w-4xl">
          <span className="text-[0.62rem] font-sans uppercase tracking-[0.25em] text-gold font-semibold mb-3.5 block">
            {blog.category}
          </span>
          <h1 className="font-cormorant text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-text leading-[1.1] mb-6">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-white/65 pb-6 border-b border-border/40">
            <span>By {blog.author}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-border" />
            <span>{formatStoryDate(blog.date)}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-border" />
            <span>{blog.readingTime || '3 min read'}</span>
          </div>
        </header>

        {/* Featured Image */}
        <div className="relative aspect-[18/10] w-full bg-dark-2 border border-border/60 rounded-[3px] overflow-hidden mb-12">
          <Image
            src={blog.image || DEFAULT_BLOG_IMAGE}
            alt=""
            aria-hidden
            fill
            sizes="100vw"
            className="object-cover scale-110 blur-2xl opacity-60"
          />
          <Image
            src={blog.image || DEFAULT_BLOG_IMAGE}
            alt={blog.title}
            fill
            sizes="100vw"
            priority
            className="object-contain"
          />
        </div>

        {/* Content Layout */}
        <div className="w-full" style={{ width: '100%', maxWidth: '100%' }}>
          {/* Inline Table of Contents if present */}
          {/* <div className="max-w-md mb-8">
            <TableOfContents />
          </div> */}

          <article className="w-full" style={{ width: '100%', maxWidth: '100%' }}>
            <style dangerouslySetInnerHTML={{ __html: `
              .prose-story, 
              .prose-story p, 
              .prose-story span, 
              .prose-story div, 
              .prose-story h2, 
              .prose-story h3, 
              .prose-story ul, 
              .prose-story ol {
                max-width: 100% !important;
                width: 100% !important;
                white-space: normal !important;
              }
              /* Lists are indented, so full width would push them past the screen edge on phones. */
              .prose-story ul,
              .prose-story ol {
                width: auto !important;
              }
            ` }} />
            {/* The core compiled HTML content inside our styling prose */}
            <div
              className="prose-story font-sans text-[0.92rem] leading-relaxed text-white w-full"
              style={{ width: '100%', maxWidth: '100%' }}
              dangerouslySetInnerHTML={{ __html: formatBlogContent(blog.content) + blogClosingHtml(blog.slug, blog.content) }}
            />

            {/* Tags badges at bottom */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-6 border-t border-border/40 mt-10">
                {blog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[0.62rem] font-sans text-gold bg-gold/5 px-3 py-1 border border-gold/20 rounded-[1px]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Share buttons added here after tags */}
            <BlogShareButtons slug={blog.slug} title={blog.title} image={blog.image || DEFAULT_BLOG_IMAGE} />

            {/* Author box */}
            <AuthorBox
              author={blog.author}
              authorImage={blog.authorImage}
              authorBio={blog.authorBio}
            />

            {/* Dynamic FAQs */}
            {blog.faqs && blog.faqs.length > 0 && <FaqSection faqs={blog.faqs} />}
          </article>
        </div>

        {/* Related Blogs section */}
        {relatedBlogs.length > 0 && (
          <section className="mt-16 pt-10 border-t border-border/40">
            <h2 className="font-cormorant text-2xl md:text-3xl text-text mb-8">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedBlogs.map((b) => (
                <div key={b.id}>
                  <BlogCard blog={b} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA section */}
        <div className="mt-12 p-8 border border-border bg-dark-2 rounded-[3px] text-center">
          <h3 className="font-cormorant text-2xl text-text mb-3">Ready to light up your sky?</h3>
          <p className="text-text-muted text-sm mb-6 max-w-md mx-auto">
            Tell us about your event and we&apos;ll craft a drone show your guests will never forget.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                openModal(
                  'Book a Show',
                  'Tell us about your event for a custom drone light show quote.'
                )
              }
              className="bg-gold hover:bg-gold-light text-black font-semibold px-8 py-3 text-[0.72rem] tracking-[0.16em] uppercase rounded-[2px] cursor-pointer border-none"
            >
              Book a Show
            </button>
            <Link
              href="/stories"
              className="border border-text/18 hover:border-gold text-text hover:text-gold px-8 py-3 text-[0.72rem] tracking-[0.16em] uppercase rounded-[2px] transition-colors"
            >
              View Portfolio
            </Link>
            <Link
              href="/services"
              className="border border-text/18 hover:border-gold text-text hover:text-gold px-8 py-3 text-[0.72rem] tracking-[0.16em] uppercase rounded-[2px] transition-colors"
            >
              Our Services
            </Link>
          </div>
        </div>
      </div>

      <Footer onOpenModal={openModal} />
      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        description={modalDesc}
      />
    </div>
  );
}
