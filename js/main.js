/*
 * SADQA homepage preview: interactions.
 * Plain JavaScript plus Bootstrap 5.3 components (offcanvas, modal, collapse, carousel, toast).
 * No backend: the bag and wishlist live in localStorage so the demo feels real.
 */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const PRODUCTS = window.SADQA_PRODUCTS || [];
  const SIZES = window.SADQA_SIZES || [];
  const CONTACT = window.SADQA_CONTACT || {};
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  // Decorative motion runs only when the visitor hasn't asked their device for less of it.
  const motionOK = () => !reducedMotion.matches;

  const inr = (n) => '₹' + n.toLocaleString('en-IN');
  const pctOff = (p) => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);
  const src = (name, w) => `assets/img/${name}-${w}.webp`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ } },
  };

  /* ---------- Toast ---------- */
  const toastEl = $('[data-toast]');
  const toast = toastEl ? bootstrap.Toast.getOrCreateInstance(toastEl) : null;
  function say(message) {
    if (!toast) return;
    $('[data-toast-body]').textContent = message;
    toast.show();
  }

  /* ---------- A. Announcement bar ---------- */
  (function announcement() {
    const track = $('[data-announce]');
    const items = $$('.sq-announce__item');
    if (!track || items.length < 2) return;
    let index = 0;
    let paused = false;
    const show = (n) => {
      items[index].classList.remove('is-active');
      index = (n + items.length) % items.length;
      items[index].classList.add('is-active');
    };
    ['mouseenter', 'focusin'].forEach((ev) => track.addEventListener(ev, () => { paused = true; }));
    ['mouseleave', 'focusout'].forEach((ev) => track.addEventListener(ev, () => { paused = false; }));
    setInterval(() => { if (!paused && !document.hidden) show(index + 1); }, 5000);
  })();

  /* ---------- B. Header state ---------- */
  (function headerState() {
    const header = $('[data-header]');
    if (!header) return;
    let ticking = false;
    const update = () => { header.classList.toggle('is-scrolled', window.scrollY > 40); ticking = false; };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  })();

  /* ---------- B. Mega menu ---------- */
  (function megaMenu() {
    const nav = $('.sq-nav');
    const triggers = $$('[data-mega]');
    if (!nav || !triggers.length) return;
    let open = null;
    let closeTimer = null;
    const panelOf = (t) => document.getElementById(t.dataset.mega);

    function openMenu(t) {
      clearTimeout(closeTimer);
      if (open === t) return;
      if (open) closeMenu(false);
      panelOf(t).hidden = false;
      t.setAttribute('aria-expanded', 'true');
      open = t;
    }
    function closeMenu(returnFocus) {
      if (!open) return;
      const t = open;
      panelOf(t).hidden = true;
      t.setAttribute('aria-expanded', 'false');
      open = null;
      if (returnFocus) t.focus();
    }
    const closeSoon = () => { if (finePointer.matches) closeTimer = setTimeout(() => closeMenu(false), 180); };

    triggers.forEach((t) => {
      const panel = panelOf(t);
      // Mouse users get hover-to-open; a click from the keyboard (detail === 0) toggles.
      t.addEventListener('click', (e) => {
        if (open === t && (e.detail === 0 || !finePointer.matches)) closeMenu(false);
        else openMenu(t);
      });
      t.closest('li').addEventListener('mouseenter', () => { if (finePointer.matches) openMenu(t); });
      t.closest('li').addEventListener('mouseleave', closeSoon);
      panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
      panel.addEventListener('mouseleave', closeSoon);
      panel.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(false); });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) closeMenu(true); });
    document.addEventListener('click', (e) => { if (open && !e.target.closest('.sq-nav')) closeMenu(false); });
    nav.addEventListener('focusout', (e) => { if (open && !nav.contains(e.relatedTarget)) closeMenu(false); });
  })();

  /* ---------- B. Mobile menu: close first, then act ---------- */
  (function mobileMenu() {
    const menu = $('#menu');
    if (!menu) return;
    menu.addEventListener('click', (e) => {
      const link = e.target.closest('[data-close-menu]');
      if (!link) return;
      e.preventDefault();
      e.stopPropagation();
      const href = link.getAttribute('href');
      menu.addEventListener('hidden.bs.offcanvas', () => {
        if (link.dataset.qv) openQuickView(link.dataset.qv);
        else if (link.dataset.demo) say(link.dataset.demo);
        else if (href && href.startsWith('#')) $(href)?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
        else if (href) window.location.href = href; // a link to the other page
      }, { once: true });
      bootstrap.Offcanvas.getOrCreateInstance(menu).hide();
    });
  })();

  /* ---------- Search ---------- */
  (function search() {
    const panel = $('#search');
    const input = $('[data-search-input]');
    const list = $('[data-search-results]');
    if (!panel || !input || !list) return;

    function render(query) {
      const term = query.trim().toLowerCase();
      if (!term) { list.innerHTML = ''; return; }
      const hits = PRODUCTS.filter((p) => [p.name, p.collection, p.category, p.description].join(' ').toLowerCase().includes(term));
      list.innerHTML = hits.length
        ? hits.map((p) => `<li><button type="button" class="sq-search__result" data-search-hit="${p.id}">
            <img src="${src(p.images[0], 420)}" alt="" width="56" height="72" loading="lazy">
            <span><strong>${esc(p.name)}</strong><span>${esc(p.collection)}, ${inr(p.price)}</span></span>
          </button></li>`).join('')
        : `<li class="sq-search__empty">No pieces match “${esc(query.trim())}”. Try Nazar, kaftan or co-ord.</li>`;
    }

    input.addEventListener('input', () => render(input.value));
    $('[data-search-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      $('[data-search-hit]', list)?.click();
    });
    $$('[data-search-term]', panel).forEach((b) => b.addEventListener('click', () => {
      input.value = b.dataset.searchTerm;
      render(input.value);
      input.focus();
    }));
    list.addEventListener('click', (e) => {
      const hit = e.target.closest('[data-search-hit]');
      if (!hit) return;
      panel.addEventListener('hidden.bs.offcanvas', () => openQuickView(hit.dataset.searchHit), { once: true });
      bootstrap.Offcanvas.getOrCreateInstance(panel).hide();
    });
    panel.addEventListener('shown.bs.offcanvas', () => input.focus());
  })();

  /* ---------- E. Product grid (the WooCommerce loop, in a theme) ---------- */
  const wishes = new Set(store.get('sadqa-wish', []).filter((id) => byId[id]));

  function priceHTML(p) {
    if (!p.mrp) return `<span class="sq-price__now">${inr(p.price)}</span>`;
    return `<span class="sq-price__now">${inr(p.price)}</span>`
      + `<s class="sq-price__was"><span class="visually-hidden">Original price </span>${inr(p.mrp)}</s>`
      + `<span class="sq-price__off">${pctOff(p)}% off</span>`;
  }

  // `saved` adds the wishlist page's actions under the price.
  function cardHTML(p, i = 0, saved = false) {
    const [first, second] = p.images;
    const imgTag = (name, cls, alt) => `<img class="${cls}" src="${src(name, 420)}" srcset="${src(name, 420)} 420w, ${src(name, 760)} 760w" sizes="(min-width: 992px) 24vw, 46vw" width="420" height="560" loading="lazy" alt="${alt}">`;
    return `<div class="col-6 col-lg-3 sq-card-col" data-reveal style="--i:${i % 4}" data-card="${p.id}">
      <article class="sq-card">
        <div class="sq-card__media">
          <button type="button" class="sq-card__open" data-qv="${p.id}" tabindex="-1" aria-label="Quick view: ${esc(p.name)}">
            ${imgTag(first, 'sq-card__img', esc(p.alt))}
            ${second ? imgTag(second, 'sq-card__img sq-card__img--alt', '') : ''}
          </button>
          ${p.mrp ? '<span class="sq-card__tag">Sale</span>' : ''}
          <button type="button" class="sq-card__wish" data-wish="${p.id}" aria-pressed="${wishes.has(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">
            <svg class="sq-ico" aria-hidden="true"><use href="#i-heart"/></svg>
          </button>
          <span class="sq-card__qv" aria-hidden="true">Quick View</span>
        </div>
        <div class="sq-card__body">
          <p class="sq-card__coll">${esc(p.collection)}</p>
          <h3 class="sq-card__name"><button type="button" data-qv="${p.id}">${esc(p.name)}</button></h3>
          <p class="sq-card__price">${priceHTML(p)}</p>
          ${saved ? `<div class="sq-card__actions">
            <button type="button" class="sq-btn sq-btn--dark sq-btn--sm sq-shine" data-qv="${p.id}" aria-label="Add ${esc(p.name)} to bag">Add to Bag</button>
            <button type="button" class="sq-card__remove" data-wish-remove="${p.id}" aria-label="Remove ${esc(p.name)} from wishlist">Remove</button>
          </div>` : ''}
        </div>
      </article>
    </div>`;
  }

  const grid = $('[data-edit-grid]');
  if (grid) grid.innerHTML = (window.SADQA_EDIT || []).map((id) => byId[id]).filter(Boolean).map((p, i) => cardHTML(p, i)).join('');

  /* ---------- Wishlist ---------- */
  function renderWishCount(bump) {
    const n = wishes.size;
    $$('[data-wish-count]').forEach((el) => {
      el.textContent = n;
      el.hidden = n === 0;
      if (bump) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    });
    $$('[data-wish-link]').forEach((a) => a.setAttribute('aria-label', `Wishlist, ${n} ${n === 1 ? 'item' : 'items'}`));
  }

  // A small burst of gold stars from the heart that was pressed.
  let burstLayer = null;
  function burst(from) {
    if (!motionOK() || !from) return;
    if (!burstLayer) { burstLayer = document.createElement('div'); burstLayer.className = 'sq-burst-layer'; burstLayer.setAttribute('aria-hidden', 'true'); document.body.appendChild(burstLayer); }
    const r = from.getBoundingClientRect();
    for (let k = 0; k < 9; k += 1) {
      const s = document.createElement('i');
      const a = (k / 9) * Math.PI * 2 + Math.random() * 0.5;
      const d = 24 + Math.random() * 18;
      s.className = 'sq-burst';
      s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--s:${(6 + Math.random() * 6).toFixed(1)}px;--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px`;
      s.addEventListener('animationend', () => s.remove(), { once: true });
      burstLayer.appendChild(s);
    }
    from.classList.remove('is-pop'); void from.offsetWidth; from.classList.add('is-pop');
  }

  function setWish(id, on, source) {
    const p = byId[id];
    if (!p) return;
    if (on) wishes.add(id); else wishes.delete(id);
    store.set('sadqa-wish', [...wishes]);
    $$(`[data-wish="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', String(on)));
    renderWishCount(on);
    if (on) burst(source);
    say(on ? `Saved to your wishlist: ${p.name}` : `Removed from your wishlist: ${p.name}`);
    wishlistPage.update(id, on);
  }

  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('[data-wish]');
    if (toggle && toggle.dataset.wish) { setWish(toggle.dataset.wish, !wishes.has(toggle.dataset.wish), toggle); return; }
    const remove = e.target.closest('[data-wish-remove]');
    if (remove) setWish(remove.dataset.wishRemove, false, remove);
  });

  // Keep two open tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.key !== 'sadqa-wish') return;
    wishes.clear();
    store.get('sadqa-wish', []).filter((id) => byId[id]).forEach((id) => wishes.add(id));
    $$('[data-wish]').forEach((b) => { if (b.dataset.wish) b.setAttribute('aria-pressed', String(wishes.has(b.dataset.wish))); });
    renderWishCount(false);
    wishlistPage.render();
  });

  /* ---------- Wishlist page (wishlist.html) ---------- */
  const wishlistPage = (() => {
    const savedGrid = $('[data-wl-grid]');
    if (!savedGrid) return { update() {}, render() {} };
    const empty = $('[data-wl-empty]');
    const count = $('[data-wl-count]');
    const actions = $('[data-wl-actions]');
    const share = $('[data-wl-share]');
    const moreGrid = $('[data-wl-more]');
    const moreSection = $('[data-wl-more-section]');

    function summary() {
      const saved = [...wishes].map((id) => byId[id]).filter(Boolean);
      const n = saved.length;
      count.textContent = n ? `${n} ${n === 1 ? 'piece' : 'pieces'} saved. They stay here on this device until you remove them.` : 'Nothing saved yet.';
      empty.hidden = n > 0;
      actions.hidden = n === 0;
      const lines = saved.map((p) => `• ${p.name} (${inr(p.price)})`).join('\n');
      share.href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(`Hello SADQA, I'd like to ask about these pieces from my wishlist:\n${lines}`)}`;
      return saved;
    }

    function render() {
      const saved = summary();
      savedGrid.innerHTML = saved.map((p, i) => cardHTML(p, i, true)).join('');
      const more = (window.SADQA_EDIT || []).map((id) => byId[id]).filter((p) => p && !wishes.has(p.id)).slice(0, 4);
      moreGrid.innerHTML = more.map((p, i) => cardHTML(p, i)).join('');
      moreSection.hidden = more.length === 0;
      observeReveals(savedGrid.parentElement);
      observeReveals(moreGrid);
    }

    // Saving from "You May Also Love" adds the card to the saved grid; removing fades it out.
    // The next piece from the Edit that is neither saved nor already offered.
    function nextOffer() {
      const shown = $$('[data-card]', moreGrid).map((c) => c.dataset.card);
      return (window.SADQA_EDIT || []).map((x) => byId[x]).find((p) => p && !wishes.has(p.id) && !shown.includes(p.id));
    }

    // A piece saved from "You May Also Love" leaves that row once its stars have burst
    // (it is now in the grid above), and the next piece from the Edit takes its place.
    function retire(card, id) {
      if (!wishes.has(id) || !card.isConnected) return;
      const hadFocus = card.contains(document.activeElement);
      card.classList.add('is-leaving');
      setTimeout(() => {
        if (!wishes.has(id)) { card.classList.remove('is-leaving'); return; }
        const p = nextOffer();
        if (p) card.insertAdjacentHTML('afterend', cardHTML(p, 0));
        const focusTo = card.nextElementSibling || card.previousElementSibling;
        card.remove();
        observeReveals(moreGrid);
        moreSection.hidden = moreGrid.children.length === 0;
        if (hadFocus) ($('[data-wish]', focusTo || document.createElement('i')) || $(`[data-card="${id}"] [data-wish-remove]`, savedGrid))?.focus();
      }, motionOK() ? 350 : 0);
    }

    function update(id, on) {
      const card = $(`[data-card="${id}"]`, savedGrid);
      if (on && !card) {
        savedGrid.insertAdjacentHTML('beforeend', cardHTML(byId[id], 0, true));
        observeReveals(savedGrid);
        const offered = $(`[data-card="${id}"]`, moreGrid);
        if (offered) setTimeout(() => retire(offered, id), motionOK() ? 650 : 0);
      }
      if (on && card) card.classList.remove('is-leaving'); // saved again before it had gone
      if (!on && card) {
        const next = card.nextElementSibling || card.previousElementSibling;
        const hadFocus = card.contains(document.activeElement);
        card.classList.add('is-leaving');
        setTimeout(() => {
          if (wishes.has(id)) { card.classList.remove('is-leaving'); return; }
          card.remove();
          if (hadFocus) ($('[data-wish-remove]', next || document.createElement('i')) || $('[data-wl-empty] a') || $('#wl-title'))?.focus();
        }, motionOK() ? 350 : 0);
      }
      summary();
    }

    return { update, render };
  })();

  /* ---------- Bag ---------- */
  const bag = {
    items: store.get('sadqa-bag', []).filter((it) => byId[it.id]),
    save() { store.set('sadqa-bag', this.items); this.render(); },
    add(id, size, qty) {
      const found = this.items.find((it) => it.id === id && it.size === size);
      if (found) found.qty = Math.min(9, found.qty + qty);
      else this.items.push({ id, size, qty });
      this.save();
      $$('[data-bag-count]').forEach((el) => { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); });
    },
    step(i, d) { const it = this.items[i]; if (!it) return; it.qty = Math.max(1, Math.min(9, it.qty + d)); this.save(); },
    remove(i) { this.items.splice(i, 1); this.save(); },
    count() { return this.items.reduce((n, it) => n + it.qty, 0); },
    total() { return this.items.reduce((n, it) => n + byId[it.id].price * it.qty, 0); },
    render() {
      const n = this.count();
      $$('[data-bag-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
      $$('.sq-bag-btn').forEach((b) => b.setAttribute('aria-label', `Shopping bag, ${n} ${n === 1 ? 'item' : 'items'}`));
      const titleCount = $('[data-bag-title-count]');
      if (titleCount) titleCount.textContent = n ? `(${n})` : '';
      $('[data-bag-list]').innerHTML = this.items.map((it, i) => {
        const p = byId[it.id];
        return `<li class="sq-bag__item">
          <img src="${src(p.images[0], 420)}" alt="" width="76" height="100" loading="lazy">
          <div>
            <p class="sq-bag__name">${esc(p.name)}</p>
            <p class="sq-bag__meta">Size ${it.size}</p>
            <div class="sq-bag__line">
              <div class="sq-qty" role="group" aria-label="Quantity of ${esc(p.name)}">
                <button type="button" data-bag-step="${i}:-1" aria-label="Decrease quantity"${it.qty === 1 ? ' disabled' : ''}><svg class="sq-ico sq-ico--sm" aria-hidden="true"><use href="#i-minus"/></svg></button>
                <output>${it.qty}</output>
                <button type="button" data-bag-step="${i}:1" aria-label="Increase quantity"${it.qty === 9 ? ' disabled' : ''}><svg class="sq-ico sq-ico--sm" aria-hidden="true"><use href="#i-plus"/></svg></button>
              </div>
              <span class="sq-bag__price">${inr(p.price * it.qty)}</span>
            </div>
            <button type="button" class="sq-bag__remove" data-bag-remove="${i}">Remove</button>
          </div>
        </li>`;
      }).join('');
      $('[data-bag-empty]').hidden = n > 0;
      $('[data-bag-foot]').hidden = n === 0;
      $('[data-bag-subtotal]').textContent = inr(this.total());
    },
  };
  $('[data-bag-list]').addEventListener('click', (e) => {
    const step = e.target.closest('[data-bag-step]');
    const remove = e.target.closest('[data-bag-remove]');
    if (step) {
      const key = step.dataset.bagStep;
      const [i, d] = key.split(':').map(Number);
      bag.step(i, d);
      const again = $(`[data-bag-step="${key}"]`);
      (again && !again.disabled ? again : $(`[data-bag-step="${i}:${-d}"]`))?.focus();
    }
    if (remove) {
      const i = Number(remove.dataset.bagRemove);
      const name = byId[bag.items[i].id].name;
      bag.remove(i);
      say(`Removed from your bag: ${name}`);
      ($('[data-bag-remove]') || $('#bag .offcanvas-header .sq-icon-btn'))?.focus();
    }
  });
  bag.render();

  /* ---------- Size tables ---------- */
  const sizeRows = SIZES.map((s) => `<tr><th scope="row">${s.size}</th><td>${s.bust}</td><td>${s.waist}</td><td>${s.hip}</td><td>${s.shoulder}</td></tr>`).join('');
  $$('[data-qv-guide], [data-size-rows]').forEach((tbody) => { tbody.innerHTML = sizeRows; });

  /* ---------- Quick view ---------- */
  const qvEl = $('#quickview');
  const qvModal = qvEl ? bootstrap.Modal.getOrCreateInstance(qvEl) : null;
  const qv = { product: null, size: null, qty: 1 };

  function setMainImage(name, alt) {
    const img = $('[data-qv-main]');
    img.src = src(name, 760);
    img.alt = alt;
  }

  function openQuickView(id) {
    const p = byId[id];
    if (!p || !qvModal) return;
    qv.product = p; qv.size = null; qv.qty = 1;
    setMainImage(p.images[0], p.alt);
    $('[data-qv-thumbs]').innerHTML = p.images.length > 1
      ? p.images.map((name, i) => `<button type="button" class="sq-qv__thumb" data-qv-thumb="${name}" aria-pressed="${i === 0}" aria-label="Show image ${i + 1} of ${p.images.length}"><img src="${src(name, 420)}" alt="" width="56" height="72"></button>`).join('')
      : '';
    $$('[data-qv-step]', qvEl).forEach((b) => { b.hidden = p.images.length < 2; });
    $('[data-qv-coll]').textContent = p.collection;
    $('[data-qv-name]').textContent = p.name;
    $('[data-qv-price]').innerHTML = priceHTML(p);
    $('[data-qv-desc]').textContent = p.description;
    $('[data-qv-details]').innerHTML = p.details.map((d) => `<li>${esc(d)}</li>`).join('');
    $('[data-qv-sizes]').innerHTML = SIZES.map((s) => `<button type="button" class="sq-size" data-size="${s.size}" aria-pressed="false">${s.size}</button>`).join('');
    $('[data-qv-error]').textContent = '';
    $('[data-qv-qty-value]').textContent = '1';
    $('[data-qv-custom]').href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(`Hello SADQA, I'd like the ${p.name} made to my measurements.`)}`;
    const heart = $('[data-qv-wish]');
    if (heart) {
      heart.dataset.wish = p.id;
      heart.setAttribute('aria-pressed', String(wishes.has(p.id)));
      heart.setAttribute('aria-label', `Save ${p.name} to wishlist`);
    }
    bootstrap.Collapse.getInstance('#qv-guide')?.hide();
    qvModal.show();
  }

  if (qvEl) {
    qvEl.addEventListener('click', (e) => {
      const thumb = e.target.closest('[data-qv-thumb]');
      if (thumb) {
        $$('[data-qv-thumb]', qvEl).forEach((t) => t.setAttribute('aria-pressed', String(t === thumb)));
        setMainImage(thumb.dataset.qvThumb, qv.product.alt);
      }
      // the arrows over the picture (phones) step through the same thumbnails, round and round
      const stepBtn = e.target.closest('[data-qv-step]');
      if (stepBtn) {
        const thumbs = $$('[data-qv-thumb]', qvEl);
        const i = thumbs.findIndex((t) => t.getAttribute('aria-pressed') === 'true');
        const to = thumbs[(i + Number(stepBtn.dataset.qvStep) + thumbs.length) % thumbs.length];
        if (to) {
          thumbs.forEach((t) => t.setAttribute('aria-pressed', String(t === to)));
          setMainImage(to.dataset.qvThumb, qv.product.alt);
        }
      }
      const size = e.target.closest('[data-size]');
      if (size) {
        qv.size = size.dataset.size;
        $$('[data-size]', qvEl).forEach((b) => b.setAttribute('aria-pressed', String(b === size)));
        $('[data-qv-error]').textContent = '';
      }
      const qty = e.target.closest('[data-qv-qty]');
      if (qty) {
        qv.qty = Math.max(1, Math.min(9, qv.qty + Number(qty.dataset.qvQty)));
        $('[data-qv-qty-value]').textContent = qv.qty;
      }
      if (e.target.closest('[data-qv-add]')) {
        if (!qv.size) {
          $('[data-qv-error]').textContent = 'Choose a size to continue.';
          $('[data-size]', qvEl)?.focus();
          return;
        }
        bag.add(qv.product.id, qv.size, qv.qty);
        qvEl.addEventListener('hidden.bs.modal', () => bootstrap.Offcanvas.getOrCreateInstance('#bag').show(), { once: true });
        qvModal.hide();
      }
    });
  }

  /* ---------- Shared click handling ---------- */
  document.addEventListener('click', (e) => {
    const demo = e.target.closest('[data-demo]');
    if (demo) { e.preventDefault(); say(demo.dataset.demo); return; }
    const guide = e.target.closest('[data-open-size-guide]');
    if (guide) { e.preventDefault(); bootstrap.Modal.getOrCreateInstance('#sizeguide').show(); return; }
    const trigger = e.target.closest('[data-qv]');
    if (trigger) { e.preventDefault(); openQuickView(trigger.dataset.qv); }
  });

  /* ---------- C. Hero video: play only while visible ---------- */
  $$('video[data-autoplay]').forEach((video) => {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && motionOK()) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 }).observe(video);
  });

  /* ---------- G. Craft details ---------- */
  (function craft() {
    const list = $('[data-craft-list]');
    const stage = $('[data-craft-stage]');
    if (!list || !stage) return;
    const tabs = $$('[role="tab"]', list);
    const video = $('[data-craft-video]', stage);
    const img = $('[data-craft-img]', stage);
    const zoom = $('[data-zoom]', stage);
    const from = $('[data-craft-from]');
    const view = $('[data-craft-view]');
    const DETAILS = {
      'evil-eye': { video: true, product: 'nazar-rust' },
      hamsa: { img: 'craft-hamsa-360', product: 'nazar-ivory', alt: 'Close-up of blue hamsa embroidery on ivory' },
      peacock: { img: 'craft-peacock-504', product: 'nazar-espresso', alt: 'Close-up of blue, white and gold evil-eye handwork on deep espresso' },
      chain: { img: 'craft-chain-720', product: 'nineties', alt: 'Close-up of handworked chains over a rust orange georgette drape' },
      net: { img: 'craft-netjacket-504', product: 'midnight-edit', alt: 'Close-up of handwork on a lined black net jacket' },
    };
    let inView = false;

    function select(tab, moveFocus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (moveFocus) {
        tab.focus();
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      }
      stage.setAttribute('aria-labelledby', tab.id);
      const d = DETAILS[tab.dataset.craft];
      if (d.video) {
        img.classList.remove('is-active');
        video.classList.add('is-active');
        if (inView && motionOK()) video.play().catch(() => {});
      } else {
        video.pause();
        video.classList.remove('is-active');
        const next = `assets/img/${d.img}.webp`;
        img.alt = d.alt;
        if (img.getAttribute('src') === next) { img.classList.add('is-active'); }
        else {
          img.classList.remove('is-active');
          img.addEventListener('load', () => img.classList.add('is-active'), { once: true });
          img.src = next;
        }
      }
      const p = byId[d.product];
      from.textContent = p.name;
      view.dataset.qv = p.id;
    }

    list.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) select(tab, false);
    });
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const moves = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in moves) { e.preventDefault(); select(tabs[(i + moves[e.key] + tabs.length) % tabs.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      else if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });

    // Hover to look closer (mouse only).
    zoom.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') zoom.classList.add('is-zooming'); });
    zoom.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = zoom.getBoundingClientRect();
      zoom.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
      zoom.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
    zoom.addEventListener('pointerleave', () => zoom.classList.remove('is-zooming'));

    // The close-up film plays only while the section is on screen.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView && video.classList.contains('is-active') && motionOK()) video.play().catch(() => {});
        else video.pause();
      }, { threshold: 0.3 }).observe(stage);
    }
  })();

  /* ---------- I. Client diaries counter ---------- */
  (function diaries() {
    const carousel = $('#diaries-carousel');
    const count = $('[data-diaries-count]');
    if (!carousel || !count) return;
    const total = $$('.carousel-item', carousel).length;
    carousel.addEventListener('slid.bs.carousel', (e) => { count.textContent = `${e.to + 1} / ${total}`; });
  })();

  /* ---------- Shine and motion ---------- */

  // Seeded random numbers, so the sparkles sit in the same places on every visit.
  function seeded(seed) {
    let t = seed >>> 0;
    return () => {
      t = (t + 0x6D2B79F5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Sequin glints, scattered once into each [data-sparkles] layer.
  $$('[data-sparkles]').forEach((layer) => {
    const n = Number(layer.dataset.sparkles) || 12;
    const rand = seeded(Number(layer.dataset.sparklesSeed) || 7);
    const flecks = layer.classList.contains('sq-sparkles--flecks');
    const frag = document.createDocumentFragment();
    for (let k = 0; k < n; k += 1) {
      const s = document.createElement('i');
      const size = flecks ? 3 + rand() * 5 : (rand() < 0.72 ? 5 + rand() * 6 : 11 + rand() * 8);
      s.className = 'sq-spark';
      s.style.cssText = `--x:${(rand() * 100).toFixed(1)}%;--y:${(3 + rand() * 94).toFixed(1)}%;--s:${size.toFixed(1)}px;--t:${(3 + rand() * 4).toFixed(2)}s;--d:${(-rand() * 7).toFixed(2)}s`;
      frag.appendChild(s);
    }
    layer.appendChild(frag);
  });

  // Scroll reveals. Once an element has arrived, data-reveal is removed so it behaves normally.
  // Inside a [data-reveal-group] the group is watched instead: clipped tiles have no visible area
  // to intersect, and tiles in a sideways scroller would otherwise wait off screen.
  const revealGroups = new Map();
  function reveal(el) {
    el.classList.add('is-in');
    const i = Number(el.style.getPropertyValue('--i')) || 0;
    setTimeout(() => { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); }, 2900 + i * 140);
  }
  const revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      revealIO.unobserve(entry.target);
      (revealGroups.get(entry.target) || [entry.target]).forEach(reveal);
      revealGroups.delete(entry.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 }) : null;

  function observeReveals(scope) {
    $$('[data-reveal]', scope || document).forEach((el) => {
      if (!revealIO || !root.classList.contains('js-motion')) { el.removeAttribute('data-reveal'); return; }
      const group = el.parentElement && el.parentElement.closest('[data-reveal-group]');
      if (!group) { revealIO.observe(el); return; }
      if (!revealGroups.has(group)) { revealGroups.set(group, []); revealIO.observe(group); }
      if (!revealGroups.get(group).includes(el)) revealGroups.get(group).push(el);
    });
  }
  observeReveals();

  // Loops in sections that are off screen wait until they come back.
  if ('IntersectionObserver' in window) {
    const scopeIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-paused', !entry.isIntersecting));
    }, { rootMargin: '120px 0px' });
    $$('[data-anim-scope]').forEach((el) => scopeIO.observe(el));
  }

  // Hero: the lamplight leans towards a mouse, and glints follow it.
  (function heroLight() {
    const hero = $('[data-hero]');
    if (!hero) return;
    const glow = $('.sq-hero__glow', hero);
    const trail = $('.sq-trail', hero);
    let tx = 0; let ty = 0; let gx = 0; let gy = 0; let raf = 0; let last = 0; let live = 0;
    const step = () => {
      gx += (tx - gx) * 0.06;
      gy += (ty - gy) * 0.06;
      glow.style.translate = `${gx.toFixed(1)}px ${gy.toFixed(1)}px`;
      raf = (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) ? requestAnimationFrame(step) : 0;
    };
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !motionOK()) return;
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width * 0.7) * 0.35;
      ty = (e.clientY - r.top - r.height * 0.45) * 0.35;
      if (!raf) raf = requestAnimationFrame(step);
      const now = performance.now();
      if (now - last < 55 || live > 14) return;
      last = now;
      live += 1;
      const g = document.createElement('i');
      g.style.cssText = `left:${(e.clientX - r.left).toFixed(0)}px;top:${(e.clientY - r.top).toFixed(0)}px;--s:${(6 + Math.random() * 7).toFixed(1)}px;--dx:${(Math.random() * 24 - 12).toFixed(1)}px;--dy:${(-8 - Math.random() * 22).toFixed(1)}px`;
      g.addEventListener('animationend', () => { g.remove(); live -= 1; }, { once: true });
      trail.appendChild(g);
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(step); });
  })();

  // Gentle depth on wide screens: arches drift at different speeds as the page scrolls.
  (function parallax() {
    const items = $$('[data-parallax]');
    if (!items.length) return;
    const wide = window.matchMedia('(min-width: 992px)');
    let ticking = false;
    const update = () => {
      ticking = false;
      const on = motionOK() && wide.matches;
      const mid = window.innerHeight / 2;
      items.forEach((el) => {
        if (!on) { el.style.translate = ''; return; }
        const section = el.closest('section') || el.parentElement;
        const r = section.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        const shift = (r.top + r.height / 2 - mid) * Number(el.dataset.parallax);
        el.style.translate = `0 ${shift.toFixed(1)}px`;
      });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  // WhatsApp: the label shows itself once per visit, a few seconds in.
  (function whatsappPeek() {
    const wa = $('.sq-wa');
    if (!wa) return;
    let seen = false;
    try { seen = sessionStorage.getItem('sadqa-wa') === '1'; } catch (e) { /* storage unavailable */ }
    if (seen) return;
    setTimeout(() => {
      wa.classList.add('is-peek');
      try { sessionStorage.setItem('sadqa-wa', '1'); } catch (e) { /* storage unavailable */ }
      setTimeout(() => wa.classList.remove('is-peek'), 4500);
    }, 6000);
  })();

  // Arrows under the strips that scroll sideways on phones (collections, craft details).
  // They hide themselves wherever the strip is a plain grid and nothing scrolls.
  $$('[data-scroll-nav]').forEach((nav) => {
    const track = document.getElementById(nav.dataset.scrollNav);
    if (!track) return;
    const buttons = $$('[data-scroll-dir]', nav);
    const step = () => {
      const first = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first ? first.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    };
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      nav.hidden = max < 4;
      buttons.forEach((b) => {
        const atEnd = Number(b.dataset.scrollDir) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max - 2;
        b.setAttribute('aria-disabled', String(atEnd));
      });
    };
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('[data-scroll-dir]');
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      track.scrollBy({ left: Number(b.dataset.scrollDir) * step(), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
    let raf = 0;
    track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync(); }); }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  renderWishCount(false);
  wishlistPage.render();
  window.SADQA_READY = true;
})();
