/* =========================================================
   JaMandi Coffee Café — script.js
   ========================================================= */

(() => {
  'use strict';

  // -------- Nav: scroll state --------
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // -------- Nav: mobile menu --------
  const burger = document.getElementById('burger');
  const links = document.querySelector('.nav__links');
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  // close on link click (mobile)
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  // -------- Menu: tabs --------
  const tabs = document.querySelectorAll('.menu__tab');
  const panels = document.querySelectorAll('.menu__panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active);
      });
      panels.forEach(p => {
        p.classList.toggle('is-active', p.dataset.panel === target);
      });
    });
  });

  // -------- Scroll reveal (sections that enter viewport) --------
  const revealEls = document.querySelectorAll(
    '.story__copy, .story__art, .section-head, .menu__tabs, .menu__panels, ' +
    '.bakery__intro, .tile, .quote blockquote, .visit__copy, .visit__map, .news__inner'
  );

  // initialize hidden state
  revealEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = `opacity .9s cubic-bezier(.2,.8,.2,1) ${i % 4 * .08}s, transform .9s cubic-bezier(.2,.8,.2,1) ${i % 4 * .08}s`;
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => io.observe(el));
  } else {
    // fallback
    revealEls.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
  }

  // -------- Subtle parallax on hero beans --------
  const beans = document.querySelectorAll('.hero__bean');
  if (beans.length && window.matchMedia('(min-width: 768px)').matches) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5);
      const y = (e.clientY / window.innerHeight - 0.5);
      beans.forEach((b, i) => {
        const depth = (i + 1) * 12;
        b.style.translate = `${x * depth}px ${y * depth}px`;
      });
    });
  }

  // -------- Newsletter --------
  const form = document.getElementById('newsForm');
  const msg = document.getElementById('newsMsg');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]').value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        msg.textContent = 'Hmm — that email looks shy. Try again?';
        msg.style.color = '#e8a07a';
        return;
      }
      msg.textContent = 'Welcome — first letter brewing now ☕';
      msg.style.color = '';
      form.reset();
    });
  }

  // -------- Leaflet Map (Visit section) --------
  // Both leaflet.js and this script use `defer`, so Leaflet's `L` global is
  // guaranteed to be available by the time this runs.
  function initMap() {
    if (typeof L === 'undefined') return;
    const el = document.getElementById('map');
    if (!el || el.dataset.ready === '1') return;

    // 39 Murray Street, Mbombela
    const cafeCoords = [-25.4751, 30.9742];

    const map = L.map(el, {
      center: cafeCoords,
      zoom: 16,
      scrollWheelZoom: false,                       // avoid hijacking page scroll
      zoomControl: true,
      attributionControl: true
    });

    // CartoDB Voyager — clean, light, warm-friendly tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    // Custom marker — matches the warm coffee palette
    const markerSvg = `
      <div class="map__marker">
        <svg viewBox="0 0 44 56" xmlns="http://www.w3.org/2000/svg">
          <path d="M22 2C11 2 2 10.5 2 22c0 14 20 32 20 32s20-18 20-32C42 10.5 33 2 22 2z" fill="currentColor"/>
          <circle cx="22" cy="22" r="8" fill="#fff8ee"/>
        </svg>
      </div>`;

    const cafeIcon = L.divIcon({
      html: markerSvg,
      className: 'map__marker-wrap',
      iconSize: [44, 56],
      iconAnchor: [22, 54],
      popupAnchor: [0, -50]
    });

    const marker = L.marker(cafeCoords, { icon: cafeIcon, title: 'JaMandi Coffee Café' }).addTo(map);

    marker.bindPopup(
      '<strong>JaMandi Coffee Café</strong>' +
      '<span>39 Murray Street<br>Mbombela, 1201</span><br>' +
      '<small>Open today · 07:00 — 17:00</small>'
    );

    // Open the popup once after the drop animation settles
    setTimeout(() => marker.openPopup(), 900);

    // Re-enable scroll-wheel zoom on click; release on mouse leave
    map.on('click', () => map.scrollWheelZoom.enable());
    el.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

    el.dataset.ready = '1';
  }

  initMap();

  // -------- Year in footer --------
  const yEl = document.getElementById('year');
  if (yEl) yEl.textContent = new Date().getFullYear();

  // -------- Smooth focus for skip-to-section --------
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

})();