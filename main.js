/* =============================================
   HERR PEPPER — Main JS  (nav + cart)
   ============================================= */

(function () {
  'use strict';

  /* ─── Product catalogue ────────────────────── */
  const PRODUCTS = {
    'titty-haity': { id: 'titty-haity', name: 'TITTY HAITY', price: 350, img: 'assets/images/titty-haity.jpg' },
    'mango-jungo': { id: 'mango-jungo', name: 'MANGO JUNGO', price: 350, img: 'assets/images/mango-jungo.jpg' },
    'extra-hot':   { id: 'extra-hot',   name: 'EXTRA HOT',   price: 400, img: 'assets/images/extra-hot.jpg'   },
  };

  /* ─── Cart state (localStorage) ───────────── */
  const CART_KEY = 'herr_cart';

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }
  function cartTotal(cart) {
    return cart.reduce((s, i) => s + i.price * i.qty, 0);
  }
  function cartCount(cart) {
    return cart.reduce((s, i) => s + i.qty, 0);
  }

  function addToCart(id, qty) {
    const product = PRODUCTS[id];
    if (!product) return;
    const cart = getCart();
    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ ...product, qty });
    }
    saveCart(cart);
    refreshCartUI();
    openCart();
  }

  function removeFromCart(id) {
    saveCart(getCart().filter(i => i.id !== id));
    refreshCartUI();
  }

  function changeQty(id, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    saveCart(cart);
    refreshCartUI();
  }

  /* ─── Cart drawer ──────────────────────────── */
  function openCart() {
    const drawer  = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (!drawer) return;
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    const drawer  = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (!drawer) return;
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function refreshCartUI() {
    const cart  = getCart();
    const count = cartCount(cart);

    /* Header badge */
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.classList.toggle('visible', count > 0);
    });

    /* Drawer body */
    const body = document.getElementById('cartBody');
    const foot = document.getElementById('cartFoot');
    if (!body) return;

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty__icon">🛒</span>
          <p>Корзина пуста</p>
          <a href="shop.html" class="btn btn--outline" onclick="closeCartGlobal()">В МАГАЗИН</a>
        </div>`;
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item__img">
          <img src="${item.img}" alt="${item.name}" onerror="this.style.display='none'">
        </div>
        <div class="cart-item__info">
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__price">${item.price} ₽</p>
          <div class="qty-ctrl">
            <button class="qty-btn" data-id="${item.id}" data-dir="-1">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-dir="1">+</button>
          </div>
        </div>
        <button class="cart-item__remove" data-id="${item.id}" aria-label="Удалить">✕</button>
      </div>`).join('');

    const total = cartTotal(cart);
    foot.innerHTML = `
      <div class="cart-total">
        <span>Итого</span>
        <strong>${total} ₽</strong>
      </div>
      <a href="cart.html" class="btn btn--primary btn--full">ОФОРМИТЬ ЗАКАЗ</a>
      <button class="cart-continue" onclick="closeCartGlobal()">Продолжить покупки</button>`;

    /* Bind qty + remove buttons inside drawer */
    body.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => changeQty(btn.dataset.id, Number(btn.dataset.dir)));
    });
    body.querySelectorAll('.cart-item__remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
    });
  }

  /* Expose for inline onclick */
  window.closeCartGlobal = closeCart;

  /* ─── "Add to cart" card controls ─────────── */
  function initCardControls() {
    /* Qty stepper on cards */
    document.querySelectorAll('.card-qty').forEach(ctrl => {
      const valEl = ctrl.querySelector('.qty-val');
      ctrl.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const cur  = parseInt(valEl.textContent, 10);
          const next = Math.max(1, cur + Number(btn.dataset.dir));
          valEl.textContent = next;
        });
      });
    });

    /* Add-to-cart buttons */
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', () => {
        const id    = btn.dataset.id;
        const qtyEl = btn.closest('.card-actions')?.querySelector('.qty-val');
        const qty   = qtyEl ? parseInt(qtyEl.textContent, 10) : 1;
        addToCart(id, qty);

        /* Flash feedback */
        const orig = btn.textContent;
        btn.textContent = '✓ ДОБАВЛЕНО';
        btn.disabled = true;
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 1200);
      });
    });
  }

  /* ─── Header scroll ─────────────────────────── */
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ─── Mobile nav ─────────────────────────────── */
  const navToggle = document.getElementById('navToggle');
  const nav       = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => {
      nav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }));
    document.addEventListener('click', e => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !navToggle.contains(e.target)) {
        nav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ─── Cart drawer events ─────────────────────── */
  document.getElementById('cartBtn')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });

  /* ─── Heat meter animate-in ──────────────────── */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.dot.on').forEach((dot, i) => {
          dot.style.opacity = '0';
          dot.style.transform = 'scale(0.4)';
          dot.style.transition = `opacity .3s ease ${i*80}ms, transform .3s ease ${i*80}ms`;
          setTimeout(() => { dot.style.opacity = '1'; dot.style.transform = 'scale(1)'; }, 60);
        });
        io.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.heat-meter').forEach(m => io.observe(m));
  }

  /* ─── Contact form ───────────────────────────── */
  const form       = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (form && formStatus) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!['name','contact','message'].every(f => form.querySelector(`#${f}`)?.value.trim())) {
        formStatus.style.color   = 'var(--red)';
        formStatus.textContent   = 'Пожалуйста, заполните все поля.';
        formStatus.style.display = 'block';
        return;
      }
      formStatus.style.color   = 'var(--gold)';
      formStatus.textContent   = 'Спасибо! Мы свяжемся с вами в ближайшее время. 🌶️';
      formStatus.style.display = 'block';
      form.reset();
    });
  }

  /* ─── Checkout page ──────────────────────────── */
  const orderSummary = document.getElementById('orderSummary');
  const orderTotal   = document.getElementById('orderTotal');
  if (orderSummary) {
    const cart = getCart();
    if (cart.length === 0) {
      orderSummary.innerHTML = '<p style="opacity:.5">Корзина пуста — <a href="shop.html">перейти в магазин</a></p>';
    } else {
      orderSummary.innerHTML = cart.map(item => `
        <div class="order-item">
          <img src="${item.img}" alt="${item.name}" onerror="this.style.display='none'">
          <div>
            <p class="order-item__name">${item.name}</p>
            <p class="order-item__qty">${item.qty} шт. × ${item.price} ₽</p>
          </div>
          <p class="order-item__sub">${item.qty * item.price} ₽</p>
        </div>`).join('');
      if (orderTotal) orderTotal.textContent = cartTotal(cart) + ' ₽';
    }

    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', e => {
        e.preventDefault();
        saveCart([]);
        window.location.href = 'order-success.html';
      });
    }
  }

  /* ─── Init ───────────────────────────────────── */
  refreshCartUI();
  initCardControls();

})();
