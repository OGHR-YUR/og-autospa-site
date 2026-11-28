const CONFIG = {
  PHONE: '(385) 346-8125',
  PHONE_E164: '+13853468125',
  EMAIL: 'o.g.autospa.services@gmail.com',
  AREA: 'Salt Lake City and the Salt Lake Valley',
  EST: '2024',
  TAX_RATE: 0.0745,
  DEPOSIT_PERCENT: 0.5,
  AFTER_HOURS_FEE: 50,
  HOURS: [
    { day: 'Wednesday', hours: 'Starts from 12 PM until midnight' },
    { day: 'Thursday – Saturday', hours: 'Starts from 8 AM until midnight' },
    { day: 'Sunday – Tuesday', hours: 'Closed' }
  ],
  BOOKING_URL: 'https://example.com/booking',
  FORM_ENDPOINT: '',
  SHOP_URL: 'https://11u81s-f0.myshopify.com',
  SOCIAL: {
    instagram: '',
    tiktok: '',
    facebook: '',
    google: ''
  },
  SERVICES: [
    { id: 'maintenance', name: 'Maintenance Detail', badge: 'Best for recent clean', featured: true, prices: { sedan: 109, suv: 139, large: 169 } },
    { id: 'exterior', name: 'Exterior Wash', badge: 'Fast refresh', featured: true, prices: { sedan: 89, suv: 109, large: 129 } },
    { id: 'full', name: 'Full Detail', badge: 'Most popular', featured: true, prices: { sedan: 259, suv: 319, large: 389 } },
    { id: 'interior', name: 'Interior Only', badge: 'Deep clean', featured: true, prices: { sedan: 169, suv: 219, large: 259 } },
    { id: 'deep', name: 'Deep Interior', badge: 'Stain removal', featured: false, prices: { sedan: 229, suv: 279, large: 329 } },
    { id: 'signature', name: 'Signature Detail', badge: 'Luxury finish', featured: false, prices: { sedan: 329, suv: 389, large: 449 } },
    { id: 'wax', name: 'Polish & Wax', badge: 'Gloss boost', featured: false, prices: { sedan: 179, suv: 229, large: 279 } }
  ],
  PHOTOS: {
    gallery: []
  }
};

const SIZE_LABELS = ['sedan', 'suv', 'large'];
const SIZE_TITLES = { sedan: 'Sedan / Coupe', suv: 'SUV / Truck', large: 'Large SUV / Van' };

function money(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

function applyConfig() {
  document.querySelectorAll('[data-config]').forEach(el => {
    const key = el.getAttribute('data-config');
    if (key === 'phone') el.textContent = CONFIG.PHONE;
    if (key === 'email') el.textContent = CONFIG.EMAIL;
    if (key === 'area') el.textContent = CONFIG.AREA;
    if (key === 'est') el.textContent = CONFIG.EST;
    if (key === 'tax-rate') el.textContent = (CONFIG.TAX_RATE * 100).toFixed(2) + '%';
    if (key === 'deposit') el.textContent = (CONFIG.DEPOSIT_PERCENT * 100).toFixed(0) + '%';
    if (key === 'after-hours-fee') el.textContent = money(CONFIG.AFTER_HOURS_FEE);
    if (key === 'year') el.textContent = new Date().getFullYear();
  });

  document.querySelectorAll('[data-link="tel"]').forEach(el => {
    el.href = `tel:${CONFIG.PHONE_E164}`;
  });

  document.querySelectorAll('[data-link="email"]').forEach(el => {
    el.href = `mailto:${CONFIG.EMAIL}`;
  });

  document.querySelectorAll('[data-link="book"]').forEach(el => {
    el.href = CONFIG.BOOKING_URL || 'book.html';
  });

  document.querySelectorAll('[data-link="sms"]').forEach(el => {
    el.href = `sms:${CONFIG.PHONE_E164}`;
  });

  document.querySelectorAll('[data-link="shop"]').forEach(el => {
    el.href = CONFIG.SHOP_URL;
  });

  document.querySelectorAll('[data-social]').forEach(el => {
    const key = el.getAttribute('data-social');
    const url = CONFIG.SOCIAL[key];
    if (!url) {
      el.closest('li')?.remove();
      return;
    }
    el.href = url;
  });

  const hoursEl = document.querySelector('[data-hours]');
  if (hoursEl) {
    hoursEl.innerHTML = CONFIG.HOURS.map(item => `<li><span>${item.day}</span><span>${item.hours}</span></li>`).join('');
  }
}

function renderFeaturedServices() {
  const featureRoot = document.querySelector('[data-services="featured"]');
  if (!featureRoot) return;

  const featured = CONFIG.SERVICES.filter(s => s.featured);
  featureRoot.innerHTML = featured.map(service => {
    const sedan = service.prices.sedan;
    const label = service.badge ? `<span class="eyebrow">${service.badge}</span>` : '';
    return `
      <article class="card">
        ${label}
        <h3>${service.name}</h3>
        <p class="muted">Starting at <strong>${money(sedan)}</strong></p>
        <p class="mt-0">Sedan / Coupe starting at ${money(sedan)} • SUV starting at ${money(service.prices.suv)} • Large starting at ${money(service.prices.large)}</p>
        <a class="btn btn-ghost" href="services.html">View details</a>
      </article>
    `;
  }).join('');
}

function renderPriceTable() {
  const root = document.querySelector('[data-price-table]');
  if (!root) return;

  const rows = CONFIG.SERVICES.map(service => {
    const sedan = service.prices.sedan;
    const suv = service.prices.suv;
    const large = service.prices.large;
    const totalSedan = sedan * (1 + CONFIG.TAX_RATE);
    const totalSuv = suv * (1 + CONFIG.TAX_RATE);
    const totalLarge = large * (1 + CONFIG.TAX_RATE);
    return `
      <tr>
        <td><strong>${service.name}</strong>${service.badge ? `<br><small>${service.badge}</small>` : ''}</td>
        <td>Starting at ${money(sedan)}<br><small class="with-tax">Starting at ${money(totalSedan)} with tax</small></td>
        <td>Starting at ${money(suv)}<br><small class="with-tax">Starting at ${money(totalSuv)} with tax</small></td>
        <td>Starting at ${money(large)}<br><small class="with-tax">Starting at ${money(totalLarge)} with tax</small></td>
      </tr>
    `;
  }).join('');

  root.innerHTML = `
    <table class="price-table">
      <thead>
        <tr>
          <th>Package</th>
          <th>Sedan / Coupe</th>
          <th>SUV / Truck</th>
          <th>Large SUV / Van</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function populateEstimator() {
  const serviceSelect = document.getElementById('est-service');
  const sizeSelect = document.getElementById('est-size');
  const lateCheckbox = document.getElementById('est-late');
  if (!serviceSelect || !sizeSelect) return;

  serviceSelect.innerHTML = CONFIG.SERVICES.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  sizeSelect.innerHTML = Object.entries(SIZE_TITLES).map(([key, label]) => `<option value="${key}">${label}</option>`).join('');

  const update = () => {
    const service = CONFIG.SERVICES.find(s => s.id === serviceSelect.value);
    const size = sizeSelect.value;
    const base = service.prices[size];
    const lateFee = lateCheckbox.checked ? CONFIG.AFTER_HOURS_FEE : 0;
    const subtotal = base + lateFee;
    const tax = subtotal * CONFIG.TAX_RATE;
    const total = subtotal + tax;
    const deposit = total * CONFIG.DEPOSIT_PERCENT;

    const sub = document.getElementById('est-sub');
    const taxEl = document.getElementById('est-tax');
    const totalEl = document.getElementById('est-total');
    const depositEl = document.getElementById('est-deposit');

    if (sub) sub.textContent = money(subtotal);
    if (taxEl) taxEl.textContent = money(tax);
    if (totalEl) totalEl.textContent = money(total);
    if (depositEl) depositEl.textContent = money(deposit);
  };

  serviceSelect.addEventListener('change', update);
  sizeSelect.addEventListener('change', update);
  lateCheckbox.addEventListener('change', update);
  update();
}

function renderGallery() {
  const galleryRoot = document.querySelector('[data-gallery]');
  if (!galleryRoot || !CONFIG.PHOTOS.gallery.length) return;

  const note = document.getElementById('owner-note');
  if (note) note.remove();

  galleryRoot.innerHTML = CONFIG.PHOTOS.gallery.map(item => `
    <figure class="reveal">
      <img src="${item.src}" alt="${item.alt}" style="aspect-ratio: 4 / 3; object-fit: cover; border-radius: 16px; width: 100%;">
      <figcaption>${item.caption}</figcaption>
    </figure>
  `).join('');
}

const API_BASE = '/api';

async function fetchStripePublishableKey() {
  const res = await fetch(`${API_BASE}/stripe-config`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not load Stripe publishable key');
  return data.publishableKey;
}

function depositCentsFor(serviceId, size) {
  const service = CONFIG.SERVICES.find((s) => s.id === serviceId);
  if (!service) return 0;
  const base = service.prices[size];
  const withTax = base * (1 + CONFIG.TAX_RATE);
  return Math.round(withTax * CONFIG.DEPOSIT_PERCENT * 100);
}

async function initDepositCheckout() {
  const form = document.getElementById('deposit-form');
  if (!form || typeof Stripe === 'undefined') return;

  const serviceSelect = document.getElementById('dep-service');
  const sizeSelect = document.getElementById('dep-size');
  const amountLabel = document.getElementById('deposit-amount-label');
  const statusEl = document.getElementById('deposit-status');
  const cardErrors = document.getElementById('card-errors');
  const payBtn = document.getElementById('deposit-pay');

  serviceSelect.innerHTML = CONFIG.SERVICES.map(
    (s) => `<option value="${s.id}">${s.name}</option>`
  ).join('');
  sizeSelect.innerHTML = Object.entries(SIZE_TITLES)
    .map(([key, label]) => `<option value="${key}">${label}</option>`)
    .join('');

  const updateAmount = () => {
    const cents = depositCentsFor(serviceSelect.value, sizeSelect.value);
    amountLabel.textContent = `Deposit due: ${money(cents / 100)} (non-refundable)`;
  };
  serviceSelect.addEventListener('change', updateAmount);
  sizeSelect.addEventListener('change', updateAmount);
  updateAmount();

  let stripe;
  let elements;
  let card;

  try {
    const publishableKey = await fetchStripePublishableKey();
    stripe = Stripe(publishableKey);
    elements = stripe.elements();
    card = elements.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#111111',
          '::placeholder': { color: '#5e554f' },
        },
      },
    });
    card.mount('#card-element');
    card.on('change', (event) => {
      cardErrors.textContent = event.error ? event.error.message : '';
    });
  } catch (err) {
    statusEl.textContent =
      err.message ||
      'Stripe is not configured yet. Add STRIPE_PUBLISHABLE_KEY and STRIPE_SECRET_KEY in Netlify.';
    payBtn.disabled = true;
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    cardErrors.textContent = '';
    statusEl.textContent = '';

    if (!form.reportValidity()) return;

    const service = CONFIG.SERVICES.find((s) => s.id === serviceSelect.value);
    const amountCents = depositCentsFor(serviceSelect.value, sizeSelect.value);
    if (amountCents < 50) {
      statusEl.textContent = 'Deposit amount is too small to charge.';
      return;
    }

    payBtn.disabled = true;
    statusEl.textContent = 'Creating secure payment…';

    try {
      const intentRes = await fetch(`${API_BASE}/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountCents,
          currency: 'usd',
          serviceId: service.id,
          serviceName: service.name,
          vehicleSize: sizeSelect.value,
          customerName: document.getElementById('dep-name').value.trim(),
          customerEmail: document.getElementById('dep-email').value.trim(),
        }),
      });
      const intentData = await intentRes.json().catch(() => ({}));
      if (!intentRes.ok) throw new Error(intentData.error || 'Could not create payment');

      statusEl.textContent = 'Confirming card payment…';
      const result = await stripe.confirmCardPayment(intentData.clientSecret, {
        payment_method: {
          card,
          billing_details: {
            name: document.getElementById('dep-name').value.trim(),
            email: document.getElementById('dep-email').value.trim(),
            phone: document.getElementById('dep-phone').value.trim() || undefined,
          },
        },
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        statusEl.textContent =
          'Deposit paid — thank you! We will confirm your appointment by phone or email shortly.';
        form.querySelectorAll('input, select, button').forEach((el) => {
          if (el.id !== 'deposit-status') el.disabled = true;
        });
        card.update({ disabled: true });
      } else {
        statusEl.textContent = `Payment status: ${result.paymentIntent?.status || 'unknown'}.`;
        payBtn.disabled = false;
      }
    } catch (err) {
      statusEl.textContent = err.message || 'Payment failed. Please try again.';
      payBtn.disabled = false;
    }
  });
}

function initBookingEmbed() {
  const root = document.getElementById('booking-embed');
  if (!root) return;

  const termsForm = document.getElementById('booking-terms-form');
  const termsCheckbox = document.getElementById('booking-terms');
  const termsStatus = document.getElementById('booking-terms-status');

  if (!termsForm || !termsCheckbox) {
    root.hidden = false;
    root.classList.remove('is-locked');
    initDepositCheckout();
    return;
  }

  let checkoutReady = false;

  const unlockBooking = () => {
    root.hidden = false;
    root.classList.remove('is-locked');
    root.setAttribute('aria-hidden', 'false');
    termsForm.classList.add('is-accepted');
    if (termsStatus) {
      termsStatus.textContent = 'Thanks — deposit checkout is unlocked.';
    }
    if (!checkoutReady) {
      checkoutReady = true;
      initDepositCheckout();
    }
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const blockIfUnchecked = (event) => {
    if (termsCheckbox.checked) return false;
    event.preventDefault();
    event.stopPropagation();
    if (termsStatus) {
      termsStatus.textContent =
        'Please check the box to accept the Terms and Conditions before booking or checkout.';
    }
    termsCheckbox.focus();
    return true;
  };

  termsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!termsCheckbox.checkValidity() || !termsCheckbox.checked) {
      if (termsStatus) {
        termsStatus.textContent =
          'Please check the box to accept the Terms and Conditions before booking or checkout.';
      }
      termsCheckbox.reportValidity();
      termsCheckbox.focus();
      return;
    }
    unlockBooking();
  });

  document.querySelectorAll('[data-link="book"], [data-link="book-newtab"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (termsCheckbox.checked && !root.classList.contains('is-locked')) return;
      if (blockIfUnchecked(event)) return;
      event.preventDefault();
      unlockBooking();
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    const required = [...form.querySelectorAll('[required]')];
    const ok = required.every(input => input.value.trim());
    const status = document.getElementById('form-status');

    if (!ok) {
      event.preventDefault();
      status.textContent = 'Please fill in the required fields before sending.';
      return;
    }

    status.textContent = 'Sending...';
  });
}

function initNav() {
  const button = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (!button || !nav) return;

  button.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  });

  const list = nav.querySelector(':scope > ul');
  if (!list || nav.querySelector('.nav-scroll-wrap')) return;

  const wrap = document.createElement('div');
  wrap.className = 'nav-scroll-wrap';

  const scroll = document.createElement('div');
  scroll.className = 'nav-scroll';
  scroll.setAttribute('tabindex', '0');
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', 'Navigation tabs');

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'nav-arrow nav-arrow--prev';
  prev.setAttribute('aria-label', 'Scroll tabs left');
  prev.innerHTML = '<span aria-hidden="true">‹</span>';

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'nav-arrow nav-arrow--next';
  next.setAttribute('aria-label', 'Scroll tabs right');
  next.innerHTML = '<span aria-hidden="true">›</span>';

  nav.insertBefore(wrap, list);
  wrap.appendChild(prev);
  wrap.appendChild(scroll);
  wrap.appendChild(next);
  scroll.appendChild(list);

  const updateArrows = () => {
    const maxScroll = Math.max(0, scroll.scrollWidth - scroll.clientWidth);
    const atStart = scroll.scrollLeft <= 2;
    const atEnd = scroll.scrollLeft >= maxScroll - 2;
    const canScroll = maxScroll > 2;
    wrap.classList.toggle('is-scrollable', canScroll);
    prev.hidden = !canScroll || atStart;
    next.hidden = !canScroll || atEnd;
    prev.disabled = !canScroll || atStart;
    next.disabled = !canScroll || atEnd;
  };

  const scrollByPage = (direction) => {
    const amount = Math.max(160, Math.floor(scroll.clientWidth * 0.7));
    scroll.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  prev.addEventListener('click', () => scrollByPage(-1));
  next.addEventListener('click', () => scrollByPage(1));
  scroll.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(updateArrows).observe(scroll);
    new ResizeObserver(updateArrows).observe(list);
  }

  // Ensure overflow is measurable after layout / fonts
  requestAnimationFrame(updateArrows);
  window.setTimeout(updateArrows, 150);
}

document.addEventListener('DOMContentLoaded', () => {
  applyConfig();
  renderFeaturedServices();
  renderPriceTable();
  populateEstimator();
  renderGallery();
  initBookingEmbed();
  initContactForm();
  initNav();
});
