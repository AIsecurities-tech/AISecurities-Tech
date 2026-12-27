/* Public website behaviour: theme, navigation, reveal on scroll, counters, tilt, tabs, pricing,
   forms. Plain JavaScript, no dependencies. Every page works without it; this only enhances. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } },
  };

  /* Theme: light by default, saved choice wins. */
  function applyThemeLabel() {
    var dark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (!t) return;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!reduced) { root.classList.add('theme-anim'); setTimeout(function () { root.classList.remove('theme-anim'); }, 450); }
    root.setAttribute('data-theme', next);
    store.set('theme', next);
    applyThemeLabel();
  });
  applyThemeLabel();

  /* Header: shadow on scroll. */
  var header = document.querySelector('[data-header]');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Dropdowns: hover and focus via CSS; click, Escape and aria-expanded here. */
  var dds = Array.prototype.slice.call(document.querySelectorAll('.has-dd'));
  function closeAll(except) { dds.forEach(function (li) { if (li !== except) { li.classList.remove('open'); li.querySelector('.dd-toggle').setAttribute('aria-expanded', 'false'); } }); }
  dds.forEach(function (li) {
    var btn = li.querySelector('.dd-toggle');
    btn.addEventListener('click', function () {
      var open = !li.classList.contains('open');
      closeAll(li); li.classList.remove('closed');
      li.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
    });
    li.addEventListener('mouseenter', function () { li.classList.remove('closed'); btn.setAttribute('aria-expanded', 'true'); });
    li.addEventListener('mouseleave', function () { li.classList.remove('closed'); if (!li.classList.contains('open')) btn.setAttribute('aria-expanded', 'false'); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) { li.classList.remove('open', 'closed'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.has-dd')) closeAll(); });

  /* Mobile drawer. */
  var menuBtn = document.querySelector('[data-menu-toggle]');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1500) setMenu(false); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openDd = dds.filter(function (li) { return li.classList.contains('open') || li.matches(':hover') || li.contains(document.activeElement); })[0];
    if (openDd) { openDd.classList.remove('open'); openDd.classList.add('closed'); var b = openDd.querySelector('.dd-toggle'); b.setAttribute('aria-expanded', 'false'); b.focus(); return; }
    if (root.classList.contains('menu-open')) { setMenu(false); if (menuBtn) menuBtn.focus(); }
  });

  /* From here the page is "ready": reveal and hidden tab panels apply. */
  root.classList.add('ready');

  /* Reveal on scroll. */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Counters: only on facts rendered in the page; screen readers already have the final value. */
  var counters = document.querySelectorAll('[data-count]');
  if (!reduced && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, to = parseInt(el.getAttribute('data-count'), 10), t0 = performance.now(), dur = 1200;
        el.setAttribute('aria-label', String(to));
        (function step(t) { var k = Math.min(1, (t - t0) / dur); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* Tilt product mockups toward the pointer. */
  if (finePointer && !reduced) {
    document.querySelectorAll('[data-tilt]').forEach(function (wrap) {
      var frame = wrap.querySelector('.frame');
      if (!frame) return;
      wrap.addEventListener('pointermove', function (e) {
        var r = wrap.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        frame.style.transform = 'rotateY(' + (dx * 7).toFixed(2) + 'deg) rotateX(' + (-dy * 5).toFixed(2) + 'deg)';
      });
      wrap.addEventListener('pointerleave', function () { frame.style.transform = ''; });
    });
  }

  /* Tabs (what we protect, assistant questions): roving focus with arrow keys. */
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j, panel = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        if (panel) { if (on) panel.removeAttribute('data-hidden'); else panel.setAttribute('data-hidden', ''); }
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); select((n + tabs.length) % tabs.length, true);
      });
    });
    var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    select(start < 0 ? 0 : start);
  });

  /* Hero rotator: random order (every item once before any repeats), every 3–4 seconds.
     Pauses on hover, keyboard focus, the pause button and hidden tabs; off under reduced motion. */
  var rot = document.querySelector('[data-rotator]');
  if (rot) (function () {
    var items = JSON.parse(rot.getAttribute('data-rotator'));
    var word = document.querySelector('[data-rot-word]'), text = rot.querySelector('[data-rot-text]');
    var bar = rot.querySelector('[data-rot-bar]'), pauseBtn = rot.querySelector('[data-rot-pause]');
    var line = word.parentNode;
    // Keep the phrase on one line: shrink it only when it is wider than the headline.
    function fit() { word.style.fontSize = ''; var w = line.clientWidth, n = word.scrollWidth; if (n > w) word.style.fontSize = (w / n * 0.98).toFixed(3) + 'em'; }
    fit(); window.addEventListener('resize', fit);
    var hero = rot.closest('.hero-copy') || rot;
    if (reduced || items.length < 2) { pauseBtn.hidden = true; return; }
    var bag = [], current = 0, timer = 0, userPaused = false, hover = false, started = 0, remaining = 0;
    function draw() {
      for (var i = items.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = items[i]; items[i] = items[j]; items[j] = t; }
      return items.map(function (_, i) { return i; }).filter(function (i) { return items[i][0] !== word.textContent; });
    }
    function show(i) {
      current = i;
      [word, text].forEach(function (el) { el.classList.add('out'); });
      setTimeout(function () {
        word.textContent = items[i][0]; text.textContent = items[i][1];
        fit();
        [word, text].forEach(function (el) { el.classList.remove('out'); el.classList.add('pre'); void el.offsetWidth; el.classList.remove('pre'); });
      }, 380);
    }
    function schedule(ms) {
      clearTimeout(timer);
      remaining = ms; started = Date.now();
      bar.style.setProperty('--dur', ms + 'ms'); bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run');
      timer = setTimeout(function () { if (!bag.length) bag = draw(); show(bag.shift()); schedule(3000 + Math.round(Math.random() * 1000)); }, ms);
    }
    function paused() { return userPaused || hover || document.hidden; }
    function sync() {
      if (paused()) { if (timer) { clearTimeout(timer); timer = 0; remaining = Math.max(400, remaining - (Date.now() - started)); } rot.classList.add('paused'); }
      else if (!timer) { rot.classList.remove('paused'); schedule(remaining || 3500); }
    }
    hero.addEventListener('mouseenter', function () { hover = true; sync(); });
    hero.addEventListener('mouseleave', function () { hover = false; sync(); });
    hero.addEventListener('focusin', function (e) { if (e.target !== pauseBtn) { hover = true; sync(); } });
    hero.addEventListener('focusout', function () { hover = false; sync(); });
    document.addEventListener('visibilitychange', sync);
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play the rotating highlights' : 'Pause the rotating highlights');
      sync();
    });
    bag = draw();
    schedule(3000 + Math.round(Math.random() * 1000));
  })();

  /* Pricing: currency and billing switches. */
  var pricing = document.querySelector('[data-pricing]');
  if (pricing) {
    var state = { currency: store.get('currency') === 'USD' ? 'USD' : 'INR', billing: 'm' };
    function renderPrices() {
      pricing.querySelectorAll('[data-currency]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-currency') === state.currency)); });
      pricing.querySelectorAll('[data-billing]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-billing') === state.billing)); });
      var key = 'data-' + state.currency.toLowerCase() + '-' + state.billing;
      document.querySelectorAll('[data-price]').forEach(function (el) { el.textContent = el.getAttribute(key); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });
      document.querySelectorAll('[data-price-note]').forEach(function (el) { el.textContent = state.billing === 'm' ? 'per month' : 'per month, billed annually'; });
      var tax = document.querySelector('[data-tax-note]');
      if (tax) tax.textContent = state.currency === 'INR' ? 'Prices in Indian rupees, excluding GST.' : 'Prices in US dollars, excluding local taxes.';
      var st = document.querySelector('[data-price-status]');
      if (st) st.textContent = 'Showing ' + (state.currency === 'INR' ? 'rupee' : 'dollar') + ' prices, ' + (state.billing === 'm' ? 'monthly' : 'annual') + ' billing';
    }
    pricing.addEventListener('click', function (e) {
      var c = e.target.closest('[data-currency]'), b = e.target.closest('[data-billing]');
      if (c) { state.currency = c.getAttribute('data-currency'); store.set('currency', state.currency); }
      if (b) state.billing = b.getAttribute('data-billing');
      if (c || b) renderPrices();
    });
    renderPrices();
  }

  /* Login: hands off to the customer portal. The website never receives a password. */
  var loginStatus = document.querySelector('[data-login-status]');
  if (loginStatus) (function () {
    var portal = (window.SITE_CONFIG || {}).portalUrl || '', mail = (window.SITE_CONFIG || {}).email || '';
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, DOMAIN_RE = /^([a-z0-9-]+\.)+[a-z]{2,}$/i;
    function go(path, params) {
      if (!portal) {
        loginStatus.className = 'form-status info';
        loginStatus.innerHTML = 'The customer portal is not connected to this website yet. Existing customers can use the portal link from their onboarding email, or write to <a href="mailto:' + mail + '">' + mail + '</a>.';
        return;
      }
      var q = new URLSearchParams(params || {}).toString();
      loginStatus.className = 'form-status'; loginStatus.textContent = 'Opening secure sign-in…';
      window.location.assign(portal + path + (q ? '?' + q : ''));
    }
    function fieldError(input, msg) {
      var err = document.getElementById(input.id + '-err');
      input.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (err) err.textContent = msg || '';
      if (msg) input.focus();
      return !msg;
    }
    document.querySelectorAll('[data-sso]').forEach(function (b) {
      b.addEventListener('click', function () { go('/auth/sso/' + b.getAttribute('data-sso')); });
    });
    var toggle = document.querySelector('[data-sso-toggle]'), orgForm = document.querySelector('[data-sso-form]');
    toggle.addEventListener('click', function () {
      var open = orgForm.hidden; orgForm.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
      if (open) orgForm.querySelector('input').focus();
    });
    orgForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = orgForm.querySelector('input'), v = input.value.trim().toLowerCase(), domain = v.indexOf('@') > -1 ? v.split('@').pop() : v;
      if (!fieldError(input, DOMAIN_RE.test(domain) ? '' : 'Enter your work email or your company domain, like company.com.')) return;
      go('/auth/sso', { domain: domain });
    });
    var emailForm = document.querySelector('[data-login-form]');
    emailForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = emailForm.querySelector('input'), v = input.value.trim();
      if (!fieldError(input, !v ? 'Enter your work email.' : EMAIL_RE.test(v) ? '' : 'Enter an email like you@company.com.')) return;
      go('/', { email: v });
    });
    document.querySelector('[data-forgot]').addEventListener('click', function () {
      var v = emailForm.querySelector('input').value.trim();
      go('/auth/password/forgot', EMAIL_RE.test(v) ? { email: v } : {});
    });
  })();

  /* Cookie page: clear saved preferences. */
  var clear = document.querySelector('[data-clear-prefs]');
  if (clear) clear.addEventListener('click', function () {
    store.del('theme'); store.del('currency'); root.setAttribute('data-theme', 'light'); applyThemeLabel();
    var s = document.querySelector('[data-clear-status]'); if (s) s.textContent = 'Saved preferences cleared. The site is back to the light theme.';
  });

  /* Forms: client-side validation, honeypot and minimum time; sent only if an endpoint is configured. */
  var cfg = window.SITE_CONFIG || {};
  var params = new URLSearchParams(window.location.search);
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var started = Date.now();
    var sel = form.querySelector('[data-service-select]');
    var wanted = params.get('service');
    var has = function (val) { return sel && Array.prototype.some.call(sel.options, function (o) { return o.value === val; }); };
    if (wanted && has(wanted)) sel.value = wanted;
    else if (params.get('plan') && has('platform')) sel.value = 'platform';
    function setErr(name, msg) {
      var input = form.elements[name], field = input && input.closest('.field'), err = field && field.querySelector('.field-err');
      if (!field) return;
      field.classList.toggle('invalid', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var v = function (n) { return (form.elements[n] && form.elements[n].value || '').trim(); };
      var errors = {
        name: v('name') ? '' : 'Enter your name.',
        email: !v('email') ? 'Enter your business email.' : EMAIL.test(v('email')) ? '' : 'Enter an email like name@company.com.',
        company: v('company') ? '' : 'Enter your company name.',
        phone: !v('phone') || /^[+()\d\s-]{6,30}$/.test(v('phone')) ? '' : 'Enter a valid phone number, or leave it empty.',
        consent: form.elements.consent.checked ? '' : 'Please agree so we can contact you.',
      };
      var first = null;
      Object.keys(errors).forEach(function (k) { setErr(k, errors[k]); if (errors[k] && !first) first = k; });
      status.className = 'form-status'; status.textContent = '';
      if (first) { form.elements[first].focus(); return; }
      // Spam: the hidden field must be empty, and people take more than 3 seconds to fill a form.
      if (v('website') || Date.now() - started < 3000) { status.className = 'form-status ok'; status.textContent = 'Thank you. We will be in touch.'; form.reset(); return; }
      var data = {};
      ['type', 'name', 'email', 'company', 'phone', 'industry', 'service', 'message'].forEach(function (k) { data[k] = v(k); });
      if (!cfg.formEndpoint) {
        status.className = 'form-status info';
        status.innerHTML = 'Thank you. Online requests are not connected yet. Please email <a href="mailto:' + cfg.email + '">' + cfg.email + '</a> and we will reply within one business day.';
        return;
      }
      var submit = form.querySelector('[type="submit"]'); submit.disabled = true;
      status.textContent = 'Sending…';
      fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); status.className = 'form-status ok'; status.textContent = 'Thank you, ' + data.name.split(' ')[0] + '. A security expert will reply within one business day.'; form.reset(); })
        .catch(function () { status.className = 'form-status err'; status.innerHTML = 'Sorry, your request could not be sent. Please try again or email <a href="mailto:' + cfg.email + '">' + cfg.email + '</a>.'; })
        .then(function () { submit.disabled = false; });
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
