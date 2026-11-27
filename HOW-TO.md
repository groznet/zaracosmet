# ZARA Cosmet — How to update the site

Practical guide for day-to-day updates: products, categories, contacts, blog posts and pages.
For the full technical spec see `CLAUDE.md`.

---

## 0. Basics

### Preview locally

```bash
cd /Volumes/KerimSSD/Hugo_Sites/zaracosmet
hugo server
```

Open http://localhost:1313. The page reloads automatically when you save a file.
Stop with `Ctrl+C`.

### Publish

```bash
git add -A
git commit -m "Добавлены новые товары Ollin"
git push
```

GitHub Actions builds the site with Hugo and deploys it to GitHub Pages (≈1–2 minutes).
Progress: GitHub repo → **Actions** tab. A red ✗ means the build failed — open it to see the error.

> **First time only:** in the GitHub repo go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**. Set the custom domain to `zaracosmet.ru`.

### Where things live

| What | File |
|---|---|
| Products | `data/products.json` |
| Categories | `data/categories.json` |
| Phones, WhatsApp, Telegram, address, hours, Metrika | `data/settings.json` |
| Blog posts | `content/blog/*.md` |
| Page titles & SEO descriptions | `content/*.md` |
| Page markup (about, delivery, faq…) | `themes/zaracosmet/layouts/<page>/page.html` |
| Header / footer / homepage blocks | `themes/zaracosmet/layouts/_partials/` |
| Images (product photos etc.) | uploaded to `files.groznet.com/zaracosmet/` |

---

## 1. Products

All products are in **`data/products.json`** — a list of entries separated by commas.
Each product automatically gets:

- its own page at `/product/{slug}/`
- a card in the catalog and its category page
- search, filters and "related products"
- a WhatsApp "Заказать" button with the product name pre-filled

### 1.1 Add a product

1. Upload photos to `files.groznet.com/zaracosmet/products/{slug}/` — e.g. `main.jpg`, `1.jpg`, `2.jpg`.
2. Open `data/products.json`, copy an existing product block `{ … }`, paste it **before the closing `]`**, and put a comma between it and the previous block.
3. Edit the fields:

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
  "description": "Полное описание товара. Можно несколько предложений.",
  "featured_image": "https://files.groznet.com/zaracosmet/products/ollin-shampoo-moisture/main.jpg",
  "images": [
    "https://files.groznet.com/zaracosmet/products/ollin-shampoo-moisture/main.jpg",
    "https://files.groznet.com/zaracosmet/products/ollin-shampoo-moisture/1.jpg"
  ],
  "tags": ["ollin", "увлажнение", "шампунь"],
  "volume": "250 мл"
}
```

4. Run `hugo server` and check the product page: `http://localhost:1313/product/ollin-shampoo-moisture/`
5. Commit and push.

### 1.2 Field reference

| Field | Required | What it does / rules |
|---|---|---|
| `slug` | ✅ | Page address `/product/{slug}/`. Latin letters, digits and hyphens only, lowercase, **unique**. Must not equal a category slug. Don't change it after publishing (old links would break). |
| `title` | ✅ | Product name (page `<h1>`, card, WhatsApp message, search). |
| `brand` | ✅ | Brand name. **Spell it exactly the same for every product** — the brand filter groups by exact text (`L'Oreal` ≠ `L'Oréal`). |
| `category` | ✅ | One slug from `data/categories.json` (e.g. `haircare`). |
| `price` | ✅ | Number only, no spaces or ₽ (`1290`). Used for the price filter and sorting. |
| `price_label` | ✅ | Price as shown to customers (`"1 290 ₽"`). Keep it consistent with `price`. |
| `wholesale` | ✅ | `true` → "Опт" badge + included in the "Оптовые товары" filter. |
| `featured` | ✅ | `true` → "Хит продаж" badge. The homepage shows the **first 8** featured products in file order. |
| `in_stock` | ✅ | `false` → "Под заказ" badge; hidden by the "Только в наличии" filter. |
| `short_description` | ✅ | One sentence. Shown on the product page and used in the Google/Yandex description. |
| `description` | ✅ | Full text in the "Описание" block. |
| `featured_image` | ✅ | Main photo (cards + first gallery image). |
| `images` | ➖ | Extra gallery photos. Can be `[]`. Duplicates of `featured_image` are ignored. |
| `tags` | ➖ | Search words (search looks at title, brand and tags). Shown as `#tags` on the product page. |
| `volume` | ➖ | Size/volume, e.g. `"250 мл"`, `"3 предмета"`. Can be `""`. |

`true` / `false` are written **without quotes**. Text is always in `"double quotes"`.

### 1.3 Edit a product

Find it in `data/products.json` (search for the slug or name) and change the fields. Common edits:

- **Price change:** update both `price` and `price_label`.
- **Out of stock:** `"in_stock": false`.
- **Move to homepage:** `"featured": true` (and move the block higher in the file if you want it in the first 8).

### 1.4 Remove a product

Delete its `{ … }` block, and make sure the commas are still correct (no comma after the last block).
Its page disappears on the next deploy (the old link shows the 404 page).

### 1.5 Photos

- Recommended: square or 4:5 JPG/WebP, ~1000 px wide, under 300 KB.
- Until a photo exists at the given URL, the site shows the ZARA placeholder image automatically — nothing breaks.

### 1.6 Bulk updates

For many products at once, prepare a spreadsheet (CSV) and convert it to JSON with a script, or ask Claude CLI:
*"Add these products from products.csv to data/products.json following HOW-TO.md"*.

---

## 2. Categories

File: **`data/categories.json`**

```json
{
  "slug": "haircare",
  "title": "Уход за волосами",
  "icon": "💆",
  "description": "Ollin: шампуни, маски, масла",
  "image": "https://files.groznet.com/zaracosmet/categories/haircare.jpg",
  "count": 5
}
```

| Field | What it does |
|---|---|
| `slug` | Page address `/catalog/{slug}/`; products refer to it in their `category` field. |
| `title` | Category name everywhere on the site. |
| `icon` | Emoji on the homepage category card. |
| `description` | Subtitle on the homepage card and the category page. |
| `image` | Homepage category card photo. |
| `count` | Not used by the site — counts are calculated automatically. |

**Automatic:** category page, sidebar lists with counts, homepage cards, search dropdown, SEO title/description.

**Manual — if you add, rename or remove a category, also update these menus:**

- `themes/zaracosmet/layouts/_partials/header.html` — the "Каталог" mega-menu and the mobile list
- `themes/zaracosmet/layouts/_partials/footer.html` — "Каталог" column

> Renaming a category **slug** changes its URL and breaks products that still use the old slug — update their `category` field too.

---

## 3. Contacts, hours, WhatsApp, Telegram

File: **`data/settings.json`** — change it once, and the topbar, header, footer, every WhatsApp button and the floating WhatsApp button update everywhere.

| Field | Example | Used for |
|---|---|---|
| `phone_1`, `phone_2` | `"+79284793889"` | `tel:` links (digits with `+7`, no spaces) |
| `phone_1_display`, `phone_2_display` | `"+7 (928) 479-38-89"` | Phone as shown on the site |
| `whatsapp` | `"+79284793889"` | Number for all WhatsApp buttons |
| `whatsapp_message` | `"Здравствуйте! Хочу заказать: "` | Pre-filled text before the product name |
| `telegram`, `telegram_handle` | `"https://t.me/zaracosmet"`, `"@zaracosmet"` | Telegram links |
| `instagram` | `"https://www.instagram.com/..."` | Instagram icon |
| `email` | `"info@zaracosmet.ru"` | Footer email |
| `address_short` | `"Грозный, ул. Лорсанова, 1Б/1"` | Topbar |
| `address_full` | `"г. Грозный, … (возле Автостанции)"` | Footer |
| `hours`, `hours_label` | `"8:00 – 20:00"`, `"Ежедневно 8:00 – 20:00"` | Topbar / header / footer |
| `yandex_metrika_id` | `"12345678"` | Enables Yandex Metrika on the live site (empty = off) |

> Some info pages (Контакты, Доставка, О компании…) also contain contact details written directly in their text. If the address or phones change, search those pages too:
> `grep -rn "479-38-89" themes/zaracosmet/layouts`

---

## 4. Blog posts

Add a file `content/blog/{slug}.md`:

```markdown
---
title: "Как выбрать увлажняющий крем для лица"
date: 2026-11-20
description: "Одно-два предложения: показывается в карточке и в поисковиках."
rubric: "Уход за кожей"
image: "https://files.groznet.com/zaracosmet/blog/kak-vybrat-krem.jpg"
related_category: "skincare"
---

Текст статьи в Markdown.

## Подзаголовок

- пункт списка
- **жирный текст**
```

| Field | What it does |
|---|---|
| `title` | Post headline |
| `date` | Publication date (`YYYY-MM-DD`). Newest posts appear first. A **future date** hides the post until that day's build. |
| `description` | Card text + SEO description |
| `rubric` | Rubric name in the sidebar (counts are automatic). Reuse existing names for consistency. |
| `image` | Cover image (placeholder shown until uploaded) |
| `related_category` | Optional category slug → 4 products from it are shown under the post |

The file name becomes the address: `content/blog/kak-vybrat-krem.md` → `/blog/kak-vybrat-krem/`.
Keep content practical and neutral — no invented experts, ratings or medical promises.

To hide a post without deleting it, add `draft: true` to its front matter.

---

## 5. Pages (О компании, Доставка, FAQ…)

- **Title and SEO description:** `content/<page>.md` → `seo_title`, `description`.
- **Text and layout:** `themes/zaracosmet/layouts/<page>/page.html` (HTML between `{{ define "main" }}` and `{{ end }}`).

### Add a simple text page (e.g. Политика конфиденциальности)

Create `content/privacy.md`:

```markdown
---
title: "Политика конфиденциальности"
description: "Политика обработки персональных данных ZARA Cosmet (152-ФЗ)."
---

Текст политики в Markdown…
```

It is published at `/privacy/` with the standard layout — no HTML needed. Same for `content/terms.md` → `/terms/`.

### Forms

All forms must stay disabled (152-ФЗ). Never add a working form; use WhatsApp/Telegram buttons instead.

---

## 6. Before you push — checklist

- [ ] `hugo server` starts without errors
- [ ] The changed page looks right locally
- [ ] New product: appears in its category, search finds it, "Заказать" opens WhatsApp with the right name
- [ ] JSON edits: no missing or extra commas

---

## 7. Troubleshooting

| Problem | Cause / fix |
|---|---|
| `hugo server` fails with `failed to load data: …products.json… unmarshal failed` | Broken JSON — usually a missing comma between `}` and `{`, a comma after the last item, or a missing quote. Check with: `python3 -m json.tool data/products.json > /dev/null` (it prints the exact line, e.g. `Expecting ',' delimiter: line 27`). |
| Product page missing | Check `slug` (unique, latin, no spaces) and that the block is inside the `[ … ]` list. |
| Product not in its category | `category` must exactly match a slug in `categories.json`. |
| Brand appears twice in the filter | The brand is spelled differently in some products — make it identical. |
| Placeholder instead of photo | The image URL is wrong or not uploaded yet — open the URL in a browser to check. |
| Not on the homepage | Needs `"featured": true` and to be among the first 8 featured products in the file. |
| Live site didn't change | Check the GitHub **Actions** tab for a failed build; hard-refresh the browser (`Cmd+Shift+R`). |
| Blog post not showing | Date is in the future, or `draft: true` is set. |
