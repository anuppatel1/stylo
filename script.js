/* =====================================================================
   STYLO BEAUTY CARE — Business Config & Gentle Interactions
   Edit any contact link in BUSINESS_CONFIG below if details ever change.
===================================================================== */

const BUSINESS_CONFIG = {
  name: 'Stylo Beauty Care',
  phoneDisplay: '+91 63546 48884',
  phoneTel: 'tel:+916354648884',
  whatsappNumber: '916354648884',
  locationUrl:
    'https://www.google.com/maps/place/Stylo+beauty+care/@24.1725853,72.4206308,17z/data=!4m7!3m6!1s0x395ce945786bce55:0xc37d3abc91eac8ae!8m2!3d24.1725853!4d72.4206308!10e1!16s%2Fg%2F11yj_ppqnz',
  reviewUrl:
    'https://www.google.com/maps/place/Stylo+beauty+care/@24.1725853,72.4206308,17z/data=!4m17!1m8!3m7!1s0x395ce945786bce55:0xc37d3abc91eac8ae!2sStylo+beauty+care!8m2!3d24.1725853!4d72.4206308!10e1!16s%2Fg%2F11yj_ppqnz!3m7!1s0x395ce945786bce55:0xc37d3abc91eac8ae!8m2!3d24.1725853!4d72.4206308!9m1!1b1!16s%2Fg%2F11yj_ppqnz',
  instagramUrl: 'https://www.instagram.com/koshu_makeup_artist_palanpur',
  openHourIST: 11, // 11:00 AM
  closeHourIST: 19, // 7:00 PM
};

/**
 * Sync the 5 quick links across header, dock, cards & footer from one config.
 */
function applyBusinessLinks() {
  const defaultWaText =
    'Hello Stylo Beauty Care! I would like to book an appointment or enquire about your services.';
  const linkMap = {
    call: BUSINESS_CONFIG.phoneTel,
    whatsapp: `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(defaultWaText)}`,
    location: BUSINESS_CONFIG.locationUrl,
    review: BUSINESS_CONFIG.reviewUrl,
    instagram: BUSINESS_CONFIG.instagramUrl,
  };

  Object.entries(linkMap).forEach(([key, url]) => {
    document.querySelectorAll(`[data-link="${key}"]`).forEach((el) => {
      el.setAttribute('href', url);
    });
  });

  document.querySelectorAll('[data-service]').forEach((card) => {
    const service = card.getAttribute('data-service');
    const msg = `Hello Stylo Beauty Care! I would like to enquire about ${service} services.`;
    card.setAttribute(
      'href',
      `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`
    );
  });
}

/**
 * Compute live Open / Closed status in India Standard Time (Asia/Kolkata)
 * and highlight today's row inside the weekly opening hours card.
 */
function updateOpenStatusAndToday() {
  const now = new Date();
  const istParts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);

  const partMap = {};
  istParts.forEach((p) => {
    partMap[p.type] = p.value;
  });

  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const dayIndex = weekdayMap[partMap.weekday];
  const hour = Number(partMap.hour) % 24;
  const minute = Number(partMap.minute);
  const currentMinutes = hour * 60 + minute;
  const openMinutes = BUSINESS_CONFIG.openHourIST * 60;
  const closeMinutes = BUSINESS_CONFIG.closeHourIST * 60;

  const isOpenDay = dayIndex >= 1 && dayIndex <= 6; // Mon–Sat
  const isOpenNow = isOpenDay && currentMinutes >= openMinutes && currentMinutes < closeMinutes;

  const badge = document.getElementById('liveStatusBadge');
  const label = document.getElementById('liveStatusText');

  if (badge && label) {
    if (isOpenNow) {
      badge.classList.remove('meta-pill--closed');
      label.textContent = 'Open Now · Closes 7 PM';
    } else if (isOpenDay && currentMinutes < openMinutes) {
      badge.classList.add('meta-pill--closed');
      label.textContent = 'Closed · Opens 11 AM';
    } else if (dayIndex === 6 && currentMinutes >= closeMinutes) {
      badge.classList.add('meta-pill--closed');
      label.textContent = 'Closed · Opens Mon 11 AM';
    } else if (dayIndex === 0) {
      badge.classList.add('meta-pill--closed');
      label.textContent = 'Closed Today · Opens Mon 11 AM';
    } else {
      badge.classList.add('meta-pill--closed');
      label.textContent = 'Closed · Opens Tomorrow 11 AM';
    }
  }

  // Highlight today's row
  const todayRow = document.querySelector(`.hours-row[data-day="${dayIndex}"]`);
  if (todayRow) {
    todayRow.classList.add('hours-row--today');
    const dayCell = todayRow.querySelector('.hours-day');
    if (dayCell && !dayCell.querySelector('.today-badge')) {
      const chip = document.createElement('span');
      chip.className = 'today-badge';
      chip.textContent = 'Today';
      dayCell.appendChild(chip);
    }
  }
}

/**
 * Subtle staggered reveal animation as sections enter the viewport.
 */
function setupRevealAnimations() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -20px 0px' }
  );

  els.forEach((el, idx) => {
    // Reveal the top quick-links card immediately
    if (idx === 0) {
      el.classList.add('is-visible');
    } else {
      el.style.transitionDelay = `${Math.min(idx * 60, 180)}ms`;
      observer.observe(el);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyBusinessLinks();
  updateOpenStatusAndToday();
  setupRevealAnimations();
});
