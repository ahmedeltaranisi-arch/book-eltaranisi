import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS, getBookById } from "../../../lib/books.js";

export function generateStaticParams() {
  return BOOKS.map((book) => ({ slug: book.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = getBookById(slug);
  if (!book) return { title: "الكتاب غير موجود | الطرانيسي للكتب" };
  return {
    title: `${book.title} | الطرانيسي للكتب`,
    description: book.description,
  };
}

export default async function BookPage({ params }) {
  const { slug } = await params;
  const book = getBookById(slug);
  if (!book) notFound();

  return (
    <main className="book-detail-page">
      <header className="detail-header">
        <div className="shell detail-header-inner">
          <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
          <Link className="back-link" href="/#library"><span aria-hidden="true">←</span> رجوع إلى المكتبة</Link>
        </div>
      </header>

      <div className="shell">
        <nav className="detail-breadcrumb" aria-label="مسار الصفحة">
          <Link href="/#library">المكتبة</Link>
          <span aria-hidden="true">/</span>
          <span>{book.title}</span>
        </nav>

        <section className="book-detail-layout" aria-labelledby="book-title">
          <div className={`detail-cover ${book.cover}`} aria-label={`غلاف ${book.title}`} role="img">
            <span className="detail-cover-kicker">الطرانيسي للكتب</span>
            <span className="detail-cover-symbol">{book.symbol}</span>
            <span className="detail-cover-title">{book.title}</span>
            <span className="detail-cover-rule" />
            <span className="detail-cover-author">{book.author}</span>
            <span className="detail-cover-orbit" />
          </div>

          <div className="book-detail-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {book.category}</p>
            <h1 id="book-title">{book.title}</h1>
            <p className="detail-author">بقلم <strong>{book.author}</strong></p>
            <p className="detail-description">{book.description}</p>

            <div className="book-detail-actions">
              {book.fileUrl ? (
                <>
                  <Link className="button button-ink" href={`/books/${book.id}/read`}>
                    <span>عرض الكتاب</span>
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M11 5l5 5-5 5" /></svg>
                  </Link>
                  <a className="button button-outline" href={book.fileUrl} download>
                    <span>تنزيل الكتاب</span>
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10m-4-4 4 4 4-4M4 16h12" /></svg>
                  </a>
                </>
              ) : (
                <>
                  <button className="button button-ink" type="button" disabled>عرض الكتاب</button>
                  <button className="button button-outline" type="button" disabled>تنزيل الكتاب</button>
                </>
              )}
            </div>
            {book.fileUrl ? (
              <p className="file-status file-status-ready"><span aria-hidden="true">✓</span> الملف متاح للقراءة والتنزيل.</p>
            ) : (
              <p className="file-status"><span aria-hidden="true">i</span> ملف هذا العنوان لم يُضف بعد؛ ستظهر خيارات القراءة والتنزيل عند إرفاقه.</p>
            )}

            <dl className="book-facts">
              <div><dt>التصنيف</dt><dd>{book.category}</dd></div>
              <div><dt>النوع</dt><dd>{book.label}</dd></div>
              <div><dt>الكاتب</dt><dd>{book.author}</dd></div>
            </dl>
          </div>
        </section>

        <div className="detail-bottom-link">
          <span>تبحث عن كتابٍ آخر؟</span>
          <Link href="/#library">عد إلى الفهرس <span aria-hidden="true">←</span></Link>
        </div>
      </div>
    </main>
  );
}
