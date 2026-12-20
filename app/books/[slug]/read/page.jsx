import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS, getBookById } from "../../../../lib/books.js";

export function generateStaticParams() {
  return BOOKS.map((book) => ({ slug: book.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = getBookById(slug);
  return { title: book ? `قراءة ${book.title} | الطرانيسي للكتب` : "الكتاب غير موجود | الطرانيسي للكتب" };
}

export default async function ReadBookPage({ params }) {
  const { slug } = await params;
  const book = getBookById(slug);
  if (!book) notFound();

  if (!book.fileUrl) {
    return (
      <main className="reader-page">
        <header className="reader-header">
          <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
          <Link className="back-link" href={`/books/${book.id}`}><span aria-hidden="true">←</span> صفحة الكتاب</Link>
        </header>
        <section className="reader-empty shell">
          <span className="reader-empty-icon" aria-hidden="true">▤</span>
          <p className="eyebrow"><span className="eyebrow-dot" /> قارئ الكتب</p>
          <h1>ملف الكتاب غير متاح بعد</h1>
          <p>أضف ملف الكتاب إلى المكتبة لتفعيل القراءة المباشرة وخيار التنزيل.</p>
          <Link className="button button-ink" href={`/books/${book.id}`}>العودة إلى تفاصيل الكتاب</Link>
        </section>
      </main>
    );
  }

  if (book.fileType !== "pdf") {
    return (
      <main className="reader-page">
        <header className="reader-header">
          <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
          <Link className="back-link" href={`/books/${book.id}`}><span aria-hidden="true">←</span> صفحة الكتاب</Link>
        </header>
        <section className="reader-empty shell">
          <span className="reader-empty-icon" aria-hidden="true">▤</span>
          <p className="eyebrow"><span className="eyebrow-dot" /> قارئ الكتب</p>
          <h1>هذا الملف لا يُعرض داخل المتصفح</h1>
          <p>يمكنك تنزيل نسخة الكتاب من صفحة التفاصيل وفتحها بالتطبيق المناسب.</p>
          <a className="button button-ink" href={book.fileUrl} download>تنزيل الكتاب</a>
        </section>
      </main>
    );
  }

  return (
    <main className="reader-page reader-page-open">
      <header className="reader-header">
        <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
        <span className="reader-title">{book.title}</span>
        <div className="reader-actions">
          <Link className="back-link" href={`/books/${book.id}`}>تفاصيل الكتاب</Link>
          <a className="reader-download" href={book.fileUrl} download>تنزيل PDF</a>
        </div>
      </header>
      <iframe className="pdf-reader" src={`${book.fileUrl}#toolbar=1&navpanes=0`} title={`قارئ ${book.title}`} />
    </main>
  );
}
