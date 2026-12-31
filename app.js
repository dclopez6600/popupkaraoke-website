// PopUp Karaoke — app.js
// Unified, deferred site script for homepage and all subpages.
(function () {
  'use strict';

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ── COPYRIGHT YEAR ─────────────────────────────────────────────
  var yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // ── NAVIGATION & MOBILE MENU ───────────────────────────────────
  var nav = document.getElementById('nav');
  if (nav) {
    var onScrollNav = function () {
      nav.classList.toggle('scrolled', window.scrollY > 30);
    };
    window.addEventListener('scroll', onScrollNav, { passive: true });
    onScrollNav();
  }

  var navToggle = document.getElementById('navToggle');
  var mobileOverlay = document.getElementById('mobileOverlay');
  var navLinks = document.getElementById('navLinks');

  function closeMobileNav() {
    if (mobileOverlay) {
      mobileOverlay.classList.remove('open');
      mobileOverlay.setAttribute('aria-hidden', 'true');
    } else if (navLinks) {
      navLinks.classList.remove('open');
    }
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  if (navToggle) {
    if (mobileOverlay) {
      navToggle.addEventListener('click', function () {
        var open = mobileOverlay.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('menu-open', open);
        mobileOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
      });
      mobileOverlay.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', closeMobileNav);
      });
      mobileOverlay.addEventListener('click', function (e) {
        if (e.target === mobileOverlay) closeMobileNav();
      });
      var mobileOverlayClose = document.getElementById('mobileOverlayClose');
      if (mobileOverlayClose) mobileOverlayClose.addEventListener('click', closeMobileNav);
    } else if (navLinks) {
      navToggle.addEventListener('click', function () {
        var open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('menu-open', open);
      });
      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', closeMobileNav);
      });
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if ((mobileOverlay && mobileOverlay.classList.contains('open')) ||
          (navLinks && navLinks.classList.contains('open'))) {
        closeMobileNav();
      }
    }
  });

  // ── AREAS DROPDOWN ─────────────────────────────────────────────
  var dd = document.getElementById('navAreasDd');
  var ddToggle = dd ? dd.querySelector('.nav-dd-toggle') : null;
  if (dd && ddToggle) {
    var openDd = function () {
      dd.classList.add('open');
      ddToggle.setAttribute('aria-expanded', 'true');
    };
    var closeDd = function () {
      dd.classList.remove('open');
      ddToggle.setAttribute('aria-expanded', 'false');
    };
    ddToggle.addEventListener('click', function (e) {
      dd.classList.contains('open') ? closeDd() : openDd();
      e.stopPropagation();
    });
    document.addEventListener('click', function (e) {
      if (!dd.contains(e.target)) closeDd();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDd();
    });
    dd.querySelectorAll('.nav-dd-menu a').forEach(function (a) {
      a.addEventListener('click', closeDd);
    });
  }

  // ── BACK TO TOP ────────────────────────────────────────────────
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ── STICKY BOOKING BAR ─────────────────────────────────────────
  var stickyBar = document.getElementById('stickyBar');
  if (stickyBar) {
    var heroEl = document.querySelector('.hero');
    var checkSticky = function () {
      var threshold = heroEl ? heroEl.offsetTop + heroEl.offsetHeight : 400;
      var show = window.scrollY > threshold;
      stickyBar.classList.toggle('visible', show);
      stickyBar.setAttribute('aria-hidden', show ? 'false' : 'true');
    };
    window.addEventListener('scroll', checkSticky, { passive: true });
    checkSticky();
    stickyBar.querySelectorAll('a[href="#contact"]').forEach(function (a) {
      a.addEventListener('click', function () {
        stickyBar.classList.remove('visible');
      });
    });
  }

  // ── SCROLL REVEAL ──────────────────────────────────────────────
  if ('IntersectionObserver' in window) {
    var revealIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) {
      revealIo.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('in');
    });
  }

  // ── LAZY VIDEO FALLBACK + REDUCED MOTION GUARD ─────────────────
  (function initMedia() {
    var reducedMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncReducedMotion(prefersReduced) {
      document.querySelectorAll('video[autoplay]').forEach(function (video) {
        if (prefersReduced) {
          video.removeAttribute('autoplay');
          video.pause();
        }
      });
    }
    if (reducedMotionQuery) {
      syncReducedMotion(reducedMotionQuery.matches);
      if (reducedMotionQuery.addEventListener) {
        reducedMotionQuery.addEventListener('change', function (ev) {
          syncReducedMotion(ev.matches);
        });
      }
    }

    var supportsLazyMedia = typeof HTMLMediaElement !== 'undefined' &&
      Object.prototype.hasOwnProperty.call(HTMLMediaElement.prototype, 'loading');

    if (!supportsLazyMedia && 'IntersectionObserver' in window) {
      var lazyVideos = document.querySelectorAll('video[loading="lazy"]');
      if (!lazyVideos.length) return;
      var mediaObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var media = entry.target;
          if (media.dataset.poster) {
            media.poster = media.dataset.poster;
            delete media.dataset.poster;
          }
          if (media.dataset.preload) {
            media.preload = media.dataset.preload;
            delete media.dataset.preload;
          }
          if (media.dataset.src) {
            media.src = media.dataset.src;
            delete media.dataset.src;
          }
          media.load();
          if (media.hasAttribute('autoplay') && !(reducedMotionQuery && reducedMotionQuery.matches)) {
            media.play().catch(function () {});
          }
          observer.unobserve(media);
        });
      }, { rootMargin: '250px 0px' });

      lazyVideos.forEach(function (media) {
        if (media.hasAttribute('src')) {
          media.dataset.src = media.getAttribute('src');
          media.removeAttribute('src');
        }
        if (media.hasAttribute('poster')) {
          media.dataset.poster = media.getAttribute('poster');
          media.removeAttribute('poster');
        }
        if (media.hasAttribute('preload') && media.getAttribute('preload') !== 'none') {
          media.dataset.preload = media.getAttribute('preload');
        }
        media.preload = 'none';
        mediaObserver.observe(media);
      });
    }
  })();

  // ── ANIMATED STAT COUNTERS ─────────────────────────────────────
  (function initCounters() {
    var proof = document.querySelector('.proof');
    if (!proof || !('IntersectionObserver' in window)) return;
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    var fired = false;
    function animateCounter(el, to, decimals, suffix, duration) {
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var ease = 1 - Math.pow(1 - p, 4);
        var val = to * ease;
        el.textContent = (decimals > 0 ? val.toFixed(decimals) : Math.floor(val)) + suffix;
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = (decimals > 0 ? to.toFixed(decimals) : to) + suffix;
          el.classList.add('count-done');
        }
      }
      requestAnimationFrame(step);
    }
    var io = new IntersectionObserver(function (entries) {
      if (fired || !entries[0].isIntersecting) return;
      fired = true;
      io.disconnect();
      proof.querySelectorAll('[data-count]').forEach(function (el) {
        animateCounter(
          el,
          parseFloat(el.getAttribute('data-count')),
          parseInt(el.getAttribute('data-decimals') || '0', 10),
          el.getAttribute('data-suffix') || '',
          parseInt(el.getAttribute('data-duration') || '2000', 10)
        );
      });
    }, { threshold: 0.5 });
    io.observe(proof);
  })();

  // ── AUTO-GENERATED MONTHLY CALENDAR & RESIDENCY MATCHER ────────
  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAY_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function toIsoDate(y, m, d) { return y + '-' + pad2(m + 1) + '-' + pad2(d); }

  function getResidencyForDate(dateObj, cfg) {
    if (!cfg || !cfg.residencies) return null;
    var iso = toIsoDate(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    if (cfg.skipDates && cfg.skipDates.indexOf(iso) !== -1) return null;
    var dow = dateObj.getDay();
    var nthWeek = Math.ceil(dateObj.getDate() / 7);
    for (var i = 0; i < cfg.residencies.length; i++) {
      var r = cfg.residencies[i];
      if (r.dayOfWeek === dow && r.weeks.indexOf(nthWeek) !== -1) {
        return r;
      }
    }
    return null;
  }

  function buildMonthEvents(year, month, cfg) {
    var events = [];
    var lastDay = new Date(year, month + 1, 0).getDate();
    for (var day = 1; day <= lastDay; day++) {
      var dt = new Date(year, month, day, 12, 0, 0);
      var r = getResidencyForDate(dt, cfg);
      if (r) {
        events.push({
          date: day,
          day: DAY_NAMES[dt.getDay()],
          dayCode: DAY_SHORT[dt.getDay()],
          venue: r.venue,
          venueClass: r.venueClass,
          time: r.time,
          address: r.address,
          mapsQuery: r.mapsQuery,
          iso: toIsoDate(year, month, day)
        });
      }
    }
    if (cfg.extraEvents && cfg.extraEvents.length) {
      cfg.extraEvents.forEach(function (ev) {
        var parts = (ev.iso || '').split('-');
        if (parts.length === 3 && parseInt(parts[0], 10) === year && (parseInt(parts[1], 10) - 1) === month) {
          var dNum = parseInt(parts[2], 10);
          var dt = new Date(year, month, dNum, 12, 0, 0);
          events.push({
            date: dNum,
            day: DAY_NAMES[dt.getDay()],
            dayCode: DAY_SHORT[dt.getDay()],
            venue: ev.venue,
            venueClass: ev.venueClass || '',
            time: ev.time || '',
            address: ev.address || '',
            mapsQuery: ev.mapsQuery || (ev.venue + ' ' + (ev.address || '')),
            iso: ev.iso
          });
        }
      });
    }
    events.sort(function (a, b) { return a.date - b.date; });
    return events;
  }

  (function initCalendar() {
    var cfg = window.PUK_CALENDAR_CONFIG;
    var listEl = document.getElementById('cal-events');
    if (!cfg || !listEl) return;

    var now = new Date();
    var targetYear = now.getFullYear();
    var targetMonth = now.getMonth();
    var todayNum = now.getDate();

    var events = buildMonthEvents(targetYear, targetMonth, cfg);
    var hasRemaining = events.some(function (e) { return e.date >= todayNum; });
    // If the month is nearly over and no shows remain this month, automatically show next month
    if (!hasRemaining) {
      targetMonth += 1;
      if (targetMonth > 11) {
        targetMonth = 0;
        targetYear += 1;
      }
      events = buildMonthEvents(targetYear, targetMonth, cfg);
    }

    var monthEl = document.getElementById('cal-month');
    var yearEl = document.getElementById('cal-year');
    var factEl = document.querySelector('.cal-funfact-text');
    if (monthEl) monthEl.textContent = MONTH_NAMES[targetMonth];
    if (yearEl) yearEl.textContent = String(targetYear);
    if (factEl && cfg.funFact) factEl.textContent = cfg.funFact;

    if (!events.length) {
      listEl.innerHTML = '<p class="cal-empty">No public events scheduled this month — check back soon!</p>';
      return;
    }

    listEl.innerHTML = events.map(function (e) {
      var qs = encodeURIComponent(e.mapsQuery || (e.venue + ' ' + e.address));
      var maps = 'https://www.google.com/maps/search/?api=1&query=' + qs;
      var venueCls = (e.venueClass || '').replace(/[^A-Za-z0-9]/g, '');
      return '<article class="cal-event venue-' + venueCls + '">' +
        '<div class="cal-event-date">' +
        '<span class="cal-event-day">' + escHtml(e.dayCode) + '</span>' +
        '<span class="cal-event-num">' + escHtml(e.date) + '</span>' +
        '</div>' +
        '<div class="cal-event-info">' +
        '<h4 class="cal-event-venue">' + escHtml(e.venue) + '</h4>' +
        '<div class="cal-event-meta">' +
        '<span class="cal-event-time">' + escHtml(e.time) + '</span>' +
        '<span class="cal-event-addr"><a href="' + maps + '" target="_blank" rel="noopener">' + escHtml(e.address) + '</a></span>' +
        '</div>' +
        '</div>' +
        '</article>';
    }).join('');
  })();

  // ── DYNAMIC SEASONAL URGENCY SIGNALS ───────────────────────────
  (function initUrgency() {
    var now = new Date();
    var m = now.getMonth();
    var y = now.getFullYear();

    // Determine the upcoming peak season label dynamically
    var seasonLabel;
    if (m <= 1) seasonLabel = 'Spring ' + y;
    else if (m <= 4) seasonLabel = 'Summer ' + y;
    else if (m <= 7) seasonLabel = 'Fall ' + y;
    else if (m <= 10) seasonLabel = 'Holiday ' + y;
    else seasonLabel = 'Winter ' + (y + 1);

    var stickyMsg = document.getElementById('stickyBarMsg');
    if (stickyMsg) stickyMsg.textContent = seasonLabel + ' dates booking fast';

    var formBadge = document.getElementById('formUrgencyBadge');
    if (formBadge) formBadge.textContent = 'Booking fast for ' + seasonLabel + ' — reserve your weekend early';

    var availUrgency = document.getElementById('availUrgency');
    if (availUrgency) {
      var lastDay = new Date(y, m + 1, 0).getDate();
      var remaining = 0;
      for (var d = now.getDate(); d <= lastDay; d++) {
        var dow = new Date(y, m, d).getDay();
        if (dow === 5 || dow === 6 || dow === 0) remaining++;
      }
      var nextMonthName = MONTH_NAMES[(m + 1) % 12];
      var msg = '';
      if (remaining === 0) {
        msg = nextMonthName + ' weekends are filling up — check your date now.';
      } else if (remaining <= 4) {
        msg = 'Only ' + remaining + ' weekend ' + (remaining === 1 ? 'day' : 'days') + ' left in ' + MONTH_NAMES[m] + '!';
      } else if (remaining <= 8) {
        msg = remaining + ' weekend dates still open in ' + MONTH_NAMES[m] + ' — check yours now.';
      } else {
        msg = nextMonthName + ' weekends filling up — lock in your date early.';
      }
      availUrgency.textContent = msg;
      availUrgency.style.display = 'block';
    }
  })();

  // ── AVAILABILITY CHECKER (RESIDENCY-AWARE) ─────────────────────
  (function initAvailability() {
    var btn = document.getElementById('availBtn');
    var dateInput = document.getElementById('availDate');
    var feedback = document.getElementById('availFeedback');
    var feedbackWrap = document.getElementById('availFeedbackWrap');
    var ctaBtn = document.getElementById('availCtaBtn');
    var bookDate = document.getElementById('b-date');
    if (!btn || !dateInput) return;

    var today = new Date();
    dateInput.min = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
    var cfg = window.PUK_CALENDAR_CONFIG || {};
    var bookedDates = cfg.bookedDates || [];

    function checkDate() {
      var val = dateInput.value;
      if (!val) {
        feedback.textContent = 'Please select a date first.';
        feedback.className = 'avail-feedback warn';
        if (feedbackWrap) feedbackWrap.style.display = 'block';
        if (ctaBtn) ctaBtn.style.display = 'none';
        return;
      }
      var d = new Date(val + 'T12:00:00');
      var dayOfWeek = d.getDay();
      var formatted = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      var isWeekend = (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0);
      var residency = getResidencyForDate(d, cfg);

      if (feedbackWrap) feedbackWrap.style.display = 'block';
      if (bookedDates.indexOf(val) !== -1) {
        feedback.className = 'avail-feedback warn';
        feedback.textContent = 'That date is already booked. Pick another date or give us a call at 219.758.1313 — we may be able to work something out.';
        if (ctaBtn) ctaBtn.style.display = 'none';
      } else if (residency) {
        feedback.className = 'avail-feedback warn';
        feedback.innerHTML = '<strong>Limited evening availability:</strong> We host a regular public show at ' + escHtml(residency.venue) + ' (' + escHtml(residency.time) + ') on ' + escHtml(formatted) + '. Daytime events or alternate-host bookings may still be open — request below or call 219.758.1313.';
        if (bookDate) bookDate.value = val;
        if (ctaBtn) ctaBtn.style.display = 'block';
      } else if (isWeekend) {
        feedback.className = 'avail-feedback ok';
        feedback.innerHTML = '<strong>That date looks open!</strong> ' + escHtml(formatted) + ' is a popular ' + DAY_NAMES[dayOfWeek] + ' — weekend dates fill up fast. Lock it in before someone else does.';
        if (bookDate) bookDate.value = val;
        if (ctaBtn) ctaBtn.style.display = 'block';
      } else {
        feedback.className = 'avail-feedback ok';
        feedback.innerHTML = '<strong>That date looks open!</strong> We\'re available ' + escHtml(formatted) + '. Fill out the form below to request your custom quote.';
        if (bookDate) bookDate.value = val;
        if (ctaBtn) ctaBtn.style.display = 'block';
      }
    }

    btn.addEventListener('click', checkDate);
    dateInput.addEventListener('change', function () {
      if (dateInput.value) checkDate();
    });
    if (ctaBtn) {
      ctaBtn.addEventListener('click', function () {
        var form = document.getElementById('bookingForm');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function () {
          var nameF = document.getElementById('b-name');
          if (nameF) nameF.focus();
        }, 500);
      });
    }
  })();

  // ── TICKER DUPLICATION ─────────────────────────────────────────
  var tickerInner = document.getElementById('tickerInner');
  if (tickerInner) {
    tickerInner.innerHTML += tickerInner.innerHTML;
  }

  // ── FAQ ACCORDION ──────────────────────────────────────────────
  var faqSection = document.getElementById('faq');
  if (faqSection) {
    faqSection.querySelectorAll('.faq-q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq-item');
        var isOpen = item.classList.contains('open');
        faqSection.querySelectorAll('.faq-item.open').forEach(function (openItem) {
          openItem.classList.remove('open');
          var q = openItem.querySelector('.faq-q');
          if (q) q.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // ── MODALS ─────────────────────────────────────────────────────
  var lastModalOpener = null;
  function openModal(id, opener) {
    var m = document.getElementById(id);
    if (!m) return;
    lastModalOpener = opener || document.activeElement;
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var firstFocusable = m.querySelector('input:not([type=hidden]), textarea, select, button');
    if (firstFocusable) {
      setTimeout(function () { firstFocusable.focus(); }, 50);
    }
  }

  function closeAllModals() {
    var anyOpen = false;
    document.querySelectorAll('.modal').forEach(function (m) {
      if (m.getAttribute('aria-hidden') === 'false') {
        anyOpen = true;
        m.setAttribute('aria-hidden', 'true');
      }
    });
    if (anyOpen) {
      document.body.style.overflow = '';
      if (lastModalOpener && typeof lastModalOpener.focus === 'function') {
        lastModalOpener.focus();
      }
      lastModalOpener = null;
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach(function (b) {
    b.addEventListener('click', function () {
      openModal(b.getAttribute('data-open-modal'), b);
    });
  });
  document.querySelectorAll('[data-close-modal]').forEach(function (b) {
    b.addEventListener('click', closeAllModals);
  });
  document.querySelectorAll('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) {
      if (e.target === m) closeAllModals();
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllModals();
  });

  // ── 3-QUESTION QUIZ MODAL ──────────────────────────────────────
  (function initQuiz() {
    var modal = document.getElementById('quizModal');
    if (!modal) return;
    var answers = {};
    var steps = ['quizStep1', 'quizStep2', 'quizStep3', 'quizResult'];
    var dots = ['qd1', 'qd2', 'qd3'];
    var current = 0;

    var RESULTS = {
      birthday: {
        emoji: '🎂',
        title: "Let's Make It Unforgettable",
        msg: "Birthday parties are our specialty. We'll personalize the setlist, hype up the guest of honor, and keep the energy electric all night — indoors or in your backyard.",
        formType: 'Birthday Party'
      },
      wedding: {
        emoji: '💍',
        title: 'Your Reception Just Got Better',
        msg: "Karaoke is the surprise your guests will talk about for years. We'll coordinate seamlessly with your DJ or planner and get every generation on the mic.",
        formType: 'Wedding'
      },
      corporate: {
        emoji: '🏢',
        title: 'Team Bonding Done Right',
        msg: 'Karaoke is hands-down the best icebreaker for corporate events. We handle everything — COI included — so your team can relax and have a blast.',
        formType: 'Corporate Event'
      },
      bar: {
        emoji: '🍻',
        title: 'Turn Slow Nights Into Packed Ones',
        msg: 'We run weekly residencies at 18th Street Brewery, Flights Taproom, and El Capitán. A karaoke night builds loyal regulars and drives repeat traffic.',
        formType: 'Bar / Brewery'
      }
    };

    var GUEST_MAP = {
      small: '10-25 guests',
      medium: '50-75 guests',
      large: '100-150 guests',
      xlarge: '150-200 guests'
    };

    function showStep(stepId, activeDotCount) {
      steps.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.toggle('quiz-hidden', id !== stepId);
      });
      dots.forEach(function (id, idx) {
        var el = document.getElementById(id);
        if (el) el.classList.toggle('active', idx < activeDotCount);
      });
    }

    function showResult() {
      var r = RESULTS[answers[1]] || RESULTS.birthday;
      var emojiEl = document.getElementById('quizResultEmoji');
      var titleEl = document.getElementById('quizResultTitle');
      var msgEl = document.getElementById('quizResultMsg');
      if (emojiEl) emojiEl.textContent = r.emoji;
      if (titleEl) titleEl.textContent = r.title;
      if (msgEl) msgEl.textContent = r.msg;

      // Pre-fill the main booking form with quiz answers for smoother conversion
      var typeSel = document.getElementById('b-type');
      if (typeSel && r.formType) typeSel.value = r.formType;
      var guestSel = document.getElementById('b-guests');
      if (guestSel && GUEST_MAP[answers[2]]) guestSel.value = GUEST_MAP[answers[2]];

      showStep('quizResult', 3);
    }

    modal.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var step = parseInt(this.dataset.step, 10);
        answers[step] = this.dataset.val;
        current = step;
        if (step === 1) showStep('quizStep2', 2);
        else if (step === 2) showStep('quizStep3', 3);
        else if (step === 3) showResult();
      });
    });

    var restart = document.getElementById('quizRestart');
    if (restart) {
      restart.addEventListener('click', function () {
        answers = {};
        current = 0;
        showStep('quizStep1', 1);
      });
    }
  })();

  // ── RESPECTFUL EXIT INTENT (desktop top-edge exit, once/session) ─
  (function initExitIntent() {
    var modal = document.getElementById('exitModal');
    if (!modal) return;
    var KEY = 'puk_exit_shown';
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch (e) {}

    var formInteracted = false;
    var bookingFormEl = document.getElementById('bookingForm');
    if (bookingFormEl) {
      bookingFormEl.addEventListener('input', function () { formInteracted = true; }, { once: true });
    }

    function showExit() {
      if (formInteracted) return;
      var anyOtherModalOpen = Array.prototype.some.call(document.querySelectorAll('.modal'), function (m) {
        return m.getAttribute('aria-hidden') === 'false';
      });
      if (anyOtherModalOpen) return;
      try {
        if (sessionStorage.getItem(KEY)) return;
        sessionStorage.setItem(KEY, '1');
      } catch (e) {}
      openModal('exitModal');
    }

    setTimeout(function () {
      document.addEventListener('mouseleave', function onLeave(e) {
        if (e.clientY < 5) {
          showExit();
          document.removeEventListener('mouseleave', onLeave);
        }
      });
    }, 8000);

    var closeBtn = document.getElementById('exitModalClose');
    var dismissBtn = document.getElementById('exitDismiss');
    var bookBtn = document.getElementById('exitBookBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeAllModals);
    if (dismissBtn) dismissBtn.addEventListener('click', closeAllModals);
    if (bookBtn) bookBtn.addEventListener('click', closeAllModals);
  })();

  // ── ACCESSIBLE FORM VALIDATION & TWO-STEP BOOKING FORM ─────────
  var announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.appendChild(announcer);
  var announceTimer = null;

  function validateField(field, shouldAnnounce) {
    var msg = '';
    var v = (field.value || '').trim();
    if (field.required && !v) {
      msg = field.tagName === 'SELECT' ? 'Please select an option.' : 'This field is required.';
    } else if (field.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      msg = 'Please enter a valid email address (e.g. you@example.com).';
    } else if (field.type === 'tel' && v && v.replace(/\D/g, '').length < 7) {
      msg = 'Please enter a valid phone number.';
    }

    var errorEl = field.parentElement ? field.parentElement.querySelector('.form-error') : null;
    if (msg) {
      field.classList.add('invalid');
      field.classList.remove('valid');
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        if (!errorEl.id) errorEl.id = (field.id || field.name || 'field') + '-error';
        field.setAttribute('aria-describedby', errorEl.id);
        errorEl.textContent = msg;
        errorEl.classList.add('show');
      }
      if (shouldAnnounce) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
        announceTimer = setTimeout(function () { announcer.textContent = msg; }, 350);
      }
      return false;
    } else {
      field.classList.remove('invalid');
      if (v) field.classList.add('valid');
      field.setAttribute('aria-invalid', 'false');
      if (errorEl) {
        errorEl.classList.remove('show');
        if (field.getAttribute('aria-describedby') === errorEl.id) {
          field.removeAttribute('aria-describedby');
        }
      }
      return true;
    }
  }

  function setupForm(form) {
    if (!form || form.dataset.pukBound) return;
    form.dataset.pukBound = '1';
    Array.prototype.forEach.call(form.querySelectorAll('.form-group'), function (g) {
      if (g.querySelector('.form-error')) return;
      var err = document.createElement('div');
      err.className = 'form-error';
      g.appendChild(err);
    });
    var fields = form.querySelectorAll('input:not([type=hidden]):not([name=_honey]), select, textarea');
    Array.prototype.forEach.call(fields, function (f) {
      f.setAttribute('aria-invalid', 'false');
      f.addEventListener('blur', function () { validateField(f, true); });
      f.addEventListener('input', function () {
        if (f.classList.contains('invalid')) validateField(f, false);
      });
      if (f.tagName === 'SELECT') {
        f.addEventListener('change', function () { validateField(f, true); });
      }
    });
    form.addEventListener('submit', function (e) {
      var allValid = true;
      Array.prototype.forEach.call(fields, function (f) {
        if (!validateField(f, false)) allValid = false;
      });
      if (!allValid) {
        e.preventDefault();
        var firstInvalid = form.querySelector('.invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.classList.add('submitting');
        btn.dataset.originalText = btn.innerHTML;
        btn.textContent = 'Sending…';
        btn.setAttribute('disabled', 'disabled');
      }
    });
  }

  // Two-step booking form controller (homepage)
  (function initTwoStep() {
    var step1 = document.getElementById('formStep1');
    var step2 = document.getElementById('formStep2');
    var fp1 = document.getElementById('fp1');
    var fp2 = document.getElementById('fp2');
    var nextBtn = document.getElementById('formNextBtn');
    var backBtn = document.getElementById('formBackBtn');
    if (!step1 || !step2 || !nextBtn || !backBtn) return;

    function goStep2() {
      var nameF = document.getElementById('b-name');
      var emailF = document.getElementById('b-email');
      var typeF = document.getElementById('b-type');
      var valid = true;
      [nameF, emailF, typeF].forEach(function (f) {
        if (f && !validateField(f, false)) valid = false;
      });
      if (!valid) {
        var firstBad = step1.querySelector('.invalid');
        if (firstBad) firstBad.focus();
        return;
      }
      step1.style.display = 'none';
      step2.style.display = 'block';
      if (fp1) {
        fp1.classList.remove('fp-active');
        fp1.classList.add('fp-done');
        var num = fp1.querySelector('.fp-num');
        if (num) num.textContent = '✓';
      }
      if (fp2) fp2.classList.add('fp-active');
      var availDate = document.getElementById('availDate');
      var bookDate = document.getElementById('b-date');
      if (availDate && bookDate && availDate.value && !bookDate.value) {
        bookDate.value = availDate.value;
      }
      step2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function goStep1() {
      step2.style.display = 'none';
      step1.style.display = 'block';
      if (fp1) {
        fp1.classList.add('fp-active');
        fp1.classList.remove('fp-done');
        var num = fp1.querySelector('.fp-num');
        if (num) num.textContent = '1';
      }
      if (fp2) fp2.classList.remove('fp-active');
      step1.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    nextBtn.addEventListener('click', goStep2);
    backBtn.addEventListener('click', goStep1);
  })();

  // Bind validation & tracking on all booking/song forms site-wide
  setupForm(document.getElementById('bookingForm'));
  setupForm(document.getElementById('songForm'));
  document.querySelectorAll('form[data-booking-form]').forEach(setupForm);

  // Set min date on any event_date input
  var todayIso = toIsoDate(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  document.querySelectorAll('input[type="date"][name="event_date"]').forEach(function (inp) {
    if (!inp.min) inp.min = todayIso;
  });

  // ── CONVERSION TRACKING (GTM + META PIXEL) ─────────────────────
  window.dataLayer = window.dataLayer || [];
  function trackEvent(eventName, fbEvent, params) {
    params = params || {};
    try {
      window.dataLayer.push(Object.assign({ event: eventName }, params));
    } catch (e) {}
    try {
      if (typeof window.fbq === 'function') {
        window.fbq('track', fbEvent, params);
      }
    } catch (e) {}
  }

  document.querySelectorAll('#bookingForm, form[data-booking-form]').forEach(function (form) {
    form.addEventListener('submit', function () {
      trackEvent('lead_submit', 'Lead', {
        content_name: form.dataset.leadSource || 'Booking Request',
        content_category: 'booking',
        value: 0,
        currency: 'USD'
      });
    });
  });

  var songForm = document.getElementById('songForm');
  if (songForm) {
    songForm.addEventListener('submit', function () {
      trackEvent('lead_submit', 'Lead', {
        content_name: 'Song Request',
        content_category: 'song_request',
        value: 0,
        currency: 'USD'
      });
    });
  }

  document.querySelectorAll('a[href*="square.link"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var src = 'unknown';
      try {
        src = new URL(a.href).searchParams.get('src') || 'unknown';
      } catch (e) {}
      trackEvent('initiate_checkout', 'InitiateCheckout', {
        content_name: 'Square Payment',
        payment_method: 'square',
        link_source: src,
        currency: 'USD'
      });
    });
  });

  document.querySelectorAll('a[href^="tel:"], a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var kind = a.getAttribute('href').indexOf('tel:') === 0 ? 'phone' : 'email';
      trackEvent('contact_click', 'Contact', {
        content_name: kind === 'phone' ? 'Call' : 'Email',
        contact_method: kind
      });
    });
  });

  // ── PWA SERVICE WORKER REGISTRATION ────────────────────────────
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();