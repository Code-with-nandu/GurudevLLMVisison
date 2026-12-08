(() => {
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const backToTop = document.querySelector('.back-to-top');
  const year = document.querySelector('#current-year');

  if (year) year.textContent = String(new Date().getFullYear());

  const closeMenu = () => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMenu();
      }
    });
  }

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.id;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${activeId}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
    sections.forEach((section) => sectionObserver.observe(section));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  }

  const updateBackToTop = () => {
    if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 420);
  };
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();
  if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  document.querySelectorAll('.phase-button').forEach((button) => {
    button.addEventListener('click', () => {
      const wasOpen = button.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.phase-button').forEach((item) => {
        item.setAttribute('aria-expanded', 'false');
        item.closest('.phase').classList.remove('is-open');
      });
      button.setAttribute('aria-expanded', String(!wasOpen));
      button.closest('.phase').classList.toggle('is-open', !wasOpen);
    });
  });

  const form = document.querySelector('#contact-form');
  if (form) {
    const fields = [
      { input: form.elements.name, error: document.querySelector('#name-error'), message: 'Please enter at least 2 characters.' },
      { input: form.elements.email, error: document.querySelector('#email-error'), message: 'Please enter a valid email address.' },
      { input: form.elements.interest, error: document.querySelector('#interest-error'), message: 'Please choose an area of interest.' },
      { input: form.elements.message, error: document.querySelector('#message-error'), message: 'Please enter at least 10 characters.' }
    ];
    const isValid = ({ input }) => {
      if (input.name === 'name') return input.value.trim().length >= 2;
      if (input.name === 'message') return input.value.trim().length >= 10;
      return input.checkValidity();
    };

    fields.forEach(({ input, error, message }) => {
      input.addEventListener('input', () => {
        if (isValid({ input })) {
          input.removeAttribute('aria-invalid');
          error.textContent = '';
        } else if (input.dataset.touched === 'true') {
          input.setAttribute('aria-invalid', 'true');
          error.textContent = message;
        }
      });
      input.addEventListener('blur', () => {
        input.dataset.touched = 'true';
        if (!isValid({ input })) {
          input.setAttribute('aria-invalid', 'true');
          error.textContent = message;
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalid = null;
      fields.forEach(({ input, error, message }) => {
        input.dataset.touched = 'true';
        if (!isValid({ input })) {
          input.setAttribute('aria-invalid', 'true');
          error.textContent = message;
          if (!firstInvalid) firstInvalid = input;
        } else {
          input.removeAttribute('aria-invalid');
          error.textContent = '';
        }
      });
      const status = document.querySelector('#form-status');
      if (firstInvalid) {
        status.textContent = 'Please review the highlighted fields.';
        firstInvalid.focus();
        return;
      }
      status.textContent = 'Your message is ready, but a secure contact service has not been connected. Nothing was sent or saved.';
    });
  }
})();
