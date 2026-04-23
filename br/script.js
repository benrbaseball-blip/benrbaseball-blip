// ─── Scroll hint ──────────────────────────────────────────────────────────────
const scrollHint = document.getElementById('scroll-hint');

function updateScrollHint() {
  if (!scrollHint) return;
  const onExperience = document.getElementById('tab-experience').classList.contains('active');
  if (!onExperience || window.scrollY > 100) {
    scrollHint.classList.add('hidden');
  } else {
    scrollHint.classList.remove('hidden');
  }
}

window.addEventListener('scroll', updateScrollHint);

// ─── Staggered reveal ─────────────────────────────────────────────────────────
function revealSection(section) {
  const items = section.querySelectorAll('.reveal');
  // Remove all visible classes first
  items.forEach(el => el.classList.remove('visible'));
  // Force reflow so browser registers the removal before re-adding
  void section.offsetHeight;
  // Stagger them back in
  items.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), i * 80);
  });
}

// ─── Tab switching ────────────────────────────────────────────────────────────
const navLinks = document.querySelectorAll('.nav-link, .header-name');
let isTransitioning = false;

function switchTab(target) {
  if (isTransitioning) return;

  // Always hide scroll hint immediately on any tab switch
  if (scrollHint) scrollHint.classList.add('hidden');

  const current = document.querySelector('.tab-section.active');
  const next = document.getElementById('tab-' + target);

  if (!next) return;

  // If clicking home and already on home, re-run the reveal animation
  if (current === next && target === 'home') {
    revealSection(next);
    return;
  }

  if (current === next) return;

  isTransitioning = true;

  // Update nav active state
  navLinks.forEach(l => l.classList.remove('active'));
  document.querySelectorAll(`[data-tab="${target}"]`).forEach(l => l.classList.add('active'));

  // Fade out current
  current.classList.remove('active');
  current.classList.add('fade-out');

  setTimeout(() => {
    current.classList.remove('fade-out');
    current.style.display = 'none';

    window.scrollTo({ top: 0 });

    // Clear any inline display style so CSS can take over, then show
    next.style.display = '';
    next.classList.add('active');
    revealSection(next);
    updateScrollHint();


    // Contact page: fade out the tagline after 4s, then fade in resume link
    if (target === 'contact') {
      const contactSub = next.querySelector('.contact-sub');
      const contactResume = next.querySelector('.contact-resume');
      if (contactSub) {
        contactSub.classList.remove('fade-away');
        setTimeout(() => contactSub.classList.add('fade-away'), 5600);
      }
      if (contactResume) {
        contactResume.classList.remove('visible');
        // fade-away starts at 5600ms, transition is 1.2s — show resume after it's gone
        setTimeout(() => contactResume.classList.add('visible'), 7000);
      }
    }

    setTimeout(() => {
      isTransitioning = false;
    }, 550);
  }, 260);
}

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    const target = link.dataset.tab;
    if (target) switchTab(target);
  });
});

// ─── Cursor glow ──────────────────────────────────────────────────────────────
const glow = document.createElement('div');
glow.classList.add('cursor-glow');
document.body.appendChild(glow);

document.addEventListener('mousemove', (e) => {
  glow.style.left = e.clientX + 'px';
  glow.style.top  = e.clientY + 'px';
});

// ─── Initial reveal on page load ──────────────────────────────────────────────
const initial = document.querySelector('.tab-section.active');
if (initial) {
  revealSection(initial);
  const initTarget = initial.id.replace('tab-', '');
  document.querySelectorAll(`[data-tab="${initTarget}"]`).forEach(l => l.classList.add('active'));
}
