import Link from "next/link";
import { notFound } from "next/navigation";
import BookCoverArt from "../../../components/book-cover.jsx";
import { getBookById } from "../../../lib/books.js";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = getBookById(slug);
  if (!book) return { title: "الكتاب غير موجود | الطرانيسي للكتب" };
  return {
    title: `${book.title} | الطرانيسي للكتب`,
    description: book.description,
  };
}

function FileIcon({ download = false }) {
  return download ? (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 3v10m-4-4 4 4 4-4M4 16h12" /></svg>
  ) : (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 5.5c2.8-.8 5.2-.3 7 1.5v10c-1.8-1.8-4.2-2.3-7-1.5v-10Zm14 0c-2.8-.8-5.2-.3-7 1.5v10c1.8-1.8 4.2-2.3 7-1.5v-10Z" /></svg>
  );
}

export default async function BookPage({ params }) {
  const { slug } = await params;
  const book = getBookById(slug);
  if (!book) notFound();

  const isAvailable = Boolean(book.fileUrl);
  const isPdf = book.fileType === "pdf";

  return (
    <main className="book-detail-page">
      <header className="detail-header">
        <div className="shell detail-header-inner">
          <Link className="detail-brand" href="/">الطرانيسي <span>للكتب</span></Link>
          <Link className="back-link" href="/#catalog"><span aria-hidden="true">→</span> رجوع إلى المكتبة</Link>
        </div>
      </header>

      <div className="shell detail-shell">
        <nav className="detail-breadcrumb" aria-label="مسار الصفحة">
          <Link href="/#catalog">المكتبة</Link>
          <span aria-hidden="true">/</span>
          <span>{book.title}</span>
        </nav>

        <section className="book-detail-layout" aria-labelledby="book-title">
          <div className="detail-cover-column">
            <BookCoverArt book={book} className="detail-cover-art" />
            {!book.coverImage && <p className="cover-disclaimer">تصميم غلاف توضيحي — صورة الغلاف الأصلية غير مرفقة</p>}
          </div>

          <div className="book-detail-copy">
            <span className="detail-category">{book.category}</span>
            <h1 id="book-title">{book.title}</h1>
            <p className="detail-author">{book.author ? <>بقلم <strong>{book.author}</strong></> : "بيانات المؤلف غير متاحة في الفهرس"}</p>
            <p className="detail-description">{book.description}</p>

            <dl className="book-facts">
              <div><dt>الصيغة</dt><dd>{isPdf ? "PDF" : "ZIP"}</dd></div>
              <div><dt>حجم النسخة</dt><dd>{book.label.replace(/^PDF\s*·\s*|^ZIP\s*·\s*/i, "")}</dd></div>
              <div><dt>التصنيف</dt><dd>{book.category}</dd></div>
              <div><dt>اسم الملف</dt><dd dir="auto">{book.fileName}</dd></div>
            </dl>

            <div className="book-detail-actions">
              {isAvailable ? (
                <>
                  {isPdf && (
                    <Link className="button button-primary" href={`/books/${book.id}/read`}>
                      <FileIcon />
                      <span>اقرأ الكتاب</span>
                    </Link>
                  )}
                  <a className="button button-secondary" href={book.fileUrl} download>
                    <FileIcon download />
                    <span>تنزيل {isPdf ? "PDF" : "الملف"}</span>
                  </a>
                </>
              ) : (
                <>
                  <button className="button button-primary" type="button" disabled title="ملف الكتاب الأصلي غير مرفق">
                    <FileIcon />
                    <span>القراءة غير متاحة</span>
                  </button>
                  <button className="button button-secondary" type="button" disabled title="ملف الكتاب الأصلي غير مرفق">
                    <FileIcon download />
                    <span>التنزيل غير متاح</span>
                  </button>
                </>
              )}
            </div>

            <div className={`file-status${isAvailable ? " file-status-ready" : ""}`} role="status">
              <span className="file-status-dot" aria-hidden="true" />
              {isAvailable
                ? "الملف مرتبط بالصفحة وجاهز للفتح أو التنزيل."
                : "الفهرس يحتوي بيانات العنوان فقط. ملف PDF الأصلي غير موجود في الملفات المرفوعة، لذلك القراءة والتنزيل غير مفعّلين بعد."}
            </div>

            <Link className="detail-bottom-link" href="/#catalog">
              <span>تبحث عن عنوان آخر؟</span>
              <span>عد إلى الفهرس <span aria-hidden="true">←</span></span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
