import "./globals.css";
import "./books.css";
import "./catalog.css";

export const metadata = {
  title: "الطرانيسي للكتب — كتابٌ يرافق الرحلة",
  description:
    "الطرانيسي للكتب — مكتبة عربية للبحث في العناوين وفتح صفحة مستقلة لكل كتاب للقراءة أو التنزيل.",
};

export const viewport = {
  themeColor: "#0a0e12",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
