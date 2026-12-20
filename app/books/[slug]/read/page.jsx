import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookById } from "../../../../lib/books.js";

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
        <header className="reader-header shell">
          <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
          <Link className="back-link" href={`/books/${book.id}`}><span aria-hidden="true">→</span> صفحة الكتاب</Link>
        </header>
        <section className="reader-empty shell">
          <span className="reader-empty-icon" aria-hidden="true">▤</span>
          <p className="eyebrow"><span className="eyebrow-dot" /> قارئ الكتب</p>
          <h1>ملف القراءة غير موجود</h1>
          <p>وصلتنا بيانات «{book.title}» واسم ملفه، لكن ملف PDF نفسه غير مرفق؛ لذلك لا يمكن عرضه أو تنزيله حتى يُضاف إلى المكتبة.</p>
          <div className="reader-empty-actions">
            <Link className="button button-primary" href={`/books/${book.id}`}>تفاصيل الكتاب</Link>
            <Link className="button button-secondary" href="/#catalog">العودة إلى الفهرس</Link>
          </div>
        </section>
      </main>
    );
  }

  if (book.fileType !== "pdf") {
    return (
      <main className="reader-page">
        <header className="reader-header shell">
          <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
          <Link className="back-link" href={`/books/${book.id}`}><span aria-hidden="true">→</span> صفحة الكتاب</Link>
        </header>
        <section className="reader-empty shell">
          <span className="reader-empty-icon" aria-hidden="true">ZIP</span>
          <p className="eyebrow"><span className="eyebrow-dot" /> ملف مضغوط</p>
          <h1>هذا الأرشيف لا يُعرض داخل المتصفح</h1>
          <p>نزّل الملف وافتحه باستخدام تطبيق يدعم ملفات ZIP.</p>
          <a className="button button-primary" href={book.fileUrl} download>تنزيل الأرشيف</a>
        </section>
      </main>
    );
  }

  return (
    <main className="reader-page reader-page-open">
      <header className="reader-header reader-header-open">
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
