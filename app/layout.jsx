import "./globals.css";

export const metadata = {
  title: "الطرانيسي للكتب — كتابٌ يرافق الرحلة",
  description:
    "الطرانيسي للكتب — فهرس عربي أنيق للكتب، يساعدك أن تجد عنوانك وتتابع رحلتك من بوت عابر.",
};

export const viewport = {
  themeColor: "#f6f3ec",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
