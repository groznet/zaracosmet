# ZARA Cosmet — Project Specification (CLAUDE.md)

> **Document purpose:** Single source of truth for the ZARA cosmetics website.
> Written for humans (client, developer) and AI coding assistants (Claude CLI).
> Sections marked **[DECIDED]** are fixed. Sections marked **[DEFAULT]** are working assumptions.

---

## 1. Overview

| Field | Value |
|---|---|
| Project name | ZARA Cosmet |
| Client | ZARA — Интернет магазин косметики |
| Developer | Kerim @ GrozNet |
| Type | Static catalog site (no backend, no cart) |
| Status | In Development |
| UI language | Russian |
| Domain | zaracosmet.ru |
| Hosting | GitHub Pages |

### One-sentence summary

ZARA — интернет-магазин оригинальной косметики в Грозном для розничных и оптовых покупателей. Заказы принимаются через WhatsApp и Telegram.

---

## 2. Business Information

| Field | Value |
|---|---|
| Company | ZARA Cosmet |
| Industry | Cosmetics & Beauty |
| Location | ул. Лорсанова, 1Б/1, г. Грозный, РТЦ Беркат (возле Автостанции) |
| Phone / WhatsApp | +7 (928) 479-38-89, +7 (928) 953-38-33 |
| Telegram | @zaracosmet — https://t.me/zaracosmet |
| Email | info@zaracosmet.ru |
| Hours | 8:00 – 20:00, ежедневно |
| Target audience | Женщины 18–45 лет, розничные и оптовые покупатели |

---

## 3. Tech Stack [DECIDED]

| Layer | Technology |
|---|---|
| Generator | Hugo (extended, v0.164+) — theme `themes/zaracosmet/`, new template system (v0.146+) |
| Styling | TailwindCSS via local runtime `/assets/js/localTailwind.js` (no CDN, no hardcoded hex colors) |
| Interactivity | Alpine.js (menus, modals, filters, tabs) |
| Data | JSON files in `/data/` — read by Hugo at build time (`hugo.Data`) and published as `/data/*.json` for Alpine.js |
| Hosting | GitHub Pages, built by GitHub Actions (`.github/workflows/hugo.yml`) |
| Versioning | GitHub |
| Analytics | Yandex Metrika |
| Media | External: `files.groznet.com/zaracosmet/` |

### Rules [DECIDED]
- **No backend, no server, no database.** All data lives in JSON files. Hugo builds static HTML; GitHub Actions deploys it.
- **No hardcoded hex or RGB colors.** Use only Tailwind semantic color tokens.
- **Alpine.js only where needed** — menus, accordions, modals, search, filters.
- **No jQuery, no Bootstrap.**
- **All forms are disabled** (152-ФЗ compliance). Show this notice exactly:

```html
<div class="text-sm text-muted mt-3 border border-muted/30 rounded-lg px-4 py-3">
  Форма временно отключена. Данные не собираются и не обрабатываются
  в соответствии с ФЗ-152 «О персональных данных».
</div>
```

- Orders are taken via **WhatsApp and Telegram buttons only.**
- `prefers-reduced-motion` must be respected on every animation.
- One `<h1>` per page. Unique `<title>` and `<meta name="description">` per page.

---

## 4. Product Categories [DECIDED]

| # | Category (RU) | Slug |
|---|---|---|
| 1 | Уход за кожей | `skincare` |
| 2 | Макияж | `makeup` |
| 3 | Уход за волосами | `haircare` |
| 4 | Уход за телом | `bodycare` |
| 5 | Парфюмерия | `perfume` |
| 6 | Уход за ногтями | `nailcare` |
| 7 | Инструменты и аксессуары | `accessories` |
| 8 | Уход для мужчин | `men` |
| 9 | Защита от солнца | `sun-protection` |
| 10 | Подарочные наборы | `gift-sets` |

> Note: "Уход за волосами только от Ollin" — Ollin is a priority brand in haircare.

---

## 5. Page List [DECIDED]

| Page | URL | Notes |
|---|---|---|
| Главная | `/` | Hero, featured categories, popular products, benefits, testimonials |
| Каталог | `/catalog/` | All products grid, sidebar filters |
| Категория | `/catalog/{slug}/` | Filtered products by category |
| Товар | `/product/{slug}/` | Product detail page |
| Бренды | `/brands/` | Brand catalog (optional) |
| Блог | `/blog/` | Beauty tips, product reviews |
| Статья | `/blog/{slug}/` | Individual article |
| FAQ | `/faq/` | Frequently asked questions |
| О компании | `/about/` | Brand story, mission, advantages |
| Доставка и оплата | `/delivery/` | Purchase conditions |
| Гарантия и возврат | `/warranty/` | Returns and guarantees |
| Контакты | `/contact/` | Map, socials, contact form (disabled) |
| Политика | `/privacy/` | 152-ФЗ privacy policy |
| Условия | `/terms/` | Terms of use |

---

## 6. Project Structure [DECIDED]

```
project-root/
│
├─ hugo.toml                       # Site config; mounts data/ → /data/*.json (public)
├─ .github/workflows/hugo.yml      # Build + deploy to GitHub Pages on push to main
│
├─ data/                           # SINGLE SOURCE OF TRUTH for site data
│   ├─ settings.json               # Phones, WhatsApp, Telegram, address, hours, Metrika ID
│   ├─ categories.json             # Category metadata
│   └─ products.json               # All products
│
├─ content/
│   ├─ _index.md                   # Главная
│   ├─ catalog/
│   │   ├─ _index.md               # /catalog/
│   │   └─ _content.gotmpl         # Content adapter → /catalog/{slug}/ from categories.json
│   ├─ product/
│   │   ├─ _index.md               # (not rendered)
│   │   └─ _content.gotmpl         # Content adapter → /product/{slug}/ from products.json
│   ├─ blog/                       # _index.md + one Markdown file per post → /blog/{slug}/
│   └─ about.md, contact.md, …     # Front matter only: title, seo_title, description
│
├─ static/
│   └─ CNAME                       # zaracosmet.ru
│
└─ themes/zaracosmet/
    ├─ layouts/
    │   ├─ baseof.html             # <head>, Tailwind config, topbar/header/footer, WhatsApp FAB, scripts
    │   ├─ home.html               # Homepage sections
    │   ├─ page.html, section.html # Fallback for plain Markdown pages (privacy, terms)
    │   ├─ 404.html
    │   ├─ catalog/section.html    # /catalog/
    │   ├─ catalog/page.html       # /catalog/{slug}/
    │   ├─ product/page.html       # /product/{slug}/
    │   ├─ {about,contact,…}/page.html  # Info pages (markup lives in the layout)
    │   └─ _partials/              # topbar, header, footer, hero, popular-cats, featured-products,
    │                              # benefits, testimonials, newsletter, catalog, product-card,
    │                              # wa-link, seo, metrika, catalog-head
    └─ static/assets/
        ├─ css/main.css            # Custom classes (header-gradient, nav-link, product-card, …)
        ├─ js/localTailwind.js     # Tailwind runtime (use this, not the CDN)
        ├─ js/main.js              # Search, catalog filters (Alpine), 152-ФЗ form guard
        └─ images/                 # brands/*.svg, hero-1.webp, placeholder.svg
```

### Template rules
- Use the Hugo ≥0.146 template system (see patriot95 `new_hugo_layout_rules.md`): `_partials/`, `home.html`, `baseof.html` — no `_default/`.
- Read data with `hugo.Data.products` / `hugo.Data.settings` (`site.Data` is deprecated).
- Contact details are never hardcoded in templates — always `hugo.Data.settings`.
- WhatsApp links: `{{ partial "wa-link.html" $title }}` (or `""` for a plain chat link).
- Product card markup exists twice: `_partials/product-card.html` (Hugo) and `productCard()` in `main.js` (catalog filtering). Keep them in sync.
- SEO: set `seo_title` and `description` in front matter; `_partials/seo.html` renders them.

---

## 7. Data Structure

### data/settings.json
```json
{
  "site_name": "ZARA Cosmet",
  "domain": "zaracosmet.ru",
  "phone_1": "+79284793889",
  "phone_2": "+79289533833",
  "whatsapp": "+79284793889",
  "telegram": "https://t.me/zaracosmet",
  "email": "info@zaracosmet.ru",
  "address": "ул. Лорсанова, 1Б/1, г. Грозный, РТЦ Беркат",
  "hours": "8:00 – 20:00",
  "yandex_metrika_id": ""
}
```

### data/products.json — one entry per product
```json
{
  "slug": "ollin-shampoo-moisture",
  "title": "Ollin Шампунь увлажняющий",
  "brand": "Ollin",
  "category": "haircare",
  "price": 850,
  "price_label": "850 ₽",
  "wholesale": true,
  "featured": false,
  "in_stock": true,
  "short_description": "Шампунь для глубокого увлажнения сухих волос",
  "description": "...",
  "featured_image": "https://files.groznet.com/zaracosmet/products/ollin-shampoo-moisture/main.jpg",
  "images": [
    "https://files.groznet.com/zaracosmet/products/ollin-shampoo-moisture/1.jpg"
  ],
  "tags": ["ollin", "увлажнение", "шампунь"],
  "volume": "250 мл"
}
```

### data/categories.json
```json
[
  { "slug": "haircare", "title": "Уход за волосами", "icon": "💆", "image": "...", "count": 0 }
]
```

---

## 8. Design System

### Visual Style
- **Clean, modern beauty aesthetic** — white backgrounds, soft neutrals, accent color (rose/pink family)
- High-quality product photography
- Clear price labels, prominent WhatsApp/Telegram CTAs
- Professional yet approachable — works for both retail shoppers and wholesale buyers

### Color Tokens (Tailwind semantic — no hardcoded values)
- Background: `bg-white`, `bg-neutral-50`
- Text: `text-neutral-900`, `text-neutral-600`
- Accent: `text-rose-600`, `bg-rose-600`, `hover:bg-rose-700`
- Border: `border-neutral-200`
- Muted: `text-neutral-400`

### Typography
- Headings: bold, clean sans-serif (Inter or system-ui)
- Body: readable, 16px base
- Prices: prominent, semibold

### Components
- Product cards: image → brand → title → price → "Заказать" button (WhatsApp)
- Category pills: horizontal scroll on mobile
- Sidebar filters: desktop sticky, mobile overlay with FAB toggle
- WhatsApp button: fixed bottom-right on mobile (floating)
- "Оптовым покупателям" badge or section — prominent on homepage and catalog

---

## 9. SEO

| Page | Title pattern | Description pattern |
|---|---|---|
| Главная | ZARA Cosmet — оригинальная косметика в Грозном | Купить косметику в Грозном: уход за кожей, макияж, парфюмерия. Розница и опт. |
| Каталог | Каталог косметики — ZARA Cosmet | Весь ассортимент: {N} товаров от топовых брендов. |
| Категория | {Category} — купить в Грозном | Купить {category} в Грозном. Оригинальная продукция, гибкие цены. |
| Товар | {Product title} — ZARA Cosmet | {Short description}. Купить в Грозном: {price}. |

Primary keywords: `косметика Грозный`, `купить косметику онлайн`, `оригинальная косметика`, `макияж Грозный`, `Ollin Грозный`

---

## 10. Order Flow [DECIDED]

No cart, no checkout. Customer orders via messaging:

1. Customer views product → clicks "Заказать" button
2. Opens WhatsApp with pre-filled message:
   `Здравствуйте! Хочу заказать: {product title}`
3. Manager replies and confirms order manually
4. Alternative: Telegram button → `@zaracosmet`

WhatsApp link format:
```
https://wa.me/79284793889?text=Здравствуйте!%20Хочу%20заказать:%20{product_title}
```

---

## 11. Homepage Sections (in order)

1. **Topbar** — phone numbers, working hours, Telegram link
2. **Header** — logo, navigation, search input (Alpine.js, filters products.json)
3. **Hero** — full-width banner, headline, two CTAs (Каталог / Написать в WhatsApp)
4. **Популярные категории** — grid of 6–8 category cards with icons/images
5. **Хиты продаж** — 8 featured products (`"featured": true` in products.json)
6. **Наши преимущества** — 4 blocks: Оригинал, Гибкие цены, Опт и розница, Быстрая доставка
7. **Бренды** — logo strip of key brands (Ollin, etc.)
8. **Отзывы** — 3–4 customer testimonials
9. **О нас** — short text, address, map embed or static map image
10. **Footer** — sitemap links, contacts, socials, copyright, 152-FZ privacy link

---

## 12. Catalog Page

- **Sidebar (desktop):** sticky left ~260px
  - Category list with product counts
  - Filter by brand
  - Filter by price range (slider or checkboxes)
  - Filter by availability (in stock)
  - Filter: оптовые товары
  - "Сбросить фильтры" button
- **Mobile:** sidebar hidden, FAB bottom-right toggles overlay sliding from left
- **Product grid:** 2 cols mobile, 3 cols tablet, 4 cols desktop
- **Sort:** по популярности, по цене ↑↓, новинки
- All filtering client-side via Alpine.js (reads products.json)

---

## 13. Product Detail Page

- Large image + thumbnail gallery (Alpine.js lightbox)
- Brand name (links to brand page)
- Product title (h1)
- Price (prominent)
- Volume / size if applicable
- Short description
- "Заказать через WhatsApp" — primary CTA button (green)
- "Написать в Telegram" — secondary CTA
- Full description (accordion)
- Tags
- Related products from same category (4 cards)
- Breadcrumbs: Главная → {Category} → {Product}

---

## 14. Content Update Workflow

> Step-by-step guide for products, categories, contacts, blog posts and pages: **`HOW-TO.md`**.

Client sends product info (photo, name, price, description) via:
- **Telegram** to Kerim → Kerim adds the product to `data/products.json` + uploads images to `files.groznet.com/zaracosmet/products/{slug}/`
- `git push` → GitHub Actions runs Hugo → GitHub Pages deploys. The product page `/product/{slug}/` and category counts are generated automatically.

**Blog posts:** add `content/blog/{slug}.md` with front matter `title`, `date`, `description`, `rubric`, `image` (`files.groznet.com/zaracosmet/blog/{slug}.jpg`) and optional `related_category` (a category slug → shows 4 products under the post). Body is Markdown. Keep content neutral and practical: no invented experts, ratings or medical claims.

Local preview: `hugo server` → http://localhost:1313

For bulk updates: prepare a CSV or JSON list, batch-import into `data/products.json` via script.

---

## 15. Developer

| Field | Value |
|---|---|
| Developer | Kerim @ GrozNet |
| Email | info@groznet.com |
| Git | github.com/groznet |
| Site | groznet.com |

---

## 16. Existing Layout Reference [DECIDED]

The site is a Hugo theme built from the original static layout. **Preserve and extend this design — do not redesign from scratch.**

### Design Tokens (in `baseof.html` → `tailwind.config`)
```js
colors: {
  primary:   '#e11d8c',   // hot pink — main accent, buttons, links
  secondary: '#5a189a',   // deep purple — secondary accent
  accent:    '#ff6b6b',   // coral — sale badges, highlights
  light:     '#f8f9fa',
  bg_light:  '#f8f9fa',
  dark:      '#212529'
}
fontFamily: {
  heading: ['Playfair Display', 'serif'],  // h1–h3 and brand text
  body:    ['Poppins', 'sans-serif']       // all body copy
}
```

### What Claude CLI should do
- **Extend**, not replace, existing layouts and partials.
- Use the same color tokens, fonts, and CSS class names from `assets/css/main.css`.
- New page: add `content/{name}.md` (front matter) + `themes/zaracosmet/layouts/{name}/page.html` (`{{ define "main" }}…{{ end }}`; optional `"head"` and `"scripts"` blocks).
- New reusable block: add it to `themes/zaracosmet/layouts/_partials/`.
- Do not use the Tailwind CDN — `localTailwind.js` is loaded in `baseof.html`.
- Placeholder pages kept from the original layout: `/cart/`, `/checkout/`, `/my-account/` (noindex, forms disabled), `/sale/`, `/latest/`, `/gifts/`.

---

## 17. Open Decisions

| # | Question | Default |
|---|---|---|
| 1 | Wholesale pricing: show price only after WhatsApp contact, or show separate price column? | Show retail price only, wholesale discussed via WhatsApp |
| 2 | Search: client-side JSON search only, or add Algolia/Typesense? | Client-side only (MVP) |
| 3 | Product count per page (pagination vs infinite scroll)? | Pagination, 24 per page |
| 4 | Blog: needed from day one or added later? | **Done** — Hugo section `content/blog/`, 6 starter posts |
| 5 | Brands page: standalone or part of catalog sidebar? | Part of sidebar + standalone page |
| 6 | Wishlist / Compare features? | Added later if requested |
| 7 | Instagram feed on homepage? | Added later |