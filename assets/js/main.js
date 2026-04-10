/* ============================================================
   MAISON ÉLITE — Premium Furniture E-Commerce
   Main JavaScript — Interactions & Shopify Integration
   ============================================================ */

'use strict';

/* ─── LOADER ─────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader')?.classList.add('hidden');
    document.body.classList.add('page-loaded');
    // Trigger hero animation
    document.querySelector('.hero')?.classList.add('loaded');
  }, 2000);
});

/* ─── CUSTOM CURSOR ─────────────────────────────────────────── */
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');
let mouseX = 0, mouseY = 0, posX = 0, posY = 0;

if (cursor && follower && window.matchMedia('(pointer:fine)').matches) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  function animateCursor() {
    posX += (mouseX - posX) * 0.12;
    posY += (mouseY - posY) * 0.12;
    follower.style.left = posX + 'px';
    follower.style.top  = posY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states
  document.querySelectorAll('a, button, [data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('active');
      follower.classList.add('active');
      if (el.dataset.cursor === 'view') follower.classList.add('view-mode');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('active');
      follower.classList.remove('active', 'view-mode');
    });
  });
}

/* ─── SCROLL PROGRESS ────────────────────────────────────────── */
const scrollBar = document.createElement('div');
scrollBar.className = 'scroll-progress';
document.body.appendChild(scrollBar);

window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  scrollBar.style.width = (scrolled / maxScroll * 100) + '%';
}, { passive: true });

/* ─── HEADER BEHAVIOR ────────────────────────────────────────── */
const header = document.getElementById('header');
const hero = document.querySelector('.hero');
let lastScroll = 0;

function handleHeader() {
  const scrollY = window.scrollY;

  // Scrolled state
  if (scrollY > 50) {
    header?.classList.add('scrolled');
    header?.classList.remove('hero-mode');
  } else {
    header?.classList.remove('scrolled');
    if (hero) header?.classList.add('hero-mode');
  }

  // Announcement bar hide
  const announcement = document.querySelector('.announcement');
  if (announcement) {
    if (scrollY > 100) announcement.classList.add('hidden');
    else announcement.classList.remove('hidden');
  }

  lastScroll = scrollY;
}

window.addEventListener('scroll', handleHeader, { passive: true });
handleHeader();

/* ─── SCROLL REVEAL ──────────────────────────────────────────── */
const revealElements = document.querySelectorAll('[data-reveal]');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = el.dataset.delay || i * 80;
      setTimeout(() => el.classList.add('revealed'), parseInt(delay));
      revealObserver.unobserve(el);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

/* ─── COUNTER ANIMATION ──────────────────────────────────────── */
function animateCounter(el, target, suffix = '') {
  const duration = 1800;
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      animateCounter(el, target, suffix);
      statsObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => statsObserver.observe(el));

/* ─── MOBILE NAV ─────────────────────────────────────────────── */
const hamburger = document.querySelector('.hamburger');
const mobileNav = document.querySelector('.mobile-nav');
let navOpen = false;

hamburger?.addEventListener('click', () => {
  navOpen = !navOpen;
  mobileNav?.classList.toggle('open', navOpen);
  document.body.style.overflow = navOpen ? 'hidden' : '';

  const spans = hamburger.querySelectorAll('span');
  if (navOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(4px, 4px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(4px, -4px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

/* ─── CART DRAWER ────────────────────────────────────────────── */
const cartState = {
  open: false,
  items: JSON.parse(localStorage.getItem('me_cart') || '[]'),
};

function saveCart() {
  localStorage.setItem('me_cart', JSON.stringify(cartState.items));
  renderCart();
  updateCartCount();
}

function updateCartCount() {
  const count = cartState.items.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'inline-flex' : 'none';
  });
}

function renderCart() {
  const itemsEl = document.querySelector('.cart-items');
  const subtotalEl = document.querySelector('.cart-subtotal-price');
  if (!itemsEl) return;

  if (cartState.items.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <p>Votre panier est vide</p>
        <a href="collection.html" class="btn-ghost" style="margin-top:1rem">
          <span>Explorer les collections</span>
          <span class="arrow"></span>
        </a>
      </div>`;
    if (subtotalEl) subtotalEl.textContent = '0,00 €';
    return;
  }

  const total = cartState.items.reduce((s, i) => s + i.price * i.qty, 0);
  itemsEl.innerHTML = cartState.items.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="cart-item-info">
        <span class="cart-item-brand">${item.brand}</span>
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-variant">${item.variant || ''}</span>
        <div class="qty-control">
          <button class="qty-btn" data-idx="${idx}" data-action="minus">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" data-idx="${idx}" data-action="plus">+</button>
        </div>
        <span class="cart-item-price">${(item.price * item.qty).toLocaleString('fr-FR')} €</span>
      </div>
    </div>`).join('');

  if (subtotalEl) subtotalEl.textContent = total.toLocaleString('fr-FR') + ' €';

  // Qty buttons
  itemsEl.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      const action = btn.dataset.action;
      if (action === 'plus') cartState.items[idx].qty++;
      else {
        cartState.items[idx].qty--;
        if (cartState.items[idx].qty <= 0) cartState.items.splice(idx, 1);
      }
      saveCart();
    });
  });
}

function openCart() {
  document.querySelector('.cart-overlay')?.classList.add('open');
  document.querySelector('.cart-drawer')?.classList.add('open');
  document.body.style.overflow = 'hidden';
  cartState.open = true;
  renderCart();
}

function closeCart() {
  document.querySelector('.cart-overlay')?.classList.remove('open');
  document.querySelector('.cart-drawer')?.classList.remove('open');
  document.body.style.overflow = '';
  cartState.open = false;
}

document.querySelectorAll('[data-open-cart]').forEach(el =>
  el.addEventListener('click', openCart));
document.querySelector('.cart-overlay')?.addEventListener('click', closeCart);
document.querySelector('.cart-close')?.addEventListener('click', closeCart);

function addToCart(product) {
  const existing = cartState.items.find(i => i.id === product.id && i.variant === product.variant);
  if (existing) existing.qty++;
  else cartState.items.push({ ...product, qty: 1 });
  saveCart();
  showToast(`"${product.name}" ajouté au panier`);
  setTimeout(openCart, 400);
}

/* ─── WISHLIST ───────────────────────────────────────────────── */
const wishlist = new Set(JSON.parse(localStorage.getItem('me_wishlist') || '[]'));

function toggleWishlist(btn, productId) {
  if (wishlist.has(productId)) {
    wishlist.delete(productId);
    btn.classList.remove('active');
    showToast('Retiré des favoris');
  } else {
    wishlist.add(productId);
    btn.classList.add('active');
    showToast('Ajouté aux favoris ♡');
  }
  localStorage.setItem('me_wishlist', JSON.stringify([...wishlist]));
}

document.querySelectorAll('[data-wishlist]').forEach(btn => {
  const id = btn.dataset.wishlist;
  if (wishlist.has(id)) btn.classList.add('active');
  btn.addEventListener('click', () => toggleWishlist(btn, id));
});

/* ─── ADD TO CART BUTTONS ────────────────────────────────────── */
document.querySelectorAll('[data-add-cart]').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('[data-product]');
    if (!card) return;
    addToCart({
      id:      card.dataset.product,
      name:    card.dataset.name,
      brand:   card.dataset.brand || 'Maison Élite',
      price:   parseFloat(card.dataset.price),
      image:   card.dataset.image || '',
      variant: card.dataset.variant || '',
    });
  });
});

/* ─── TOAST NOTIFICATION ─────────────────────────────────────── */
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ─── PRODUCT CONFIGURATOR ───────────────────────────────────── */
document.querySelectorAll('.color-swatch').forEach(swatch => {
  swatch.addEventListener('click', () => {
    swatch.closest('.color-swatches')
          .querySelectorAll('.color-swatch')
          .forEach(s => s.classList.remove('active'));
    swatch.classList.add('active');
    const label = swatch.closest('.config-section')?.querySelector('.config-label span');
    if (label) label.textContent = swatch.title || swatch.dataset.color;
  });
});

document.querySelectorAll('.material-option').forEach(opt => {
  opt.addEventListener('click', () => {
    opt.closest('.material-options')
       .querySelectorAll('.material-option')
       .forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    const label = opt.closest('.config-section')?.querySelector('.config-label span');
    if (label) label.textContent = opt.textContent;
  });
});

/* ─── PRODUCT GALLERY (Product Page) ────────────────────────── */
const galleryMain = document.querySelector('.product-gallery-main');
const thumbs = document.querySelectorAll('.thumb');

thumbs.forEach((thumb, i) => {
  thumb.addEventListener('click', () => {
    thumbs.forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
    if (galleryMain) {
      const newSrc = thumb.querySelector('img')?.src;
      const mainImg = galleryMain.querySelector('img');
      if (mainImg && newSrc) {
        mainImg.style.opacity = '0';
        setTimeout(() => {
          mainImg.src = newSrc;
          mainImg.style.opacity = '1';
        }, 200);
        mainImg.style.transition = 'opacity 0.2s';
      }
    }
  });
});

/* Image Zoom on Hover */
galleryMain?.addEventListener('mousemove', (e) => {
  const rect = galleryMain.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  const img = galleryMain.querySelector('img');
  if (img) img.style.transformOrigin = `${x}% ${y}%`;
});
galleryMain?.addEventListener('mouseenter', () => {
  const img = galleryMain.querySelector('img');
  if (img) img.style.transform = 'scale(1.25)';
});
galleryMain?.addEventListener('mouseleave', () => {
  const img = galleryMain.querySelector('img');
  if (img) { img.style.transform = ''; img.style.transformOrigin = ''; }
});

/* ─── ACCORDIONS ─────────────────────────────────────────────── */
document.querySelectorAll('.accordion-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const isOpen = trigger.classList.contains('open');
    // Close all
    document.querySelectorAll('.accordion-trigger').forEach(t => {
      t.classList.remove('open');
      t.nextElementSibling.style.maxHeight = null;
    });
    // Toggle clicked
    if (!isOpen) {
      trigger.classList.add('open');
      const content = trigger.nextElementSibling;
      content.style.maxHeight = content.scrollHeight + 'px';
    }
  });
});

/* ─── FILTER PILLS ───────────────────────────────────────────── */
document.querySelectorAll('.filter-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    const group = pill.closest('.filter-pills');
    group?.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    filterProducts(pill.dataset.filter);
  });
});

function filterProducts(filter) {
  const grid = document.querySelector('.products-grid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.product-card');
  cards.forEach(card => {
    if (filter === 'all' || !filter || card.dataset.category === filter) {
      card.style.display = '';
      setTimeout(() => { card.style.opacity = '1'; card.style.transform = ''; }, 10);
    } else {
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      setTimeout(() => { card.style.display = 'none'; }, 300);
    }
    card.style.transition = 'opacity 0.3s, transform 0.3s';
  });
}

/* ─── QUICK VIEW MODAL ───────────────────────────────────────── */
const modal = document.querySelector('.modal-overlay');
const modalClose = document.querySelector('.modal-close');

document.querySelectorAll('[data-quick-view]').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('[data-product]');
    if (!card || !modal) return;

    const img = card.querySelector('.product-img-wrap img')?.src;
    const name = card.dataset.name;
    const price = card.dataset.price;
    const brand = card.dataset.brand;

    modal.querySelector('.modal-image img').src = img || '';
    modal.querySelector('.modal-product-name').textContent = name || '';
    modal.querySelector('.modal-product-price').textContent = price ? price + ' €' : '';
    modal.querySelector('.modal-product-brand').textContent = brand || '';

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

function closeModal() {
  modal?.classList.remove('open');
  document.body.style.overflow = '';
}

/* ─── NEWSLETTER ─────────────────────────────────────────────── */
document.querySelector('.newsletter-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = e.target.querySelector('input');
  const email = input?.value;
  if (!email) return;
  showToast('Merci ! Vous êtes maintenant inscrit(e).');
  input.value = '';
  // [SHOPIFY] POST to /contact with form_type: 'customer' and customer[email]
});

/* ─── PARALLAX ───────────────────────────────────────────────── */
let ticking = false;
function updateParallax() {
  const scrollY = window.scrollY;
  document.querySelectorAll('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.3;
    const rect = el.closest('section')?.getBoundingClientRect();
    if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
      el.style.transform = `translateY(${scrollY * speed}px)`;
    }
  });
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateParallax);
    ticking = true;
  }
}, { passive: true });

/* ─── COLLECTION HORIZONTAL SCROLL ──────────────────────────── */
const collScroll = document.querySelector('.collections-scroll');
if (collScroll) {
  let isDown = false, startX, scrollLeft;
  collScroll.addEventListener('mousedown', (e) => {
    isDown = true; startX = e.pageX - collScroll.offsetLeft;
    scrollLeft = collScroll.scrollLeft;
    collScroll.style.cursor = 'grabbing';
  });
  collScroll.addEventListener('mouseup', () => { isDown = false; collScroll.style.cursor = 'grab'; });
  collScroll.addEventListener('mouseleave', () => { isDown = false; });
  collScroll.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - collScroll.offsetLeft;
    collScroll.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });
}

/* ─── CHECKOUT BUTTON ────────────────────────────────────────── */
document.querySelector('.cart-checkout-btn')?.addEventListener('click', () => {
  // [SHOPIFY] window.location.href = '/checkout';
  showToast('Redirection vers le paiement sécurisé...');
});

/* ─── SIDEBAR CHECKBOXES ─────────────────────────────────────── */
document.querySelectorAll('.sidebar-option').forEach(opt => {
  opt.addEventListener('click', () => {
    opt.classList.toggle('checked');
    applyFilters();
  });
});

function applyFilters() {
  const checked = [...document.querySelectorAll('.sidebar-option.checked')]
    .map(el => el.dataset.value).filter(Boolean);

  document.querySelectorAll('.products-grid .product-card').forEach(card => {
    if (checked.length === 0 || checked.some(v => card.dataset.category === v)) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

/* ─── STICKY ADD TO CART (Product Page) ─────────────────────── */
const addCartSection = document.querySelector('.sticky-add-cart');
const productHero = document.querySelector('.product-details');
if (addCartSection && productHero) {
  const stickyBar = document.createElement('div');
  stickyBar.className = 'sticky-buy-bar';
  stickyBar.style.cssText = `
    position:fixed; bottom:0; left:0; right:0; z-index:900;
    background:white; padding:1rem 4vw; box-shadow:0 -2px 20px rgba(0,0,0,0.08);
    display:flex; gap:1rem; align-items:center; justify-content:space-between;
    transform:translateY(100%); transition:transform 0.3s;
  `;
  stickyBar.innerHTML = `
    <div style="font-family:var(--font-serif); font-size:1.1rem"></div>
    <button class="btn-add-cart" style="max-width:240px" data-sticky-cart>
      Ajouter au panier
    </button>`;
  document.body.appendChild(stickyBar);

  const productTitle = document.querySelector('.product-details h1');
  stickyBar.querySelector('div').textContent = productTitle?.textContent || '';

  const observer = new IntersectionObserver(([entry]) => {
    stickyBar.style.transform = entry.isIntersecting ? 'translateY(100%)' : 'translateY(0)';
  }, { threshold: 0.5 });
  observer.observe(addCartSection);
}

/* ─── PRICE RANGE SLIDER ─────────────────────────────────────── */
const rangeInput = document.querySelector('.range-input');
if (rangeInput) {
  const maxLabel = document.querySelector('.range-max');
  rangeInput.addEventListener('input', () => {
    if (maxLabel) maxLabel.textContent = parseInt(rangeInput.value).toLocaleString('fr-FR') + ' €';
  });
}

/* ─── INIT ───────────────────────────────────────────────────── */
updateCartCount();
renderCart();

/* ─── SHOPIFY INTEGRATION HOOKS ─────────────────────────────── */
/*
  ┌─────────────────────────────────────────────────────────────┐
  │  SHOPIFY INTEGRATION GUIDE                                  │
  ├─────────────────────────────────────────────────────────────┤
  │                                                             │
  │  1. STOREFRONT API (Hydrogen/Headless)                      │
  │     - Use @shopify/hydrogen for React/Next.js               │
  │     - Replace addToCart() with Shopify Cart API             │
  │       POST /api/2024-01/graphql.json                        │
  │                                                             │
  │  2. BUY BUTTON SDK (Simple integration)                     │
  │     <script src="https://sdks.shopifycdn.com/               │
  │       buy-button/latest/buy-button-storefront.min.js">      │
  │     </script>                                               │
  │                                                             │
  │  3. AJAX API (Liquid theme)                                 │
  │     addToCart → POST /cart/add.js                           │
  │     getCart   → GET  /cart.js                               │
  │     updateCart→ POST /cart/update.js                        │
  │                                                             │
  │  4. PRODUCT PRICES                                          │
  │     Replace static prices with {{ product.price | money }}  │
  │                                                             │
  │  5. WISHLIST                                                │
  │     Integrate with Shopify Wishlist API or apps like        │
  │     Wishlist Plus, Growave, etc.                            │
  │                                                             │
  └─────────────────────────────────────────────────────────────┘
*/

/* Example Shopify AJAX Cart integration (uncomment when deploying):

async function shopifyAddToCart(variantId, quantity = 1) {
  const response = await fetch('/cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: variantId, quantity })
  });
  const data = await response.json();
  return data;
}

async function shopifyGetCart() {
  const response = await fetch('/cart.js');
  return await response.json();
}
*/
