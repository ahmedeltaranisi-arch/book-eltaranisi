"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const BOT_URL = "https://t.me/moroor_abir_bot";

// بيانات معاينة لتجربة الواجهة فقط؛ تُستبدل بفهرس البوت بعد استيراده.
const BOOKS = [
  {
    id: "al-ayyam",
    title: "الأيام",
    author: "طه حسين",
    category: "سيرة",
    label: "سيرة ذاتية",
    description: "يستعيد طه حسين طفولته ورحلته الأولى في طلب المعرفة، بلغةٍ نابضة بالتفاصيل.",
    cover: "cover-olive",
    symbol: "٠١",
  },
  {
    id: "hayy-bin-yaqzan",
    title: "حيّ بن يقظان",
    author: "ابن طفيل",
    category: "فلسفة",
    label: "رحلة فكرية",
    description: "تأملٌ في رحلة عقلٍ ينمو وحده، ويكتشف أسئلته عن الإنسان والكون والمعرفة.",
    cover: "cover-sand",
    symbol: "✳",
  },
  {
    id: "risalat-al-ghufran",
    title: "رسالة الغفران",
    author: "أبو العلاء المعرّي",
    category: "أدب",
    label: "أدب عربي",
    description: "رحلةٌ تخيّلية ثرية باللغة والخيال، تتنقّل بين الشعراء وأسئلة الأدب والحياة.",
    cover: "cover-wine",
    symbol: "٠٣",
  },
  {
    id: "kalila-wa-dimna",
    title: "كليلة ودمنة",
    author: "ابن المقفّع",
    category: "تراث",
    label: "حكايات تراثية",
    description: "حكايات على ألسنة الحيوان، تحمل في طيّاتها حكمةً في الأخلاق وتدبير الشأن.",
    cover: "cover-blue",
    symbol: "❧",
  },
  {
    id: "al-nazarat",
    title: "النظرات",
    author: "مصطفى لطفي المنفلوطي",
    category: "أدب",
    label: "مقالات وخواطر",
    description: "خواطر ومقالات أدبية تقترب من النفس والحياة بلغةٍ وجدانية رقيقة.",
    cover: "cover-rose",
    symbol: "٠٥",
  },
  {
    id: "rasail-al-ahzan",
    title: "رسائل الأحزان",
    author: "مصطفى صادق الرافعي",
    category: "أدب",
    label: "نثر أدبي",
    description: "نصوص وجدانية تتأمل الحب واللغة والروح، في أسلوب الرافعي الشاعري.",
    cover: "cover-clay",
    symbol: "✧",
  },
  {
    id: "al-aghani",
    title: "الأغاني",
    author: "أبو الفرج الأصفهاني",
    category: "تراث",
    label: "موسوعة تراثية",
    description: "أخبار الشعراء والرواة والغناء العربي في موسوعةٍ واسعة من الحكايات.",
    cover: "cover-ink",
    symbol: "٠٧",
  },
  {
    id: "diwan-al-mutannabi",
    title: "ديوان المتنبّي",
    author: "أبو الطيّب المتنبّي",
    category: "شعر",
    label: "ديوان شعر",
    description: "قصائد شاعرٍ تركت أبياتها أثرًا راسخًا في الذاكرة العربية.",
    cover: "cover-lilac",
    symbol: "✳",
  },
  {
    id: "al-muqaddimah",
    title: "المقدّمة",
    author: "عبد الرحمن بن خلدون",
    category: "تاريخ وفكر",
    label: "فكر وتاريخ",
    description: "قراءة تأسيسية في العمران والدولة وتحولات المجتمعات عبر الزمن.",
    cover: "cover-moss",
    symbol: "٠٩",
  },
];

const CATEGORIES = ["الكل", ...new Set(BOOKS.map((book) => book.category))];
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

function ExternalArrow({ down = false }) {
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
      <div className={`book-cover ${book.cover}`} aria-hidden="true">
        <span className="cover-index">{book.symbol}</span>
        <span className="cover-kicker">الطرانيسي للكتب</span>
        <span className="cover-title">{book.title}</span>
        <span className="cover-rule" />
        <span className="cover-author">{book.author}</span>
        <span className="cover-orbit" />
      </div>
      <button
        className={`save-button${isSaved ? " is-saved" : ""}`}
        type="button"
        aria-label={`${isSaved ? "إزالة من" : "إضافة إلى"} محفوظاتي: ${book.title}`}
        aria-pressed={isSaved}
        onClick={() => onToggleSave(book.id)}
      >
        <BookmarkIcon filled={isSaved} />
      </button>
      <div className="book-details">
        <div className="book-meta">
          <span className="book-category">{book.category}</span>
          <span className="book-label">{book.label}</span>
        </div>
        <h3>{book.title}</h3>
        <p className="book-author">بقلم {book.author}</p>
        <p className="book-description">{book.description}</p>
        <a className="book-link" href={BOT_URL} target="_blank" rel="noreferrer">
          <span>تابع في البوت</span>
          <ExternalArrow />
        </a>
      </div>
    </article>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [view, setView] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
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

  const visibleBooks = useMemo(() => {
    const normalizedQuery = normalizeArabic(query);
    let result = BOOKS.filter((book) => {
      const matchesCategory = activeCategory === "الكل" || book.category === activeCategory;
      const matchesView = view !== "saved" || savedIds.includes(book.id);
      const searchableText = normalizeArabic(`${book.title} ${book.author} ${book.category} ${book.label} ${book.description}`);
      const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery);
      return matchesCategory && matchesView && matchesQuery;
    });

    if (sortBy === "title") {
      result = [...result].sort((first, second) => first.title.localeCompare(second.title, "ar-EG"));
    } else if (sortBy === "author") {
      result = [...result].sort((first, second) => first.author.localeCompare(second.author, "ar-EG"));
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
            <a href="#about" onClick={closeMenu}>عن الفكرة</a>
            <a href={BOT_URL} target="_blank" rel="noreferrer" onClick={closeMenu}>بوت عابر</a>
          </nav>

          <a className="button button-small button-ink header-cta" href={BOT_URL} target="_blank" rel="noreferrer">
            <span>افتح البوت</span>
            <ExternalArrow />
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="shell hero-layout">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> مساحةٌ للقراءة على الطريق</p>
              <h1 id="hero-title">
                <span>أنتَ في الدّنيا عابرٌ،</span>
                <span>وعابرُ السّبيلِ</span>
                <span className="title-accent">لا يَتَوَطَّن.</span>
              </h1>
              <p className="hero-description">
                لكنّ كتابًا جيّدًا يعرف كيف يرافق الطريق. تصفّح الفهرس، اعثر على حكايتك القادمة، وتابع الرحلة من بوت عابر.
              </p>
              <div className="hero-actions">
                <a className="button button-ink" href="#library">
                  <span>تصفّح الكتب</span>
                  <ExternalArrow down />
                </a>
                <a className="text-link" href="#about">عن المكتبة <span aria-hidden="true">←</span></a>
              </div>
              <div className="hero-caption">
                <span className="caption-rule" />
                <span>«كلّ كتابٍ طريقٌ صغير إلى مكانٍ آخر.»</span>
              </div>
            </div>

            <div className="hero-art" role="img" aria-label="رسم تجريدي لكتب مفتوحة على الطريق">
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
                <span>للرحّالة<br />بين السطور</span>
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
                <p className="section-intro">ابحث بالعنوان أو الكاتب، ثم اختر ما يرافق رحلتك القادمة.</p>
              </div>
              <div className="library-count" aria-live="polite">
                <span className="count-number">{arabicNumber(BOOKS.length).padStart(2, "٠")}</span>
                <span>عنوانًا<br />في المعاينة</span>
              </div>
            </div>

            <div className="preview-notice" role="note">
              <span className="notice-icon" aria-hidden="true">i</span>
              <p><strong>نسخة تصميم تجريبية:</strong> العناوين الظاهرة أمثلة لعرض شكل المكتبة، وتُستبدل بفهرس كتب البوت عند توافر قائمته.</p>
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
              {visibleBooks.map((book) => (
                <BookCard key={book.id} book={book} isSaved={savedIds.includes(book.id)} onToggleSave={toggleSaved} />
              ))}
            </div>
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
              <p>لم تجد ما تبحث عنه؟ قد تكون رحلتك التالية <a href={BOT_URL} target="_blank" rel="noreferrer">في البوت مباشرةً</a>.</p>
              <a className="round-arrow" href={BOT_URL} target="_blank" rel="noreferrer" aria-label="افتح بوت عابر">
                <ExternalArrow />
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
              <span className="about-mark-small">مكتبةٌ على الطريق</span>
            </div>
            <div className="about-copy">
              <p className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> عن الفكرة</p>
              <h2 id="about-title">من البوت إلى الرفّ،<br /><span>ومن الرفّ إليك.</span></h2>
              <p>
                الطرانيسي للكتب مساحةٌ ترتّب عناوين الكتب التي يشاركها بوت «أنتَ في الدّنيا عابرٌ» في فهرسٍ سهل التصفّح. ابحث، اكتشف، ثم تابع طريقك إلى المصدر.
              </p>
              <a className="button button-light" href={BOT_URL} target="_blank" rel="noreferrer">
                <span>زور البوت على تيليجرام</span>
                <ExternalArrow />
              </a>
              <span className="about-footnote">«وعابرُ السّبيلِ لا يَتَوَطَّن.»</span>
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
