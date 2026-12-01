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
