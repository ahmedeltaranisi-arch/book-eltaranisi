"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BOOKS, CATEGORIES } from "../lib/books.js";

const STORAGE_KEY = "eltaranisi-saved-books";

function arabicNumber(value) {
  return new Intl.NumberFormat("ar-EG", { useGrouping: false }).format(value);
}

function normalizeArabic(value) {
  return value
    .toLocaleLowerCase("ar")
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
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

function ArrowIcon({ down = false }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={down ? "arrow-icon arrow-down" : "arrow-icon"}>
      {down ? <path d="M10 4v12M5.5 11.5 10 16l4.5-4.5" /> : <path d="M5 15 15 5M6 5h9v9" />}
    </svg>
  );
}

function BookmarkIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="bookmark-icon">
      <path d="M4.5 3.5h9v12l-4.5-2.8-4.5 2.8v-12Z" fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

function BookCard({ book, isSaved, onToggleSave }) {
  return (
    <article className="book-card">
      <Link className="book-card-main" href={`/books/${book.id}`} aria-label={`افتح صفحة كتاب ${book.title}`}>
        <div className={`book-cover ${book.cover}`} aria-hidden="true">
          <span className="cover-index">{book.symbol}</span>
          <span className="cover-kicker">الطرانيسي للكتب</span>
          <span className="cover-title">{book.title}</span>
          <span className="cover-rule" />
          <span className="cover-author">{book.author || "بيانات المؤلف غير متاحة"}</span>
          <span className="cover-orbit" />
        </div>
        <div className="book-details">
          <div className="book-meta">
            <span className="book-category">{book.category}</span>
            <span className="book-label">{book.label}</span>
          </div>
          <h3>{book.title}</h3>
          <p className="book-author">{book.author ? `بقلم ${book.author}` : "بيانات المؤلف غير متاحة"}</p>
          <p className="book-description">{book.description}</p>
          <span className="book-link">
            <span>عرض تفاصيل الكتاب</span>
            <ArrowIcon />
          </span>
        </div>
      </Link>
      <button
        className={`save-button${isSaved ? " is-saved" : ""}`}
        type="button"
        aria-label={`${isSaved ? "إزالة من" : "إضافة إلى"} محفوظاتي: ${book.title}`}
        aria-pressed={isSaved}
        onClick={() => onToggleSave(book.id)}
      >
        <BookmarkIcon filled={isSaved} />
      </button>
    </article>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [view, setView] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(30);
  const [savedIds, setSavedIds] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const searchRef = useRef(null);
  const toastTimer = useRef(null);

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

  useEffect(() => {
    setVisibleCount(30);
  }, [activeCategory, query, sortBy, view]);

  const visibleBooks = useMemo(() => {
    const normalizedQuery = normalizeArabic(query);
    let result = BOOKS.filter((book) => {
      const matchesCategory = activeCategory === "الكل" || book.category === activeCategory;
      const matchesView = view !== "saved" || savedIds.includes(book.id);
      const searchableText = normalizeArabic(`${book.title} ${book.author || ""} ${book.category} ${book.label} ${book.description}`);
      const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery);
      return matchesCategory && matchesView && matchesQuery;
    });

    if (sortBy === "title") {
      result = [...result].sort((first, second) => first.title.localeCompare(second.title, "ar-EG"));
    } else if (sortBy === "author") {
      result = [...result].sort((first, second) => (first.author || "").localeCompare(second.author || "", "ar-EG"));
    }
    return result;
  }, [activeCategory, query, savedIds, sortBy, view]);

  const hasFilters = Boolean(query.trim()) || activeCategory !== "الكل" || view === "saved";
  const summaryLabel = query.trim()
    ? `نتائج «${query.trim()}»`
    : view === "saved"
      ? "محفوظاتي"
      : activeCategory === "الكل"
        ? "كل الكتب"
        : activeCategory;
  const displayedBooks = visibleBooks.slice(0, visibleCount);
  const remainingBooks = Math.max(visibleBooks.length - displayedBooks.length, 0);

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

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <a className="skip-link" href="#main">انتقل إلى المحتوى</a>

      <header className="site-header">
        <div className="shell nav-shell">
          <a className="brand" href="#home" aria-label="الطرانيسي للكتب — الصفحة الرئيسية">
            <BrandMark />
            <span className="brand-copy">
              <span className="brand-name"><strong>الطرانيسي</strong> للكتب</span>
              <span className="brand-tagline">كتابٌ يرافق الرحلة</span>
            </span>
          </a>

          <button
            className={`menu-toggle${menuOpen ? " is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "أغلق القائمة" : "افتح القائمة"}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>

          <nav className={`main-nav${menuOpen ? " is-open" : ""}`} id="main-nav" aria-label="القائمة الرئيسية">
            <a href="#library" onClick={closeMenu}>المكتبة</a>
            <a href="#about" onClick={closeMenu}>عن المكتبة</a>
          </nav>

          <a className="button button-small button-ink header-cta" href="#library">
            <span>تصفّح الكتب</span>
            <ArrowIcon down />
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="shell hero-layout">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> مكتبةٌ على مقاس رحلتك</p>
              <h1 id="hero-title">
                <span>افتح صفحةً،</span>
                <span>واكتشف <span className="title-accent">عالمًا.</span></span>
              </h1>
              <p className="hero-description">
                ابحث بين العناوين، افتح صفحة كتابك، ثم اقرأه مباشرةً أو نزّله لتصحب كلماتِه أينما ذهبت.
              </p>
              <div className="hero-actions">
                <a className="button button-ink" href="#library">
                  <span>تصفّح المكتبة</span>
                  <ArrowIcon down />
                </a>
                <a className="text-link" href="#about">عن المكتبة <span aria-hidden="true">←</span></a>
              </div>
              <div className="hero-caption">
                <span className="caption-rule" />
                <span>«كتابٌ جيّد، ووقتٌ يخصّك.»</span>
              </div>
            </div>

            <div className="hero-art" role="img" aria-label="رسم تجريدي لكتابين على رف هادئ">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <span className="art-spark spark-one">✳</span>
              <span className="art-spark spark-two">✳</span>
              <span className="art-spark spark-three">·</span>
              <div className="art-path" />
              <div className="art-book book-back">
                <span className="book-art-kicker">على مهل</span>
                <span className="book-art-title">مسافة<br />من حكاية</span>
                <span className="book-art-line" />
                <span className="book-art-foot">الطرانيسي للكتب</span>
              </div>
              <div className="art-book book-front">
                <span className="book-art-kicker">كتابٌ يرافق الرحلة</span>
                <span className="book-art-title">اقرأ<br /><em>ثمّ امضِ</em></span>
                <span className="book-art-flower" aria-hidden="true">✳</span>
                <span className="book-art-foot">الطرانيسي للكتب</span>
              </div>
              <div className="art-note">
                <span className="art-note-icon" aria-hidden="true">✦</span>
                <span>عالمٌ كامل<br />بين الغلافين</span>
              </div>
              <span className="art-side-note">حكايةٌ • فكرةٌ • أثر</span>
            </div>
          </div>
          <div className="hero-bottom-line" aria-hidden="true" />
        </section>

        <section className="library-section section-space" id="library" aria-labelledby="library-title">
          <div className="shell">
            <div className="section-heading library-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-dot" /> ابدأ من هنا</p>
                <h2 id="library-title">رفوفٌ تنتظر <span>خطوتك.</span></h2>
                <p className="section-intro">ابحث بالعنوان أو الكاتب، ثم افتح صفحة الكتاب للقراءة أو التنزيل.</p>
              </div>
              <div className="library-count" aria-live="polite">
                <span className="count-number">{arabicNumber(BOOKS.length).padStart(2, "٠")}</span>
                <span>عنوانًا<br />في الفهرس</span>
              </div>
            </div>

            <div className="preview-notice" role="note">
              <span className="notice-icon" aria-hidden="true">i</span>
              <p><strong>الفهرس مستورد:</strong> يضم {arabicNumber(BOOKS.length)} سجلًّا بعد إزالة التكرارات المطابقة من التصدير. ملفات الكتب نفسها غير مرفقة هنا، لذلك ستُفعّل القراءة والتنزيل بعد إضافة الملفات الفعلية.</p>
            </div>

            <div className="catalog-toolbar">
              <label className="search-box" htmlFor="book-search">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
                <input
                  ref={searchRef}
                  id="book-search"
                  type="search"
                  placeholder="ابحث عن كتاب أو كاتب..."
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <kbd>Ctrl K</kbd>
              </label>
              <label className="sort-box" htmlFor="book-sort">
                <span>ترتيب حسب</span>
                <select id="book-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="ترتيب الكتب">
                  <option value="featured">الاختيار المميّز</option>
                  <option value="title">العنوان: أ–ي</option>
                  <option value="author">اسم الكاتب: أ–ي</option>
                </select>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
              </label>
            </div>

            <div className="catalog-controls">
              <div className="filter-list" role="group" aria-label="تصفية حسب النوع">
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
              <div className="view-switch" role="group" aria-label="عرض الكتب">
                <button className={`view-button${view === "all" ? " is-active" : ""}`} type="button" aria-pressed={view === "all"} onClick={() => setView("all")}>
                  كل الكتب <span>{arabicNumber(BOOKS.length)}</span>
                </button>
                <button className={`view-button${view === "saved" ? " is-active" : ""}`} type="button" aria-pressed={view === "saved"} onClick={() => setView("saved")}>
                  <BookmarkIcon /> محفوظاتي <span>{arabicNumber(savedIds.length)}</span>
                </button>
              </div>
            </div>

            <div className="results-row">
              <p aria-live="polite">{summaryLabel} <span>·</span> {arabicNumber(visibleBooks.length)} {visibleBooks.length === 1 ? "عنوان" : "عناوين"}</p>
              <button className="clear-filters" type="button" hidden={!hasFilters} onClick={clearFilters}>
                مسح البحث والتصفية <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className="book-grid">
              {displayedBooks.map((book) => (
                <BookCard key={book.id} book={book} isSaved={savedIds.includes(book.id)} onToggleSave={toggleSaved} />
              ))}
            </div>
            {remainingBooks > 0 && (
              <div className="show-more-wrap">
                <button className="button button-outline show-more-button" type="button" onClick={() => setVisibleCount((count) => Math.min(count + 30, visibleBooks.length))}>
                  عرض المزيد <span>({arabicNumber(Math.min(remainingBooks, 30))} من {arabicNumber(remainingBooks)} متبقية)</span>
                </button>
              </div>
            )}
            {visibleBooks.length === 0 && (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">⌕</span>
                <h3>{view === "saved" && savedIds.length === 0 ? "لم تحفظ أي كتاب بعد" : "لم نعثر على هذا العنوان"}</h3>
                <p>{view === "saved" && savedIds.length === 0 ? "استخدم علامة الحفظ على أي كتاب لتجده هنا لاحقًا." : "جرّب كلمة أخرى، أو امسح التصفية لعرض الكتب من جديد."}</p>
                <button className="button button-outline" type="button" onClick={clearFilters}>عرض كل الكتب</button>
              </div>
            )}

            <div className="catalog-footer">
              <span className="footer-mark" aria-hidden="true">✳</span>
              <p>اختر عنوانًا، واترك الحكاية تأخذك إلى مكانٍ آخر.</p>
              <a className="round-arrow" href="#home" aria-label="العودة إلى أعلى الصفحة">
                <ArrowIcon down />
              </a>
            </div>
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="shell about-layout">
            <div className="about-mark" aria-hidden="true">
              <div className="about-mark-circle" />
              <span className="about-mark-star">✳</span>
              <span className="about-mark-word">الطرانيسي</span>
              <span className="about-mark-small">مساحةٌ للقراءة</span>
            </div>
            <div className="about-copy">
              <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> عن المكتبة</p>
              <h2 id="about-title">صفحةٌ لكل عنوان،<br /><span>ورحلةٌ تبدأ بك.</span></h2>
              <p>
                الطرانيسي للكتب مكتبةٌ عربية تجمع العناوين في فهرسٍ واضح. لكل كتاب صفحةٌ بتفاصيله، ومنها تبدأ القراءة أو تنزيل الملف حين يكون متاحًا.
              </p>
              <a className="button button-light" href="#library">
                <span>اكتشف الكتب</span>
                <ArrowIcon down />
              </a>
              <span className="about-footnote">اختَر كتابك التالي على مهل.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <a className="brand footer-brand" href="#home" aria-label="الطرانيسي للكتب — إلى الأعلى">
            <BrandMark />
            <span className="brand-copy">
              <span className="brand-name"><strong>الطرانيسي</strong> للكتب</span>
              <span className="brand-tagline">كتابٌ يرافق الرحلة</span>
            </span>
          </a>
          <p className="footer-quote">خذ كتابًا، واترك الطريق يأخذك.</p>
          <a className="footer-top" href="#home">إلى الأعلى <span aria-hidden="true">↑</span></a>
          <span className="copyright">© الطرانيسي للكتب</span>
        </div>
      </footer>

      <div className={`toast${toast ? " is-visible" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
