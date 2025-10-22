// Loader, scroll animations and contact form validation

  (function () {
    // Loader: keep visible for a short minimum duration, then hide when page fully loads
    const loader = document.getElementById('site-loader');
    const MIN_LOADER_MS = 450;
    const start = Date.now();

    function hideLoader() {
      if (!loader) return;
      const elapsed = Date.now() - start;
      const wait = Math.max(0, MIN_LOADER_MS - elapsed);
      setTimeout(() => {
        loader.classList.add('hidden');
        // remove from DOM after transition to keep DOM clean
        setTimeout(() => {
          if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
        }, 400);
      }, wait);
    }

    if (document.readyState === 'complete') {
      hideLoader();
    } else {
      window.addEventListener('load', hideLoader, { once: true });
    }

    // IntersectionObserver for scroll animations
    const animated = document.querySelectorAll('[data-animate]');
    if ('IntersectionObserver' in window && animated.length) {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      animated.forEach(el => io.observe(el));
    } else {
      // fallback: reveal immediately
      animated.forEach(el => el.classList.add('in-view'));
    }

    // Contact form validation (if present)
    const form = document.getElementById('contact-form');
    if (!form) return;

    const fields = {
      name: { el: document.getElementById('name'), validator: v => v.trim().length > 0, msg: 'Full name is required.' },
      email: { el: document.getElementById('email'), validator: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Please enter a valid email.' },
      subject: { el: document.getElementById('subject'), validator: v => v.trim().length > 0, msg: 'Subject is required.' },
      message: { el: document.getElementById('message'), validator: v => v.trim().length >= 10, msg: 'Message must be at least 10 characters.' }
    };

    function setError(key, message) {
      const err = document.getElementById('error-' + key);
      const el = fields[key].el;
      if (err) err.textContent = message;
      if (el) el.setAttribute('aria-invalid', 'true');
    }

    function clearError(key) {
      const err = document.getElementById('error-' + key);
      const el = fields[key].el;
      if (err) err.textContent = '';
      if (el) el.removeAttribute('aria-invalid');
    }

    function clearAllErrors() {
      Object.keys(fields).forEach(clearError);
      const success = document.getElementById('contact-success');
      if (success) success.hidden = true;
    }

    // Live clearing of errors while typing
    Object.keys(fields).forEach(key => {
      const el = fields[key].el;
      if (el) el.addEventListener('input', () => clearError(key));
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      clearAllErrors();

      let valid = true;
      Object.keys(fields).forEach(key => {
        const { el, validator, msg } = fields[key];
        const val = el ? el.value || '' : '';
        if (!validator(val)) {
          valid = false;
          setError(key, msg);
        }
      });

      if (!valid) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Microinteraction: animate send button
      const submitBtn = form.querySelector('[data-testid="test-contact-submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.classList.add('sending');
      }

      // simulate send delay, then show "sent" state + success message
      setTimeout(() => {
        if (submitBtn) {
          submitBtn.classList.remove('sending');
          submitBtn.classList.add('sent');
        }

        const success = document.getElementById('contact-success');
        if (success) {
          success.hidden = false;
          success.textContent = 'Thank you — your message has been sent.';
          success.setAttribute('role', 'status');
          success.focus?.();
        }

        // keep sent state briefly, then reset button so user can send again
        setTimeout(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute('aria-busy');
            submitBtn.classList.remove('sent');
          }
          form.reset();
        }, 1400);
      }, 700);
    });
  })();
