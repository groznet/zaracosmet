/*
 * ZARA Cosmet — main.js (Hugo theme: themes/zaracosmet/static/assets/js/main.js)
 * Pages, partials and settings are rendered by Hugo at build time. This file only adds
 * client-side behaviour that needs the product data (/data/*.json, published by Hugo):
 *   - header live search
 *   - catalogPage(category): filters, sorting, pagination on /catalog/ and /catalog/{slug}/
 *   - productFilters(category): sidebar on product pages → opens the category with filters
 *   - 152-ФЗ guard: no form on the site may submit
 * Alpine.js is loaded AFTER this file (with `defer`).
 */
(function () {
    'use strict';

    const PLACEHOLDER = '/assets/images/placeholder.svg';
    const PER_PAGE = 24;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ------------------------------------------------------------------ */
    /* Data layer                                                          */
    /* ------------------------------------------------------------------ */
    const cache = {};
    function getJSON(name) {
        if (!cache[name]) {
            cache[name] = fetch(`/data/${name}.json`).then((r) => {
                if (!r.ok) throw new Error(`/data/${name}.json → HTTP ${r.status}`);
                return r.json();
            });
        }
        return cache[name];
    }

    // Fallbacks keep the order buttons working even if settings.json fails to load.
    let settings = {
        whatsapp: '+79284793889',
        whatsapp_message: 'Здравствуйте! Хочу заказать: ',
        telegram: 'https://t.me/zaracosmet',
    };
    const settingsReady = getJSON('settings')
        .then((s) => (settings = Object.assign({}, settings, s)))
        .catch((e) => { console.warn('[ZARA]', e); return settings; });

    /* ------------------------------------------------------------------ */
    /* Helpers                                                             */
    /* ------------------------------------------------------------------ */
    const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);
    const digits = (s) => String(s || '').replace(/\D/g, '');
    const norm = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е');
    const toNum = (v) => (v === '' || v == null || !isFinite(Number(v)) ? null : Number(v));
    const productUrl = (p) => `/product/${encodeURIComponent(p.slug)}/`;
    const categoryUrl = (slug) => `/catalog/${encodeURIComponent(slug)}/`;

    function waLink(productTitle) {
        const base = `https://wa.me/${digits(settings.whatsapp)}`;
        return productTitle ? `${base}?text=${encodeURIComponent(settings.whatsapp_message + productTitle)}` : base;
    }

    const ONERROR = `onerror="this.onerror=null;this.src='${PLACEHOLDER}'"`;

    // Every word of the query must appear in title, brand or tags.
    function matchesQuery(p, q) {
        const words = norm(q).split(/\s+/).filter(Boolean);
        if (!words.length) return true;
        const hay = norm([p.title, p.brand, (p.tags || []).join(' ')].join(' '));
        return words.every((w) => hay.includes(w));
    }

    function plural(n, one, few, many) {
        const m10 = n % 10, m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return one;
        if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
        return many;
    }

    /* ------------------------------------------------------------------ */
    /* Renderers                                                           */
    /* ------------------------------------------------------------------ */
    // NOTE: mirrors themes/zaracosmet/layouts/_partials/product-card.html — keep both in sync.
    function productCard(p, opts) {
        opts = opts || {};
        const imgH = opts.imgClass || 'h-56';
        const badges = [];
        if (p.featured) badges.push('<span class="bg-primary text-white text-xs font-medium px-2 py-1 rounded">Хит продаж</span>');
        if (p.wholesale) badges.push('<span class="bg-secondary text-white text-xs font-medium px-2 py-1 rounded">Опт</span>');
        if (!p.in_stock) badges.push('<span class="bg-gray-500 text-white text-xs font-medium px-2 py-1 rounded">Под заказ</span>');
        return `
        <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition duration-300 flex flex-col">
            <a href="${productUrl(p)}" class="relative block bg-gray-50">
                <img src="${esc(p.featured_image)}" alt="${esc(p.title)}" loading="lazy" ${ONERROR} class="w-full ${imgH} object-cover">
                ${badges.length ? `<div class="absolute top-2 left-2 flex flex-wrap gap-1">${badges.join('')}</div>` : ''}
            </a>
            <div class="p-4 flex flex-col flex-grow">
                <span class="text-gray-500 text-xs">${esc(p.brand)}</span>
                <h3 class="font-medium text-sm mt-1 h-10 overflow-hidden"><a href="${productUrl(p)}" class="hover:text-primary transition">${esc(p.title)}</a></h3>
                ${p.volume ? `<span class="text-gray-400 text-xs mt-1">${esc(p.volume)}</span>` : ''}
                <div class="flex justify-between items-center gap-2 mt-auto pt-3">
                    <span class="font-bold text-lg whitespace-nowrap">${esc(p.price_label)}</span>
                    <a href="${esc(waLink(p.title))}" target="_blank" rel="noopener" class="bg-primary hover:bg-primary/90 text-white px-3 py-2 rounded-lg transition text-sm flex items-center whitespace-nowrap" aria-label="Заказать ${esc(p.title)} через WhatsApp">
                        <i class="fab fa-whatsapp mr-1"></i> Заказать
                    </a>
                </div>
            </div>
        </div>`;
    }

    /* Header search: live dropdown over products.json; Enter → full results in catalog */
    function initSearch(root) {
        root.querySelectorAll('[data-search]').forEach((box) => {
            const input = box.querySelector('[data-search-input]');
            const select = box.querySelector('[data-search-category]');
            const submit = box.querySelector('[data-search-submit]');
            const results = box.querySelector('[data-search-results]');
            if (!input || !results) return;

            const catalogHref = () => {
                const cat = select && select.value;
                const base = cat ? categoryUrl(cat) : '/catalog/';
                const q = input.value.trim();
                return q ? `${base}?q=${encodeURIComponent(q)}` : base;
            };
            const close = () => { results.classList.add('hidden'); input.setAttribute('aria-expanded', 'false'); };

            let timer;
            const run = () => {
                const q = input.value.trim();
                if (q.length < 2) { close(); return; }
                getJSON('products').then((products) => {
                    const cat = select && select.value;
                    const hits = products.filter((p) => (!cat || p.category === cat) && matchesQuery(p, q));
                    results.innerHTML = hits.length
                        ? hits.slice(0, 6).map((p) => `
                            <a href="${productUrl(p)}" class="flex items-center gap-3 px-4 py-2 hover:bg-pink-50 transition">
                                <img src="${esc(p.featured_image)}" alt="" ${ONERROR} class="w-10 h-10 rounded object-cover flex-shrink-0 bg-gray-50">
                                <span class="flex-grow min-w-0">
                                    <span class="block text-sm text-gray-800 truncate">${esc(p.title)}</span>
                                    <span class="block text-xs text-gray-500">${esc(p.brand)}</span>
                                </span>
                                <span class="text-sm font-semibold whitespace-nowrap">${esc(p.price_label)}</span>
                            </a>`).join('') +
                          `<a href="${esc(catalogHref())}" class="block text-center text-sm text-primary font-medium py-2 border-t border-gray-100 hover:bg-pink-50">
                                Все результаты (${hits.length})</a>`
                        : '<p class="px-4 py-3 text-sm text-gray-500">Ничего не найдено</p>';
                    results.classList.remove('hidden');
                    input.setAttribute('aria-expanded', 'true');
                }).catch(() => {});
            };

            input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 200); });
            input.addEventListener('focus', run);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); window.location.href = catalogHref(); }
                if (e.key === 'Escape') close();
            });
            if (submit) submit.addEventListener('click', () => (window.location.href = catalogHref()));
            if (select) select.addEventListener('change', run);
            document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
        });
    }

    initSearch(document);

    // 152-ФЗ: no form on the site may submit or collect personal data.
    document.addEventListener('submit', (e) => e.preventDefault(), true);

    /* ------------------------------------------------------------------ */
    /* Alpine.js page components                                           */
    /* ------------------------------------------------------------------ */
    const SORTS = {
        popular: (a, b) => (b.featured - a.featured) || (b.in_stock - a.in_stock),
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        name: (a, b) => a.title.localeCompare(b.title, 'ru'),
    };

    /* Shared sidebar behaviour (mobile overlay) */
    const sidebarMixin = {
        sidebarOpen: false,
        openSidebar() { this.sidebarOpen = true; document.body.classList.add('overflow-hidden'); },
        closeSidebar() { this.sidebarOpen = false; document.body.classList.remove('overflow-hidden'); },
    };
    // Copies plain mixin members onto the component without evaluating its getters.
    const withSidebar = (component) => Object.assign(component, sidebarMixin);

    /* Catalog (/catalog/) and category pages (/catalog/{slug}/) */
    window.catalogPage = function (categorySlug) {
        return withSidebar({
            loading: true,
            error: '',
            products: [],
            categories: [],
            category: null,
            // filters
            q: '',
            brands: [],
            min: '',
            max: '',
            inStock: false,
            wholesale: false,
            sort: 'popular',
            page: 1,
            perPage: PER_PAGE,

            async init() {
                const slug = categorySlug || '';
                try {
                    const [products, categories] = await Promise.all([getJSON('products'), getJSON('categories'), settingsReady]);
                    this.products = products;
                    this.categories = categories;
                    this.category = categories.find((c) => c.slug === slug) || null;
                } catch (e) {
                    console.error('[ZARA]', e);
                    this.error = 'Не удалось загрузить каталог. Обновите страницу.';
                }
                this.readParams();
                this.loading = false;
                ['q', 'brands', 'min', 'max', 'inStock', 'wholesale', 'sort'].forEach((k) =>
                    this.$watch(k, () => { this.page = 1; this.writeParams(); }));
                this.$watch('page', () => { this.writeParams(); this.scrollToTop(); });
            },

            readParams() {
                const sp = new URLSearchParams(window.location.search);
                this.q = sp.get('q') || '';
                this.brands = sp.getAll('brand');
                this.min = sp.get('min') || '';
                this.max = sp.get('max') || '';
                this.inStock = sp.get('stock') === '1';
                this.wholesale = sp.get('wholesale') === '1';
                this.sort = SORTS[sp.get('sort')] ? sp.get('sort') : 'popular';
                this.page = Math.max(1, parseInt(sp.get('page'), 10) || 1);
            },

            writeParams() {
                const sp = new URLSearchParams();
                if (this.q.trim()) sp.set('q', this.q.trim());
                this.brands.forEach((b) => sp.append('brand', b));
                if (toNum(this.min) != null) sp.set('min', this.min);
                if (toNum(this.max) != null) sp.set('max', this.max);
                if (this.inStock) sp.set('stock', '1');
                if (this.wholesale) sp.set('wholesale', '1');
                if (this.sort !== 'popular') sp.set('sort', this.sort);
                if (this.currentPage > 1) sp.set('page', this.currentPage);
                const qs = sp.toString();
                history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
            },

            scrollToTop() {
                const el = document.getElementById('catalog-top');
                if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
            },

            reset() {
                this.q = '';
                this.brands = [];
                this.min = '';
                this.max = '';
                this.inStock = false;
                this.wholesale = false;
                this.sort = 'popular';
            },

            get scoped() {
                return this.category ? this.products.filter((p) => p.category === this.category.slug) : this.products;
            },
            get activeFilterCount() {
                return this.brands.length + (toNum(this.min) != null) + (toNum(this.max) != null) +
                    this.inStock + this.wholesale + (this.q.trim() ? 1 : 0);
            },
            get filtered() {
                const min = toNum(this.min), max = toNum(this.max);
                return this.scoped.filter((p) =>
                    (!this.brands.length || this.brands.includes(p.brand)) &&
                    (min == null || p.price >= min) &&
                    (max == null || p.price <= max) &&
                    (!this.inStock || p.in_stock) &&
                    (!this.wholesale || p.wholesale) &&
                    matchesQuery(p, this.q));
            },
            get sorted() { return this.filtered.slice().sort(SORTS[this.sort] || SORTS.popular); },
            get foundLabel() { return plural(this.filtered.length, 'товар', 'товара', 'товаров'); },
            get totalPages() { return Math.max(1, Math.ceil(this.filtered.length / this.perPage)); },
            get currentPage() { return Math.min(this.page, this.totalPages); },
            get pageItems() {
                const start = (this.currentPage - 1) * this.perPage;
                return this.sorted.slice(start, start + this.perPage);
            },
            get gridHtml() { return this.pageItems.map((p) => productCard(p)).join(''); },
            get pageNumbers() {
                const total = this.totalPages, cur = this.currentPage, out = [];
                for (let i = 1; i <= total; i++) {
                    if (i === 1 || i === total || Math.abs(i - cur) <= 1) out.push(i);
                    else if (out[out.length - 1] !== '…') out.push('…');
                }
                return out;
            },
            goTo(n) { if (n >= 1 && n <= this.totalPages) this.page = n; },
        });
    };

    /* Product page sidebar (/product/{slug}/): collects filters, then opens the category page with them */
    window.productFilters = function (categorySlug) {
        return withSidebar({
            brands: [],
            min: '',
            max: '',
            inStock: false,
            wholesale: false,
            resetFilters() { this.brands = []; this.min = ''; this.max = ''; this.inStock = false; this.wholesale = false; },
            applyFilters() {
                const sp = new URLSearchParams();
                this.brands.forEach((b) => sp.append('brand', b));
                if (toNum(this.min) != null) sp.set('min', this.min);
                if (toNum(this.max) != null) sp.set('max', this.max);
                if (this.inStock) sp.set('stock', '1');
                if (this.wholesale) sp.set('wholesale', '1');
                const base = categorySlug ? categoryUrl(categorySlug) : '/catalog/';
                const qs = sp.toString();
                window.location.href = base + (qs ? `?${qs}` : '');
            },
        });
    };

    /* Public API (used by inline Alpine expressions) */
    window.ZARA = {
        getJSON, settingsReady, productCard, waLink, matchesQuery,
        productUrl, categoryUrl, PLACEHOLDER,
        get settings() { return settings; },
    };
})();
