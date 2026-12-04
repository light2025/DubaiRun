/* Shared visitor chrome for the Dubai Fitness Challenge concepts.
 * - Register link in the sticky header (always visible, mobile included)
 * - Closing "See you soon" footer with a 30-day event calendar
 * - A pointer/touch "field" that particle scenes read every frame
 * Every page passes its own settings object (window.DFC_SETTINGS, declared in that page's <head>),
 * so tuning one page never changes another. Nothing here runs its own animation loop or scroll listener. */
(function () {
  'use strict';
  const DFC = (window.DFC = window.DFC || {});
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- header: Register ----------
  function mountRegister(S) {
    const header = document.querySelector('header');
    if (!header || header.querySelector('.dfc-reg')) return;
    const r = S.register || {};
    const slot = header.querySelector('[data-dfc-actions]') || header;
    const a = document.createElement('a');
    a.className = 'dfc-reg';
    a.href = r.href;
    a.textContent = r.label || 'Register';
    if (r.pending) {   // destination is the official updates page until 2027 registration opens
      a.setAttribute('aria-label', (r.label || 'Register') + ': ' + (r.note || 'official event updates'));
      a.title = r.note || '';
      a.dataset.pending = '';
    }
    if (r.newTab) { a.target = '_blank'; a.rel = 'noopener'; }
    a.dataset.cursor = r.cursor || 'Register';
    slot.prepend(a);
  }

  // ---------- footer: See you soon + 30-day calendar ----------
  function mountFooter(S) {
    const old = document.querySelector('body > footer');
    const C = S.calendar || {}, F = S.footer || {};
    const events = (C.events || []).filter(e => e && e.label);
    const days = C.days || 30;
    const pending = !events.some(e => Number.isInteger(e.day));
    const foot = document.createElement('footer');
    foot.className = 'dfc-foot';
    foot.setAttribute('aria-labelledby', 'dfc-foot-h');
    // month label only when the campaign has confirmed it (e.g. "November 2027")
    const offset = C.firstWeekday != null ? C.firstWeekday : null;
    let grid = '';
    if (offset != null) for (let i = 0; i < offset; i++) grid += '<li class="dfc-d dfc-pad" aria-hidden="true"></li>';
    for (let d = 1; d <= days; d++) {
      const here = events.filter(e => e.day === d);
      grid += `<li class="dfc-d${here.length ? ' dfc-has' : ''}"><span class="dfc-n">${d}</span>` +
        here.map(e => `<button type="button" class="dfc-mark" data-ev="${esc(e.id)}" style="--c:${esc(e.color)}" aria-label="${esc(e.label)}, ${esc(C.monthLabel ? d + ' ' + C.monthLabel : 'day ' + d)}">${esc(e.short || e.label)}</button>`).join('') +
        '</li>';
    }
    foot.innerHTML = `
      <div class="dfc-in">
        <div class="dfc-head">
          <h2 id="dfc-foot-h">${esc(F.title || 'See you soon')}</h2>
          <p>${esc(F.line || '')}</p>
        </div>
        <section class="dfc-cal" aria-labelledby="dfc-cal-h">
          <div class="dfc-cal-top">
            <h3 id="dfc-cal-h">${esc(C.title || '30 days')}${C.monthLabel ? ' · ' + esc(C.monthLabel) : ''}</h3>
            ${pending ? `<span class="dfc-badge">${esc(C.pendingLabel || 'Dates pending')}</span>` : ''}
          </div>
          <ul class="dfc-ev" aria-label="Events">
            ${events.map(e => `<li><button type="button" class="dfc-chip" data-ev="${esc(e.id)}" style="--c:${esc(e.color)}" aria-pressed="false" aria-controls="dfc-detail"><i aria-hidden="true"></i>${esc(e.label)}<span>${Number.isInteger(e.day) ? esc(C.monthLabel ? e.day + ' ' + C.monthLabel : 'Day ' + e.day) : esc(C.tbcLabel || 'Date TBC')}</span></button></li>`).join('')}
          </ul>
          <ol class="dfc-grid${pending ? ' dfc-pending' : ''}" aria-label="${esc(days)} days${pending ? ', event dates pending' : ''}">${grid}</ol>
          <div class="dfc-detail" id="dfc-detail" aria-live="polite">${esc(C.hint || 'Choose an event to see where and when.')}</div>
        </section>
        <div class="dfc-meta"><span>${esc(F.disclaimer || '')}</span><a href="${esc(F.officialHref || 'https://www.dubaifitnesschallenge.com/en/')}">${esc(F.officialLabel || 'Official site')} <span aria-hidden="true">→</span></a></div>
      </div>`;
    if (old) {   // a page can keep a brand moment from its own footer (e.g. the big wordmark) with data-dfc-keep
      old.querySelectorAll('[data-dfc-keep]').forEach(n => foot.append(n));
      old.replaceWith(foot);
    } else document.body.append(foot);

    const detail = foot.querySelector('#dfc-detail');
    const all = [...foot.querySelectorAll('[data-ev]')];
    function select(id) {
      const e = events.find(x => x.id === id);
      const on = e && !foot.querySelector(`.dfc-chip[data-ev="${CSS.escape(id)}"][aria-pressed="true"]`);
      all.forEach(b => { const me = on && b.dataset.ev === id; b.classList.toggle('on', me); if (b.classList.contains('dfc-chip')) b.setAttribute('aria-pressed', me ? 'true' : 'false'); });
      foot.querySelector('.dfc-grid').classList.toggle('dfc-focus', !!on);
      if (!on) { detail.textContent = C.hint || ''; return; }
      const when = Number.isInteger(e.day) ? (C.monthLabel ? e.day + ' ' + C.monthLabel : 'Day ' + e.day) : (C.tbcText || 'Date to be confirmed');
      detail.innerHTML = `<b style="--c:${esc(e.color)}">${esc(e.label)}</b><span>${esc(when)}${e.venue ? ' · ' + esc(e.venue) : ''}</span>` +
        (e.href ? `<a href="${esc(e.href)}">${esc(e.linkLabel || 'Event page')} <span aria-hidden="true">→</span></a>` : '');
    }
    all.forEach(b => b.addEventListener('click', () => select(b.dataset.ev)));
  }

  // ---------- pointer / touch field for particle scenes ----------
  // Reports where the pointer is (CSS px, viewport space), the influence radius in CSS px, and an eased 0..1 amount.
  // Desktop: moving over empty canvas space eases in; leaving or stopping eases out (slower).
  // Touch: a single-finger, mostly horizontal drag that starts on empty canvas space; vertical pans and pinch stay native.
  DFC.pointerField = function (canvas, P, opts) {
    P = Object.assign({ radiusDesktop: 150, radiusMobile: 85, responseMs: 170, releaseMs: 430, stopMs: 160, touch: true, reducedScale: .25 }, P || {});
    opts = opts || {};
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const isEmpty = opts.isEmpty || (t => t === canvas);
    let x = -1e4, y = -1e4, sx = x, sy = y, inside = false, lastMove = 0, amount = 0;
    let touchId = null, tx0 = 0, ty0 = 0, engaged = false, touches = 0;
    const now = () => performance.now();
    canvas.style.touchAction = 'pan-y pinch-zoom';   // horizontal drags reach us; vertical scroll and pinch stay native

    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') {
        if (e.pointerId !== touchId) return;
        const dx = e.clientX - tx0, dy = e.clientY - ty0;
        if (!engaged) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { touchId = null; return; }   // a scroll: let it go
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) { engaged = true; sx = x = e.clientX; sy = y = e.clientY; }
        }
        if (engaged) { x = e.clientX; y = e.clientY; lastMove = now(); inside = true; }
        return;
      }
      const was = inside;
      inside = isEmpty(e.target);
      x = e.clientX; y = e.clientY;
      if (inside && !was && amount < .02) { sx = x; sy = y; }   // fresh entry: start where the pointer is
      if (inside) lastMove = now();
    }, { passive: true });
    addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !P.touch) return;
      touches++;
      if (touches > 1 || !e.isPrimary || !isEmpty(e.target)) { release(); return; }   // second finger = pinch
      touchId = e.pointerId; tx0 = e.clientX; ty0 = e.clientY; engaged = false;
    }, { passive: true });
    const end = e => { if (e.pointerType === 'touch') { touches = Math.max(0, touches - 1); if (e.pointerId === touchId) release(); } };
    addEventListener('pointerup', end, { passive: true });
    addEventListener('pointercancel', end, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { inside = false; });
    addEventListener('blur', release);
    addEventListener('pagehide', release);
    addEventListener('hashchange', release);
    document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href]')) release(); });

    function release() { inside = false; engaged = false; touchId = null; }
    const radius = () => (innerWidth < 900 || matchMedia('(pointer: coarse)').matches ? P.radiusMobile : P.radiusDesktop);
    return {
      settings: P,
      release,
      update(dt) {   // dt in seconds; time-based damping so it behaves the same at 60 and 120 Hz
        const live = inside && (engaged || now() - lastMove < P.stopMs);
        const target = live ? (reduce.matches ? P.reducedScale : 1) : 0;
        const tau = (target > amount ? P.responseMs : P.releaseMs) / 3000;   // ~95 % of the way in responseMs / releaseMs
        amount += (target - amount) * (1 - Math.exp(-dt / Math.max(tau, 1e-3)));
        if (amount < 1e-3 && !live) amount = 0;
        const k = 1 - Math.exp(-dt / .045);   // the influence centre follows the pointer closely, without jitter
        sx += (x - sx) * k; sy += (y - sy) * k;
        return { amount, x: sx, y: sy, r: radius() };
      },
    };
  };

  // ---------- boot ----------
  function boot() {
    const S = window.DFC_SETTINGS;
    if (!S) return;
    const th = S.theme || {};
    const root = document.documentElement.style;
    for (const k in th) root.setProperty('--dfc-' + k, th[k]);
    mountRegister(S);
    mountFooter(S);
    // the footer changes the page height: re-measure scroll-linked animations once
    if (window.ScrollTrigger) requestAnimationFrame(() => window.ScrollTrigger.refresh());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
