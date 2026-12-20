const THEMES = {
  "cover-olive": { base: "#0d211e", deep: "#183b34", glow: "#456454", accent: "#d6b66f", text: "#f5ecd7" },
  "cover-sand": { base: "#282116", deep: "#4a3927", glow: "#876a46", accent: "#e3c78e", text: "#fff3d7" },
  "cover-wine": { base: "#26131d", deep: "#4d2637", glow: "#8a4961", accent: "#e3ad9e", text: "#fff0e8" },
  "cover-blue": { base: "#101b2c", deep: "#213757", glow: "#49648a", accent: "#b9c9e4", text: "#edf2fb" },
  "cover-rose": { base: "#261920", deep: "#513142", glow: "#845b6c", accent: "#e9b9bd", text: "#fff0ed" },
  "cover-clay": { base: "#281a16", deep: "#56362a", glow: "#94634b", accent: "#e7b68f", text: "#fff0df" },
  "cover-ink": { base: "#11141d", deep: "#272b3a", glow: "#51566d", accent: "#c6bfdc", text: "#f1effa" },
  "cover-lilac": { base: "#1c1727", deep: "#3c2f52", glow: "#73608e", accent: "#d4b9e8", text: "#f8f0ff" },
  "cover-moss": { base: "#142019", deep: "#304536", glow: "#587d5d", accent: "#c9d09a", text: "#f3f3d9" },
};

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapTitle(value, maxChars = 18, maxLines = 3) {
  const words = String(value || "كتاب بلا عنوان").trim().split(/\s+/);
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if ([...candidate].length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (current && lines.length < maxLines) lines.push(current);
  const included = lines.join(" ");
  const truncated = included.length < String(value || "").trim().length;
  if (truncated && lines.length) {
    const last = [...lines.at(-1)];
    lines[lines.length - 1] = `${last.slice(0, Math.max(last.length - 1, 1)).join("")}…`;
  }
  return lines;
}

function makeIllustratedCover(book) {
  const theme = THEMES[book.cover] || THEMES["cover-olive"];
  const titleLines = wrapTitle(book.title);
  const titleMarkup = titleLines.map((line, index) => (
    `<text x="180" y="294" dy="${index * 39}" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" fill="${theme.text}" font-family="Tahoma, Arial, sans-serif" font-size="${titleLines.length > 2 ? 25 : 29}" font-weight="700">${escapeXml(line)}</text>`
  )).join("");
  const category = escapeXml(book.category || "كتب متنوعة");
  const author = escapeXml(book.author || "الطرانيسي للكتب");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="360" height="480">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${theme.base}"/><stop offset=".58" stop-color="${theme.deep}"/><stop offset="1" stop-color="${theme.base}"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="${theme.glow}" stop-opacity=".8"/><stop offset="1" stop-color="${theme.glow}" stop-opacity="0"/></radialGradient>
      <pattern id="geometry" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M18 0 36 18 18 36 0 18Z M18 9 27 18 18 27 9 18Z" fill="none" stroke="${theme.accent}" stroke-opacity=".17" stroke-width=".8"/></pattern>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".52"/></linearGradient>
    </defs>
    <rect width="360" height="480" fill="url(#bg)"/>
    <rect width="360" height="480" fill="url(#geometry)" opacity=".66"/>
    <circle cx="186" cy="184" r="156" fill="url(#glow)" opacity=".88"/>
    <path d="M28 480V225C28 138 96 72 180 72s152 66 152 153v255" fill="none" stroke="${theme.accent}" stroke-opacity=".42" stroke-width="1.5"/>
    <path d="M57 480V238c0-69 55-124 123-124s123 55 123 124v242" fill="${theme.accent}" fill-opacity=".035" stroke="${theme.accent}" stroke-opacity=".24" stroke-width="1"/>
    <circle cx="180" cy="183" r="74" fill="none" stroke="${theme.accent}" stroke-opacity=".33"/>
    <circle cx="180" cy="183" r="54" fill="none" stroke="${theme.accent}" stroke-opacity=".2" stroke-dasharray="1 7" stroke-linecap="round"/>
    <path d="M180 126 190 173 237 183 190 193 180 240 170 193 123 183 170 173Z" fill="${theme.accent}" fill-opacity=".76"/>
    <circle cx="180" cy="183" r="11" fill="${theme.text}" fill-opacity=".85"/>
    <path d="M44 46h38M278 46h38M44 434h38M278 434h38" stroke="${theme.accent}" stroke-opacity=".62"/>
    <text x="180" y="61" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" fill="${theme.text}" fill-opacity=".78" font-family="Tahoma, Arial, sans-serif" font-size="12" letter-spacing="1">الطرانيسي للكتب</text>
    <rect x="74" y="253" width="212" height="126" rx="12" fill="url(#shade)"/>
    ${titleMarkup}
    <path d="M143 404h74" stroke="${theme.accent}" stroke-width="1.4" stroke-linecap="round"/>
    <text x="180" y="426" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" fill="${theme.text}" fill-opacity=".75" font-family="Tahoma, Arial, sans-serif" font-size="12">${author}</text>
    <text x="180" y="457" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" fill="${theme.accent}" fill-opacity=".78" font-family="Tahoma, Arial, sans-serif" font-size="10">${category} · غلاف توضيحي</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export default function BookCoverArt({ book, className = "" }) {
  const hasOriginalCover = Boolean(book.coverImage);
  const source = book.coverImage || makeIllustratedCover(book);

  return (
    <div className={`book-cover-art ${className}`.trim()}>
      <img
        src={source}
        alt={hasOriginalCover ? `غلاف كتاب ${book.title}` : `غلاف فني توضيحي لكتاب ${book.title}`}
        loading="lazy"
        decoding="async"
      />
      {!hasOriginalCover && <span className="cover-art-note" aria-hidden="true">غلاف توضيحي</span>}
    </div>
  );
}
