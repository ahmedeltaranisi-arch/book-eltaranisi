"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import BookCoverArt from "../components/book-cover.jsx";
import { BOOKS, CATEGORIES } from "../lib/books.js";

const STORAGE_KEY = "eltaranisi-saved-books";
const PAGE_SIZE = 24;

function arabicNumber(value) {
  return new Intl.NumberFormat("ar-EG", { useGrouping: false }).format(value);
}

function normalizeArabic(value) {
  return String(value || "")
    .toLocaleLowerCase("ar")
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path d="M7.5 12.5c6.2-2.1 11.7-.8 16.5 3.8v22c-4.8-4.4-10.3-5.7-16.5-3.5v-22.3Z" />
        <path d="M40.5 12.5c-6.2-2.1-11.7-.8-16.5 3.8v22c4.8-4.4 10.3-5.7 16.5-3.5v-22.3Z" />
        <path d="M24 16.5v21.8" />
        <path className="brand-mark-accent" d="M13 18.5c3 .1 5.4.9 7.2 2.3M35 18.5c-3 .1-5.4.9-7.2 2.3" />
      </svg>
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function BookmarkIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M4.5 3.5h9v12l-4.5-2.8-4.5 2.8v-12Z" fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

function ArrowIcon({ direction = "left" }) {
  const path = direction === "down" ? "M10 3v13m-5-5 5 5 5-5" : "M16 10H4m5-5-5 5 5 5";
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M16.2 12.2A6.9 6.9 0 0 1 7.8 3.8a7.4 7.4 0 1 0 8.4 8.4Z" />
      <path d="m13.7 3 .5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z" />
    </svg>
  );
}

function BookCard({ book, isSaved, onToggleSave }) {
  const isAvailable = Boolean(book.fileUrl);

  return (
    <article className="book-card">
      <div className="book-card-cover-wrap">
        <Link className="book-card-cover-link" href={`/books/${book.id}`} aria-label={`افتح صفحة ${book.title}`}>
          <BookCoverArt book={book} />
        </Link>
        <span className="file-format-badge">{book.fileType === "zip" ? "ZIP" : "PDF"}</span>
        <button
          className={`save-button${isSaved ? " is-saved" : ""}`}
          type="button"
          aria-label={`${isSaved ? "إزالة من" : "إضافة إلى"} محفوظاتي: ${book.title}`}
          aria-pressed={isSaved}
          onClick={() => onToggleSave(book.id)}
        >
          <BookmarkIcon filled={isSaved} />
        </button>
      </div>

      <div className="book-card-content">
        <div className="book-card-meta">
          <span className="book-category-pill">{book.category}</span>
          <span className="book-size">{book.label.replace(/^PDF\s*·\s*|^ZIP\s*·\s*/i, "")}</span>
        </div>
        <Link className="book-title-link" href={`/books/${book.id}`}>
          <h3>{book.title}</h3>
        </Link>
        <p className="book-author-line">{book.author ? `بقلم ${book.author}` : "بيانات المؤلف غير متاحة"}</p>

        <div className="book-card-footer">
          <Link className="details-link" href={`/books/${book.id}`}>
            <span>تفاصيل الكتاب</span>
            <ArrowIcon />
          </Link>
          {isAvailable ? (
            <a className="quick-download" href={book.fileUrl} download aria-label={`تنزيل ${book.title}`}>
              تنزيل
            </a>
          ) : (
            <span className="file-unavailable" title="ملف الكتاب الأصلي غير مرفق">
              غير متاح
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [view, setView] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [savedIds, setSavedIds] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  const [toast, setToast] = useState("");
  const searchRef = useRef(null);
  const toastTimer = useRef(null);
  const availableCount = BOOKS.filter((book) => Boolean(book.fileUrl)).length;

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(stored)) {
        setSavedIds(stored.filter((id) => BOOKS.some((book) => book.id === id)));
      }
    } catch {
      setSavedIds([]);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // The catalog remains usable when browser storage is unavailable.
    }
  }, [savedIds, storageReady]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, query, sortBy, view]);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const visibleBooks = useMemo(() => {
    const normalizedQuery = normalizeArabic(query);
    let result = BOOKS.filter((book) => {
      const matchesCategory = activeCategory === "الكل" || book.category === activeCategory;
      const matchesView = view !== "saved" || savedIds.includes(book.id);
      const searchText = normalizeArabic(`${book.title} ${book.author || ""} ${book.category} ${book.label} ${book.description} ${book.fileName || ""}`);
      const matchesQuery = !normalizedQuery || searchText.includes(normalizedQuery);
      return matchesCategory && matchesView && matchesQuery;
    });

    if (sortBy === "title") {
      result = [...result].sort((first, second) => first.title.localeCompare(second.title, "ar-EG"));
    } else if (sortBy === "size") {
      result = [...result].sort((first, second) => (second.fileSizeBytes || 0) - (first.fileSizeBytes || 0));
    }
    return result;
  }, [activeCategory, query, savedIds, sortBy, view]);

  const displayedBooks = visibleBooks.slice(0, visibleCount);
  const remainingBooks = Math.max(visibleBooks.length - displayedBooks.length, 0);
  const hasFilters = Boolean(query.trim()) || activeCategory !== "الكل" || view === "saved";
  const summaryLabel = query.trim()
    ? `نتائج «${query.trim()}»`
    : view === "saved"
      ? "قائمة محفوظاتي"
      : activeCategory === "الكل"
        ? "كل العناوين"
        : activeCategory;

  function showToast(message) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  }

  function toggleSaved(bookId) {
    const book = BOOKS.find((item) => item.id === bookId);
    const alreadySaved = savedIds.includes(bookId);
    setSavedIds((current) => alreadySaved ? current.filter((id) => id !== bookId) : [...current, bookId]);
    showToast(alreadySaved ? `أُزيل «${book.title}» من محفوظاتك` : `حُفظ «${book.title}» في قائمتك`);
  }

  function clearFilters() {
    setQuery("");
    setActiveCategory("الكل");
    setView("all");
  }

  return (
    <>
      <a className="skip-link" href="#main">انتقل إلى المحتوى</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#home" aria-label="الطرانيسي للكتب — الصفحة الرئيسية">
            <BrandMark />
            <span className="brand-copy">
              <span className="brand-name"><strong>الطرانيسي</strong> للكتب</span>
              <span className="brand-tagline">مساحة هادئة للقراءة</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="القائمة الرئيسية">
            <a href="#catalog">الفهرس</a>
            <a href="#about">عن المكتبة</a>
          </nav>

          <div className="header-actions">
            <span className="theme-indicator"><MoonIcon /><span>الوضع الداكن</span></span>
            <a className="header-cta" href="#catalog">استكشف الكتب <ArrowIcon /></a>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero-section" id="home" aria-labelledby="hero-title">
          <div className="hero-glow hero-glow-one" aria-hidden="true" />
          <div className="hero-glow hero-glow-two" aria-hidden="true" />
          <div className="shell hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> مكتبة الطرانيسي الرقمية</p>
              <h1 id="hero-title">كتابك القادم،<br /><span>في مكانه.</span></h1>
              <p className="hero-description">تصفّح الفهرس بهدوء، ابحث عن عنوانك، وافتح صفحة مستقلة لكل كتاب.</p>
              <div className="hero-stats" aria-label="إحصاءات الفهرس">
                <div className="hero-stat"><strong>{arabicNumber(BOOKS.length)}</strong><span>عنوانًا في الفهرس</span></div>
                <span className="stat-divider" aria-hidden="true" />
                <div className="hero-stat"><strong>{arabicNumber(availableCount)}</strong><span>ملفات جاهزة الآن</span></div>
              </div>
              <a className="button button-primary hero-button" href="#catalog">
                <span>ابدأ التصفّح</span>
                <ArrowIcon direction="down" />
              </a>
            </div>

            <div className="hero-art" aria-label="أغلفة فنية توضيحية من الفهرس">
              <div className="hero-art-halo" aria-hidden="true" />
              <div className="hero-cover hero-cover-back"><BookCoverArt book={BOOKS[1]} /></div>
              <div className="hero-cover hero-cover-side"><BookCoverArt book={BOOKS[2]} /></div>
              <div className="hero-cover hero-cover-front"><BookCoverArt book={BOOKS[0]} /></div>
              <div className="hero-art-caption"><span className="status-dot" /> أغلفة فنية توضيحية</div>
            </div>
          </div>
        </section>

        <section className="catalog-section" id="catalog" aria-labelledby="catalog-title">
          <div className="shell">
            <div className="catalog-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-dot" /> رفوف المكتبة</p>
                <h2 id="catalog-title">اختر ما <span>يلفتك.</span></h2>
                <p className="catalog-subtitle">استخدم البحث أو التصنيفات للوصول إلى العنوان الذي تريده.</p>
              </div>
              <div className="catalog-total"><strong>{arabicNumber(BOOKS.length)}</strong><span>عنوانًا<br />في الفهرس</span></div>
            </div>

            <div className="availability-banner" role="note">
              <span className="availability-icon" aria-hidden="true">i</span>
              <div className="availability-copy">
                <strong>ملفات الكتب الأصلية غير مرفقة حتى الآن</strong>
                <p>التصدير المتاح يضم بيانات العناوين فقط؛ لذلك القراءة والتنزيل لا يتفعّلان إلا بعد إضافة ملفات PDF وZIP الأصلية.</p>
              </div>
              <span className="availability-count">{arabicNumber(availableCount)} / {arabicNumber(BOOKS.length)} متاح</span>
            </div>

            <div className="catalog-tools">
              <label className="search-box" htmlFor="book-search">
                <SearchIcon />
                <input
                  ref={searchRef}
                  id="book-search"
                  type="search"
                  placeholder="ابحث بالعنوان أو اسم الملف..."
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <kbd>Ctrl K</kbd>
              </label>

              <label className="sort-box" htmlFor="book-sort">
                <span>ترتيب</span>
                <select id="book-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="ترتيب العناوين">
                  <option value="featured">الأصلية</option>
                  <option value="title">العنوان: أ–ي</option>
                  <option value="size">حجم الملف</option>
                </select>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
              </label>

              <div className="view-switch" role="group" aria-label="عرض العناوين">
                <button className={`view-button${view === "all" ? " is-active" : ""}`} type="button" aria-pressed={view === "all"} onClick={() => setView("all")}>
                  الكل <span>{arabicNumber(BOOKS.length)}</span>
                </button>
                <button className={`view-button${view === "saved" ? " is-active" : ""}`} type="button" aria-pressed={view === "saved"} onClick={() => setView("saved")}>
                  <BookmarkIcon filled /> محفوظاتي <span>{arabicNumber(savedIds.length)}</span>
                </button>
              </div>
            </div>

            <div className="filter-list" role="group" aria-label="تصفية حسب التصنيف">
              {CATEGORIES.map((category) => (
                <button
                  className={`filter-button${activeCategory === category ? " is-active" : ""}`}
                  type="button"
                  key={category}
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="results-row">
              <p aria-live="polite"><strong>{summaryLabel}</strong><span className="results-separator">/</span>{arabicNumber(visibleBooks.length)} نتيجة</p>
              <span className="display-count">عرض {arabicNumber(displayedBooks.length)} من {arabicNumber(visibleBooks.length)}</span>
              {hasFilters && <button className="clear-filters" type="button" onClick={clearFilters}>إعادة التصفية <span aria-hidden="true">×</span></button>}
            </div>

            {displayedBooks.length > 0 ? (
              <div className="book-grid">
                {displayedBooks.map((book) => (
                  <BookCard key={book.id} book={book} isSaved={savedIds.includes(book.id)} onToggleSave={toggleSaved} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-search-icon"><SearchIcon /></span>
                <h3>{view === "saved" && savedIds.length === 0 ? "قائمة محفوظاتك فارغة" : "لم نجد نتيجة مطابقة"}</h3>
                <p>{view === "saved" && savedIds.length === 0 ? "احفظ كتابًا بعلامة الإشارة المرجعية ليظهر هنا." : "جرّب كتابة جزء من العنوان أو امسح عوامل التصفية."}</p>
                <button className="button button-secondary" type="button" onClick={clearFilters}>عرض كل العناوين</button>
              </div>
            )}

            {remainingBooks > 0 && (
              <div className="show-more-wrap">
                <button className="button button-secondary show-more-button" type="button" onClick={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, visibleBooks.length))}>
                  <span>عرض المزيد</span>
                  <span className="show-more-count">{arabicNumber(Math.min(remainingBooks, PAGE_SIZE))} من {arabicNumber(remainingBooks)} متبقية</span>
                  <ArrowIcon direction="down" />
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="shell about-inner">
            <div className="about-heading">
              <p className="eyebrow"><span className="eyebrow-dot" /> بداية بسيطة</p>
              <h2 id="about-title">من العنوان<br /><span>إلى القراءة.</span></h2>
            </div>
            <div className="about-steps">
              <article className="about-step"><span>١</span><div><h3>اعثر على كتاب</h3><p>اكتب العنوان أو تصفّح التصنيفات.</p></div></article>
              <article className="about-step"><span>٢</span><div><h3>افتح صفحته</h3><p>راجع بيانات الملف والحجم والتصنيف.</p></div></article>
              <article className="about-step"><span>٣</span><div><h3>اقرأ أو نزّل</h3><p>تظهر الخيارات عند إرفاق ملف الكتاب الأصلي.</p></div></article>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <a className="brand footer-brand" href="#home">
            <BrandMark />
            <span className="brand-copy"><span className="brand-name"><strong>الطرانيسي</strong> للكتب</span><span className="brand-tagline">مساحة هادئة للقراءة</span></span>
          </a>
          <p>خذ وقتك. اختر عنوانك التالي.</p>
          <a className="footer-top" href="#home">العودة للأعلى <span aria-hidden="true">↑</span></a>
        </div>
      </footer>

      <div className={`toast${toast ? " is-visible" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
