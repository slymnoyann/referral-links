/**
 * Progressive UI enhancements for ReferralLinks.
 * Zero dependencies, zero tracking, zero network requests.
 * Features: 1-click code/link copy with live-region toast, GPU reading progress
 * bar on articles, instant homepage table filter, and blog archive search/filter.
 */
(function () {
  'use strict';

  var toast = null;
  var timer = 0;

  function liveRegion() {
    return document.getElementById('copy-status');
  }

  function announce(message) {
    var live = liveRegion();
    if (live) {
      live.textContent = message;
    }

    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'copy-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
      if (live) {
        live.textContent = '';
      }
    }, 1600);
  }

  function legacyCopy(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.top = '-1000px';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  function write(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!legacyCopy(text)) {
          throw new Error('copy blocked');
        }
      });
    }
    return legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy blocked'));
  }

  function flashLabel(target) {
    var slot = target.querySelector('.code-box-text');
    var node = slot || target;
    var original = node.getAttribute('data-copy-label');
    if (original === null) {
      original = node.textContent;
      node.setAttribute('data-copy-label', original);
    }
    node.textContent = 'Copied \u2713';
    target.classList.add('is-copied');
    window.setTimeout(function () {
      node.textContent = original;
      target.classList.remove('is-copied');
    }, 1600);
  }

  /* ---- 1. Click-to-copy for codes and referral links ---- */
  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-copy], [data-copy-url]');
    if (!target) {
      return;
    }
    var value = target.getAttribute('data-copy') || target.getAttribute('data-copy-url') || '';
    if (!value) {
      return;
    }
    event.preventDefault();
    write(value).then(function () {
      flashLabel(target);
      announce(target.hasAttribute('data-copy-url') ? 'Link copied \u2713' : 'Code copied \u2713');
    }).catch(function () {
      if (target.hasAttribute('data-copy') && window.getSelection) {
        var range = document.createRange();
        range.selectNodeContents(target);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      announce(/Mac|iPhone|iPad/.test(navigator.platform) ? 'Press \u2318C to copy' : 'Press Ctrl+C to copy');
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    var target = event.target.closest ? event.target.closest('[data-copy], [data-copy-url]') : null;
    if (!target || target.tagName === 'BUTTON' || target.tagName === 'A') {
      return;
    }
    event.preventDefault();
    target.click();
  });

  /* ---- 2. GPU reading progress bar on long-form articles ---- */
  var bar = document.querySelector('.read-progress');
  var article = document.querySelector('article.post-article');
  if (bar && article) {
    var ticking = false;
    var updateProgress = function () {
      ticking = false;
      var max = Math.max(1, article.offsetHeight - window.innerHeight * 0.75);
      var rect = article.getBoundingClientRect();
      var scrolled = Math.min(max, Math.max(0, -rect.top));
      var ratio = scrolled / max;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    updateProgress();
  }

  /* ---- 2b. Desktop sticky TOC auto-open + active section scroll-spy ---- */
  var tocDetails = document.querySelector('.toc details');
  if (tocDetails) {
    if (window.matchMedia && window.matchMedia('(min-width: 1024px)').matches) {
      tocDetails.open = true;
    }
    var tocLinks = document.querySelectorAll('.toc a[href^="#"]');
    if (tocLinks.length && 'IntersectionObserver' in window) {
      var linkMap = {};
      var headings = [];
      for (var t = 0; t < tocLinks.length; t++) {
        var id = tocLinks[t].getAttribute('href').slice(1);
        var hEl = document.getElementById(id);
        if (hEl) {
          linkMap[id] = tocLinks[t];
          headings.push(hEl);
        }
      }
      var setCurrent = function (activeId) {
        for (var k = 0; k < tocLinks.length; k++) {
          tocLinks[k].classList.remove('is-current');
        }
        if (linkMap[activeId]) {
          linkMap[activeId].classList.add('is-current');
        }
      };
      var io = new IntersectionObserver(function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) {
            setCurrent(entries[e].target.id);
            break;
          }
        }
      }, { rootMargin: '-12% 0px -74% 0px', threshold: 0 });
      for (var hIdx = 0; hIdx < headings.length; hIdx++) {
        io.observe(headings[hIdx]);
      }
    }
  }

  /* ---- 3. Homepage: find a code by platform, code or benefit ---- */
  var codeGrid = document.querySelector('[data-code-grid]');
  if (codeGrid) {
    var codeCards = codeGrid.querySelectorAll('.code-card');
    var codeButtons = document.querySelectorAll('[data-code-filter]');
    var codeSearch = document.querySelector('[data-code-search]');
    var codeStatus = document.querySelector('[data-code-status]');
    var codeEmpty = document.querySelector('[data-code-empty]');
    var codeHelp = codeGrid.querySelector('[data-code-help]');
    var codeMode = 'all';

    /* "lighter referral code" has to find Lighter, so words that fit every platform are skipped */
    var codeNoise = /^(ref|refer|referr?al|invite|invitation|promo|promotion|promotional|discount|coupon|bonus|codes?|links?|id|sign|signup|up|for|the|a|an|my|with)$/;
    var codeGeneral = /^(crypto|exchange|app|dex|trading|wallet)$/;
    var codeWords = function (q) {
      var own = q.split(/\s+/).filter(function (w) { return w && !codeNoise.test(w); });
      var specific = own.filter(function (w) { return !codeGeneral.test(w); });
      return specific.length ? specific : own;
    };
    var codeHas = function (text, words) {
      for (var i = 0; i < words.length; i++) {
        if (text.indexOf(' ' + words[i]) === -1) {
          return false;
        }
      }
      return true;
    };

    var applyCodeFilter = function () {
      var q = codeSearch ? codeSearch.value.trim().toLowerCase() : '';
      var words = codeWords(q);
      var shown = 0;
      for (var i = 0; i < codeCards.length; i++) {
        var card = codeCards[i];
        var ok = (codeMode === 'all' || card.getAttribute('data-benefit') === codeMode) &&
          codeHas(' ' + card.getAttribute('data-search'), words);
        card.hidden = !ok;
        if (ok) {
          shown++;
        }
      }
      if (codeHelp) {
        codeHelp.hidden = codeMode !== 'all' || q.length > 0;
      }
      if (codeEmpty) {
        codeEmpty.hidden = shown > 0;
      }
      if (codeStatus) {
        codeStatus.textContent = shown === 1 ? '1 code found' : shown + ' codes found';
      }
    };

    var setCodeMode = function (mode) {
      codeMode = mode;
      for (var i = 0; i < codeButtons.length; i++) {
        var active = codeButtons[i].getAttribute('data-code-filter') === mode;
        codeButtons[i].classList.toggle('is-active', active);
        codeButtons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      applyCodeFilter();
    };

    for (var b = 0; b < codeButtons.length; b++) {
      codeButtons[b].addEventListener('click', function () {
        setCodeMode(this.getAttribute('data-code-filter'));
      });
    }
    if (codeSearch) {
      codeSearch.addEventListener('input', function () {
        /* a search always looks through every code */
        if (codeSearch.value && codeMode !== 'all') {
          setCodeMode('all');
        } else {
          applyCodeFilter();
        }
      });
      if (codeSearch.value) {
        applyCodeFilter();
      }
    }
    var codeReset = document.querySelector('[data-code-reset]');
    if (codeReset) {
      codeReset.addEventListener('click', function () {
        if (codeSearch) {
          codeSearch.value = '';
          codeSearch.focus();
        }
        setCodeMode('all');
      });
    }
  }

  /* ---- 4. Instant category filter + live search on /blog archive ---- */
  var blogBar = document.querySelector('[data-blog-filter-bar]');
  if (blogBar) {
    var catButtons = blogBar.querySelectorAll('[data-blog-filter]');
    var searchInput = blogBar.querySelector('[data-blog-search]');
    var blogMeta = document.querySelector('[data-blog-count]');
    var emptyEl = document.querySelector('[data-blog-empty]');
    var leadWrap = document.querySelector('.journal-lead-wrap');
    var entries = document.querySelectorAll('.journal-list .entry-item');
    var activeCat = 'all';
    var initialMeta = blogMeta ? blogMeta.textContent : '';

    var applyBlogFilter = function () {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var isFiltered = activeCat !== 'all' || q.length > 0;
      if (leadWrap) {
        var leadText = (leadWrap.textContent || '').toLowerCase();
        var leadMatch = (activeCat === 'all' || activeCat === 'comparison') && (!q || leadText.indexOf(q) !== -1);
        leadWrap.hidden = !leadMatch;
      }
      var shown = (leadWrap && !leadWrap.hidden) ? 1 : 0;
      for (var i = 0; i < entries.length; i++) {
        var item = entries[i];
        var itemCat = item.getAttribute('data-cat') || '';
        var catOk = activeCat === 'all' || itemCat === activeCat;
        var textOk = !q || (item.textContent || '').toLowerCase().indexOf(q) !== -1;
        var visible = catOk && textOk;
        item.hidden = !visible;
        if (visible) {
          shown++;
        }
      }
      var total = entries.length + (leadWrap ? 1 : 0);
      if (blogMeta) {
        blogMeta.textContent = isFiltered ? ('Showing ' + shown + ' of ' + total + ' guides') : initialMeta;
      }
      if (emptyEl) {
        emptyEl.hidden = shown > 0;
      }
    };

    blogBar.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-blog-filter]');
      if (!btn) {
        return;
      }
      activeCat = btn.getAttribute('data-blog-filter');
      for (var i = 0; i < catButtons.length; i++) {
        var active = catButtons[i] === btn;
        catButtons[i].classList.toggle('is-active', active);
        catButtons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      applyBlogFilter();
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyBlogFilter);
      document.addEventListener('keydown', function (event) {
        if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
          var tag = (document.activeElement && document.activeElement.tagName) || '';
          if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
            event.preventDefault();
            window.requestAnimationFrame(function () {
              searchInput.focus();
            });
          }
        } else if (event.key === 'Escape' && document.activeElement === searchInput) {
          if (searchInput.value) {
            searchInput.value = '';
            applyBlogFilter();
          } else {
            searchInput.blur();
          }
        }
      });
    }
    var resetBtn = document.querySelector('[data-blog-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeCat = 'all';
        if (searchInput) {
          searchInput.value = '';
        }
        for (var i = 0; i < catButtons.length; i++) {
          var isAll = catButtons[i].getAttribute('data-blog-filter') === 'all';
          catButtons[i].classList.toggle('is-active', isAll);
          catButtons[i].setAttribute('aria-pressed', isAll ? 'true' : 'false');
        }
        applyBlogFilter();
      });
    }
  }
})();
