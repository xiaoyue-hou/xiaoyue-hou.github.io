/* Keep the same URLs and remember the view on this browser. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport) return;
  var key = 'blog-reading-view-v1';
  var mode = 'mobile';
  try { if (localStorage.getItem(key) === 'desktop') mode = 'desktop'; } catch (_) {}
  var smallTouch = window.matchMedia('(pointer: coarse)').matches &&
    Math.min(screen.width, screen.height) <= 820;
  var override = new URLSearchParams(location.search).get('view');
  if (smallTouch && (override === 'mobile' || override === 'desktop')) {
    mode = override;
    try {
      if (mode === 'desktop') localStorage.setItem(key, mode);
      else localStorage.removeItem(key);
    } catch (_) {}
  }
  var forceDesktop = smallTouch && mode === 'desktop';
  doc.dataset.blogView = forceDesktop ? 'desktop' : 'auto';
  viewport.setAttribute('content', forceDesktop ? 'width=1366' : 'width=device-width, initial-scale=1');
  document.addEventListener('DOMContentLoaded', function () {
    if (smallTouch) {
      var b = document.createElement('button');
      b.className = 'blog-view-switch';
      b.type = 'button';
      b.textContent = forceDesktop ? '\u5207\u6362\u624b\u673a\u7248' : '\u5207\u6362\u7535\u8111\u7248';
      // A wide virtual viewport is zoomed out on a phone. Keep the way back tappable.
      if (forceDesktop) {
        var scale = function () {
          b.style.setProperty('--blog-view-scale', String(Math.min(4.5, Math.max(1, 1366 / Math.max(screen.width, 1)))));
        };
        scale();
        window.addEventListener('resize', scale);
      }
      b.addEventListener('click', function () {
        var next = forceDesktop ? 'mobile' : 'desktop';
        try {
          if (next === 'desktop') localStorage.setItem(key, next);
          else localStorage.removeItem(key);
          var url = new URL(location.href);
          url.searchParams.delete('view');
          history.replaceState(history.state, '', url);
          location.reload();
        } catch (_) {
          var fallback = new URL(location.href);
          fallback.searchParams.set('view', next);
          location.assign(fallback.href);
        }
      });
      document.body.appendChild(b);
    }
    var article = document.getElementById('articleContent');
    if (!article || !document.getElementById('toc-aside')) return;
    var details = document.createElement('details');
    details.className = 'blog-phone-toc';
    var summary = document.createElement('summary');
    summary.textContent = '\u6587\u7ae0\u76ee\u5f55';
    var list = document.createElement('ol');
    article.querySelectorAll('h2[id],h3[id],h4[id]').forEach(function (heading) {
      var label = heading.textContent.trim();
      if (!label) return;
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.href = '#' + encodeURIComponent(heading.id);
      link.textContent = label;
      link.addEventListener('click', function () { details.open = false; });
      li.appendChild(link);
      list.appendChild(li);
    });
    if (list.children.length > 1) {
      details.append(summary, list);
      article.parentNode.insertBefore(details, article);
    }
  });
})();

/* A phone figure preview uses the article's original image, not a derivative. */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var article = document.getElementById('articleContent');
    if (!article || document.documentElement.dataset.blogView === 'desktop' ||
        !window.matchMedia('(max-width: 992px) and (pointer: coarse)').matches) return;
    if (typeof HTMLDialogElement === 'undefined' ||
        typeof HTMLDialogElement.prototype.showModal !== 'function') return;
    var captionPattern = /^(?:\u56fe\s*[\d\u4e00-\u5341]|fig(?:ure)?\.?\s*\d)/i;
    article.querySelectorAll('img').forEach(function (img) {
      if (img.closest('pre, code, .katex, mjx-container, .emoji, .no-zoom')) return;
      var holder = img.parentElement;
      var linked = img.closest('a');
      if (linked) {
        linked.classList.add('blog-figure-link');
        return;
      }
      if (!holder.matches('p, figure, div') || holder.tagName === 'DIV' && holder.id !== 'articleContent' &&
          (holder.childElementCount !== 1 || holder.textContent.trim())) return;
      if (holder.tagName === 'P' && holder.textContent.trim()) return;
      if (holder.tagName === 'P') {
        holder.classList.add('blog-figure-holder');
        var caption = holder.nextElementSibling;
        if (caption && caption.matches('p') && captionPattern.test(caption.textContent.trim())) {
          caption.classList.add('blog-figure-caption');
        }
      }
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'blog-figure-button';
      button.setAttribute('aria-haspopup', 'dialog');
      var text = document.createElement('span');
      text.textContent = '\u70b9\u5f00\u770b\u56fe';
      button.setAttribute('aria-label', text.textContent + (img.alt ? '\uff1a' + img.alt : ''));
      img.before(button);
      button.append(img, text);
      button.addEventListener('click', function (event) {
        // Do not also open the theme's desktop gallery for the same tap.
        event.stopPropagation();
        var source = img.currentSrc || img.src;
        if (source) showFigure(source, img.alt || '', button);
      }, true);
    });
  });

  function showFigure(source, label, opener) {
    var dialog = document.createElement('dialog');
    dialog.className = 'blog-figure-dialog';
    dialog.setAttribute('aria-label', label || '\u8bba\u6587\u63d2\u56fe');
    var bar = document.createElement('div');
    bar.className = 'blog-figure-toolbar';
    var scale = document.createElement('button');
    scale.type = 'button';
    scale.textContent = '\u653e\u5927';
    scale.disabled = true;
    scale.setAttribute('aria-pressed', 'false');
    var original = document.createElement('a');
    original.href = source;
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    original.textContent = '\u67e5\u770b\u539f\u56fe';
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'blog-figure-close';
    close.textContent = '\u5173\u95ed';
    bar.append(scale, original, close);
    var surface = document.createElement('div');
    surface.className = 'blog-figure-surface';
    var image = document.createElement('img');
    image.alt = label;
    var status = document.createElement('div');
    status.className = 'blog-figure-status';
    status.setAttribute('role', 'status');
    status.textContent = '\u56fe\u7247\u52a0\u8f7d\u4e2d\u2026';
    surface.append(status, image);
    dialog.append(bar, surface);
    document.body.appendChild(dialog);
    var enlarged = false;
    function setScale(next) {
      enlarged = next;
      image.toggleAttribute('data-enlarged', enlarged);
      image.style.width = enlarged ? image.naturalWidth + 'px' : '';
      scale.textContent = enlarged ? '\u9002\u5e94\u5c4f\u5e55' : '\u653e\u5927';
      scale.setAttribute('aria-pressed', String(enlarged));
      scale.disabled = !enlarged && image.naturalWidth <= surface.clientWidth;
      surface.scrollTop = 0;
      surface.scrollLeft = 0;
    }
    image.addEventListener('load', function () { status.textContent = ''; setScale(false); });
    image.addEventListener('error', function () {
      status.textContent = '\u56fe\u7247\u52a0\u8f7d\u5931\u8d25\uff0c\u53ef\u70b9\u300c\u67e5\u770b\u539f\u56fe\u300d\u91cd\u8bd5\u3002';
    });
    scale.addEventListener('click', function () { setScale(!enlarged); });
    close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('close', function () {
      window.removeEventListener('resize', resize);
      dialog.remove();
      opener.focus({preventScroll: true});
    });
    function resize() {
      scale.disabled = !image.naturalWidth || !enlarged && image.naturalWidth <= surface.clientWidth;
    }
    dialog.showModal();
    close.focus();
    window.addEventListener('resize', resize);
    image.src = source;
  }
})();
