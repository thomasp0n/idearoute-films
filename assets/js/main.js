/* =========================================================
   IdeaRoute Films — interactions & motion
   Libraries: Lenis (smooth scroll), GSAP + ScrollTrigger + SplitText
   Everything degrades: no JS shows a complete static page,
   reduced-motion turns off smoothing, loader and scrubbed effects.
   ========================================================= */
(() => {
  'use strict';

  const D = window.IRF;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const thumb = (id, q = 'maxresdefault') => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${q}.jpg`;
  const pad2 = n => String(n).padStart(2, '0');

  if (hasGsap) gsap.registerPlugin(ScrollTrigger, ...(window.SplitText ? [SplitText] : []));

  /* ---------------- Smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const lock = on => {
    document.body.classList.toggle('is-locked', on);
    if (lenis) on ? lenis.stop() : lenis.start();
  };
  const scrollTo = (target, offset = 0) => {
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else (typeof target === 'string' ? $(target) : target)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------------- Clock (Colombo) ---------------- */
  const clock = $('#clock');
  const tick = () => {
    try {
      clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit' }).format(new Date());
    } catch (e) { clock.textContent = ''; }
  };
  tick(); setInterval(tick, 15000);
  $('#year').textContent = new Date().getFullYear();

  /* ---------------- Clients marquee ---------------- */
  const logo = entry => {
    const [name, boost] = entry.split(':');
    const s = boost ? ` style="--s:${+boost || 1}"` : '';
    return `<div class="marquee__item"${s}><img src="assets/partners/${esc(name)}.webp" alt="${esc(name.replace(/-/g, ' '))}" loading="lazy" decoding="async"></div>`;
  };
  const half = Math.ceil(D.partners.length / 2);
  const rowA = D.partners.slice(0, half), rowB = D.partners.slice(half);
  // each track holds the row twice so it can loop seamlessly
  $('#marqueeA').innerHTML = [...rowA, ...rowA].map(logo).join('');
  $('#marqueeB').innerHTML = [...rowB, ...rowB].map(logo).join('');
  $$('#marqueeA .marquee__item:nth-child(n+' + (rowA.length + 1) + '), #marqueeB .marquee__item:nth-child(n+' + (rowB.length + 1) + ')')
    .forEach(el => el.setAttribute('aria-hidden', 'true'));
  $('#clientCount').textContent = `${D.partners.length} brands`;
  $('#brandFigure').dataset.count = D.partners.length;

  /* ---------------- Work index: one collapsible group per category ---------------- */
  const groupsEl = $('#workGroups');
  const cats = D.categories;
  const order = ['tvc', 'music', 'corporate', 'reel'].filter(k => D.work.some(w => w.cat === k));
  $('#workCount').textContent = `(${pad2(D.work.length)})`;

  const itemHTML = (w, i) => `
    <li class="item" data-cat="${esc(w.cat)}">
      <button class="item__btn" data-play="${esc(w.id)}" data-title="${esc(w.title)}" data-client="${esc(w.client)}">
        <span class="item__thumb"><img src="${thumb(w.id)}" alt="" loading="lazy" decoding="async" data-id="${esc(w.id)}"></span>
        <span class="item__index mono">${pad2(i + 1)}</span>
        <span class="item__title">${esc(w.title)}</span>
        <span class="item__client">${esc(w.client)}</span>
        <span class="item__cat mono">${esc(cats[w.cat])}</span>
        <span class="item__arrow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>
      </button>
    </li>`;

  groupsEl.innerHTML = order.map((k, gi) => {
    const films = D.work.filter(w => w.cat === k);
    const peek = [...films.filter(w => w.featured), ...films].slice(0, 3);
    return `
    <div class="wgroup" data-cat="${k}">
      <button class="wgroup__head" aria-expanded="false" aria-controls="wg-${k}">
        <span class="wgroup__num mono">${pad2(gi + 1)}</span>
        <span class="wgroup__title">${esc(cats[k])}</span>
        <span class="wgroup__peek" aria-hidden="true">${peek.map(w => `<img src="${thumb(w.id, 'mqdefault')}" alt="" loading="lazy" decoding="async">`).join('')}</span>
        <span class="wgroup__count mono">${pad2(films.length)} ${films.length === 1 ? 'film' : 'films'}</span>
        <span class="wgroup__btn"><span class="wgroup__btn-label">View</span><span class="wgroup__plus" aria-hidden="true"></span></span>
      </button>
      <div class="wgroup__body" id="wg-${k}" role="region" aria-label="${esc(cats[k])}"><div>
        <ol class="work__list" data-view="list">${films.map(itemHTML).join('')}</ol>
      </div></div>
    </div>`;
  }).join('');

  // maxres thumbnails don't exist for every video — fall back to hq
  const fallback = img => img.addEventListener('error', () => {
    if (!img.dataset.fb) { img.dataset.fb = 1; img.src = thumb(img.dataset.id, 'hqdefault'); }
  });
  $$('.item__thumb img', groupsEl).forEach(fallback);

  const refreshLater = () => { if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 800); };

  // open one category at a time; clicking an open one closes it
  const openGroup = (cat, force) => {
    $$('.wgroup', groupsEl).forEach(g => {
      const on = g.dataset.cat === cat && (force || !g.classList.contains('is-open'));
      const was = g.classList.contains('is-open');
      // a group closing because another one opens collapses instantly, so the scroll lands right
      const body = $('.wgroup__body', g);
      if (was && !on && g.dataset.cat !== cat) { body.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { body.style.transition = ''; })); }
      g.classList.toggle('is-open', on);
      $('.wgroup__head', g).setAttribute('aria-expanded', on);
      $('.wgroup__btn-label', g).textContent = on ? 'Close' : 'View';
      if (on && !was && hasGsap && !reduce) {
        gsap.fromTo($$('.item', g), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .045, delay: .15, ease: 'expo.out', clearProps: 'transform,opacity' });
      }
    });
    hidePreview();
    refreshLater();
  };
  groupsEl.addEventListener('click', e => {
    const head = e.target.closest('.wgroup__head');
    if (!head) return;
    const g = head.parentElement;
    const opening = !g.classList.contains('is-open');
    openGroup(g.dataset.cat);
    // keep the opened header in view after the previous group collapses
    if (opening) setTimeout(() => scrollTo(g, -90), 60);
  });

  $$('.view-toggle button').forEach(b => b.addEventListener('click', () => {
    $$('.view-toggle button').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
    $$('.work__list', groupsEl).forEach(l => { l.dataset.view = b.dataset.view; });
    hidePreview();
    refreshLater();
  }));

  /* ---------------- Services ---------------- */
  $('#servicesList').innerHTML = D.services.map((s, i) => `
    <li class="svc${s.tag ? ' svc--ai' : ''}">
      <button class="svc__head" aria-expanded="false" aria-controls="svc-${i}">
        <span class="svc__num mono">${pad2(i + 1)}</span>
        <span class="svc__title">${esc(s.title)}${s.tag ? `<span class="svc__tag">${esc(s.tag)}</span>` : ''}</span>
        <span class="svc__plus" aria-hidden="true"></span>
      </button>
      <div class="svc__body" id="svc-${i}"><div><div class="svc__inner">
        <div class="svc__copy"><p>${esc(s.text)}</p>${s.points ? `<ul>${s.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
        ${s.filter ? `<a href="#work" class="link-arrow" data-filter-link="${esc(s.filter)}">See related work <span>→</span></a>` : `<a href="#contact" class="link-arrow">Ask about this <span>→</span></a>`}
      </div></div></div>
    </li>`).join('');

  $('#servicesList').addEventListener('click', e => {
    const head = e.target.closest('.svc__head');
    if (head) {
      const li = head.parentElement, open = !li.classList.contains('is-open');
      $$('.svc.is-open').forEach(x => { x.classList.remove('is-open'); $('.svc__head', x).setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('is-open', open); head.setAttribute('aria-expanded', open);
      if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 750);
    }
    const fl = e.target.closest('[data-filter-link]');
    if (fl) { e.preventDefault(); const g = $(`.wgroup[data-cat="${fl.dataset.filterLink}"]`); openGroup(fl.dataset.filterLink, true); setTimeout(() => scrollTo(g || '#work', -90), 60); }
  });

  /* ---------------- Player ---------------- */
  const player = $('#player'), frame = $('#playerFrame');
  let current = null, lastFocus = null;
  // next / previous stay inside the current film's category
  const playable = () => {
    const cat = (D.work.find(w => w.id === current) || {}).cat;
    const same = D.work.filter(w => w.cat === cat).map(w => w.id);
    return same.length > 1 ? same : D.work.map(w => w.id);
  };
  const openPlayer = (id, start = 0) => {
    const w = D.work.find(x => x.id === id) || { id, title: 'Showreel', client: 'IdeaRoute Films' };
    current = id;
    $('#playerTitle').textContent = w.title;
    $('#playerClient').textContent = w.client;
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1${start ? `&start=${start}` : ''}" title="${esc(w.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    if (player.hidden) {
      lastFocus = document.activeElement;
      player.hidden = false; player.classList.remove('is-in'); void player.offsetWidth; player.classList.add('is-in');
      lock(true); hidePreview(); heroVideo?.pause();
      $('#playerClose').focus();
    }
  };
  const step = dir => {
    const ids = playable(); const i = ids.indexOf(current);
    openPlayer(ids[(i + dir + ids.length) % ids.length]);
  };
  const closePlayer = () => {
    if (player.hidden) return;
    frame.innerHTML = ''; player.hidden = true; lock(false); heroVideo?.play().catch(() => {});
    lastFocus?.focus?.();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-play]');
    if (t) { e.preventDefault(); openPlayer(t.dataset.play, +t.dataset.start || 0); }
  });
  $('#playerClose').addEventListener('click', closePlayer);
  $('#playerPrev').addEventListener('click', () => step(-1));
  $('#playerNext').addEventListener('click', () => step(1));
  player.addEventListener('click', e => { if (e.target === player || e.target === frame) closePlayer(); });
  document.addEventListener('keydown', e => {
    if (player.hidden) { if (e.key === 'Escape' && menu.classList.contains('is-open')) toggleMenu(false); return; }
    if (e.key === 'Escape') closePlayer();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = $$('button, iframe', player); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------- Menu ---------------- */
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  const toggleMenu = open => {
    open = open ?? !menu.classList.contains('is-open');
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800); }
    document.documentElement.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    $('.menu-btn__label', menuBtn).textContent = open ? 'Close' : 'Menu';
    lock(open);
  };
  menuBtn.addEventListener('click', () => toggleMenu());

  /* ---------------- Anchor links ---------------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-filter-link')) return;
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    const go = () => scrollTo(target);
    if (menu.classList.contains('is-open')) { toggleMenu(false); setTimeout(go, 450); } else go();
  });

  /* ---------------- Header: hide on scroll down, progress ---------------- */
  const header = $('#header'), progress = $('#progress'), whatsapp = $('.whatsapp');
  let lastY = 0;
  const onScroll = y => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    const hide = y > lastY && y > innerHeight * .6 && !menu.classList.contains('is-open');
    header.classList.toggle('is-hidden', hide);
    whatsapp.classList.toggle('is-on', y > innerHeight * .6);
    lastY = y;
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll));
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------------- Hero video ---------------- */
  const heroVideo = $('#heroVideo');
  if (reduce && heroVideo) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }

  /* ---------------- Cursor + work preview ---------------- */
  const cursor = $('#cursor'), preview = $('#preview'), previewImg = $('#previewImg');
  function hidePreview() { preview?.classList.remove('is-on'); }
  if (fine && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const m = { x: innerWidth / 2, y: innerHeight / 2 }, c = { ...m }, p = { ...m };
    let vx = 0;
    addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
    const loop = () => {
      c.x += (m.x - c.x) * .35; c.y += (m.y - c.y) * .35;
      const nx = p.x + (m.x - p.x) * .12; vx = nx - p.x; p.x = nx; p.y += (m.y - p.y) * .12;
      cursor.style.transform = `translate3d(${c.x}px,${c.y}px,0)`;
      preview.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotate(${Math.max(-12, Math.min(12, vx * .5))}deg)`;
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener('pointerover', e => {
      const play = e.target.closest('[data-play]');
      const link = e.target.closest('a, button, .marquee__item');
      cursor.classList.toggle('is-play', !!play);
      cursor.classList.toggle('is-link', !!link && !play);
      const row = e.target.closest('.work__list[data-view="list"] .item__btn');
      if (row) {
        const src = $('.item__thumb img', row).currentSrc || $('.item__thumb img', row).src;
        if (previewImg.getAttribute('src') !== src) previewImg.src = src;
        preview.classList.add('is-on');
      } else hidePreview();
    });
  }

  /* ---------------- Magnetic buttons ---------------- */
  if (fine && !reduce && hasGsap) {
    $$('.magnetic').forEach(el => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .3); yTo((e.clientY - r.top - r.height / 2) * .3);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------------- Marquee motion (reacts to scroll speed) ---------------- */
  const marquees = $$('.marquee').map(m => ({ el: $('.marquee__track', m), dir: +m.dataset.dir, x: 0 }));
  let boost = 0, scrollDir = 1;
  if (lenis) lenis.on('scroll', e => { boost = Math.min(Math.abs(e.velocity) * .6, 24); if (e.direction) scrollDir = e.direction; });
  const runMarquee = () => {
    marquees.forEach(m => {
      const w = m.el.scrollWidth / 2;
      if (!w) return;
      m.x -= (0.5 + boost) * m.dir * scrollDir;
      if (m.x <= -w) m.x += w;
      if (m.x > 0) m.x -= w;
      m.el.style.transform = `translate3d(${m.x}px,0,0)`;
    });
    boost *= .92;
    requestAnimationFrame(runMarquee);
  };
  if (!reduce) requestAnimationFrame(runMarquee);

  /* ---------------- Orbit: 3D carousel of films ----------------
     Cards sit on a spiral around the heading. Scrolling through the
     (sticky) section turns the ring and flies the camera through it.
     Positions are computed per frame so every card faces the viewer. */
  const orbit = $('#orbit'), ring = $('#orbitRing'), oCenter = $('#orbitCenter');
  if (orbit && ring) {
    const small = innerWidth < 700;
    // one card per film; the cards nearest the camera play their own YouTube video, muted
    const films = D.work.filter(w => w.cat !== 'reel');
    const picks = [...films.filter(w => w.featured), ...films.filter(w => !w.featured)].slice(0, small ? 9 : 15);
    const MAX_LIVE = small ? 4 : 8;   // YouTube players running at once
    ring.innerHTML = picks.map(w => `
      <div class="ocard" role="button" tabindex="0" data-play="${esc(w.id)}" data-title="${esc(w.title)}" data-client="${esc(w.client)}" aria-label="Play ${esc(w.title)}">
        <span class="ocard__media"><img src="${thumb(w.id)}" alt="" loading="lazy" decoding="async" data-id="${esc(w.id)}"><span class="ocard__yt"></span></span>
        <span class="ocard__cap"><span>${esc(w.title)}</span><span>${esc(w.client.split(/ ft\.| x | feat\./)[0])}</span></span>
      </div>`).join('');
    $$('img', ring).forEach(fallback);
    ring.addEventListener('keydown', e => {
      const c = e.target.closest('.ocard');
      if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.click(); }
    });
    // muted, looping, no controls; scaled up slightly so YouTube's title and logo sit outside the card
    const YT = 'https://www.youtube-nocookie.com';
    const ytSrc = id => `${YT}/embed/${encodeURIComponent(id)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(id)}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&start=8&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    const blocked = new Set();   // films whose owners don't allow playback on other sites
    // YouTube's player reports its state by postMessage: fade the video in only once it is really
    // playing, and fall back to the thumbnail for films that can't be embedded
    addEventListener('message', e => {
      if (e.origin !== YT || typeof e.data !== 'string') return;
      let m; try { m = JSON.parse(e.data); } catch (err) { return; }
      const el = els.find(c => c._yt && c._yt.contentWindow === e.source);
      if (!el) return;
      if (m.event === 'onError') { blocked.add(el.dataset.play); goStill(el); return; }
      const state = m.info && m.info.playerState;
      if (state === undefined) return;
      // YouTube flashes its own play/pause icon on every state change and can't be styled from here:
      // show the video only while it plays steadily, and wait out the icon after each (re)start
      const box = $('.ocard__yt', el);
      clearTimeout(el._fade);
      if (state === 1) el._fade = setTimeout(() => box.classList.add('is-on'), 650);
      else box.classList.remove('is-on');
    });
    const goLive = el => {
      if (el._yt || blocked.has(el.dataset.play)) return;
      const box = $('.ocard__yt', el);
      const f = document.createElement('iframe');
      f.src = ytSrc(el.dataset.play);
      f.title = ''; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      // fade in after YouTube has started playing, so its loading screen is never seen
      f.addEventListener('load', () => {
        const say = msg => f.contentWindow && f.contentWindow.postMessage(JSON.stringify(msg), YT);
        say({ event: 'listening', id: el.dataset.play, channel: 'widget' });
        say({ event: 'command', func: 'mute', args: [] });
        say({ event: 'command', func: 'playVideo', args: [] });
      });
      box.appendChild(f); el._yt = f;
    };
    const goStill = el => {
      if (!el._yt) return;
      const box = $('.ocard__yt', el);
      box.classList.remove('is-on'); el._yt.remove(); el._yt = null;
    };
    const els = $$('.ocard', ring);
    const N = els.length;
    const nowEl = $('#orbitNow'), idxEl = $('#orbitIdx'), hud = $('.orbit__hud');

    let target = 0, p = 0, drift = 0, active = false, last = -1, scrambled = false;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const range = (v, a, b) => clamp((v - a) / (b - a));
    const measure = () => {
      const r = orbit.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - innerHeight));
    };

    const render = () => {
      const W = innerWidth, H = innerHeight;
      const cw = small ? Math.min(W * .5, 220) : Math.min(Math.max(W * .2, 240), 360);
      ring.style.setProperty('--cw', cw + 'px');
      // a flat ring at eye level: cards stay upright and face you, depth comes from distance;
      // scrolling turns the ring once, a slow drift keeps it alive when you stop
      const R = small ? W * .78 : Math.min(W * .6, 980);
      const rot = -p * Math.PI * 2 + drift;
      const camZ = -R * .56;                             // camera distance: front card comes forward, back ones recede
      const base = H * (small ? .17 : .13);              // ring sits a little below centre, under the heading
      const tilt = R * (small ? .14 : .1);              // looking slightly down on the ring
      let best = -1, bestC = -2;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + rot;
        const c = Math.cos(a);
        const x = Math.sin(a) * R;
        const z = c * R + camZ;
        const y = base - (1 - c) * tilt;
        const depth = (c + 1) / 2;
        const o = .1 + .9 * Math.pow(depth, 2.2);
        const el = els[i];
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px)`;
        el.style.opacity = o.toFixed(3);
        el.style.zIndex = Math.round(z + 2000);
        el.style.pointerEvents = o > .45 ? 'auto' : 'none';
        el.classList.toggle('is-front', c > .975);
        el._o = o;
        if (c > bestC) { bestC = c; best = i; }
      }
      // the most visible cards run their YouTube video; cards that turn away go back to the thumbnail
      if (active && !reduce) {
        const ranked = [...els].sort((a, b) => b._o - a._o);
        ranked.forEach((el, r) => {
          if (r < MAX_LIVE && el._o > .5) goLive(el);
          else if (el._o < .25 || r >= MAX_LIVE + 2) goStill(el);
        });
      }
      // heading: fades in as the section arrives and stays above the ring
      const ci = range(p, 0, .06) + (p <= 0 ? 1 : 0);
      oCenter.style.opacity = ci.toFixed(3);
      oCenter.style.transform = `translateZ(0) scale(${(.92 + ci * .08).toFixed(3)})`;
      oCenter.style.visibility = ci < .01 ? 'hidden' : 'visible';
      hud.style.opacity = '1';
      if (best !== last && best > -1) {
        last = best;
        nowEl.textContent = els[best].dataset.title;
        idxEl.textContent = `${pad2(best + 1)} / ${pad2(N)}`;
      }
      if (!scrambled && active) { scrambled = true; $$('[data-scramble]', orbit).forEach(scramble); }
    };

    const loopOrbit = () => {
      if (!active) return;
      p += (target - p) * .085;
      drift -= .0012;
      render();
      requestAnimationFrame(loopOrbit);
    };

    if (reduce) {
      orbit.classList.add('is-static'); p = .3; scrambled = true; render();
      oCenter.style.opacity = 1; oCenter.style.visibility = 'visible';
    } else {
      addEventListener('scroll', measure, { passive: true });
      if (lenis) lenis.on('scroll', measure);
      addEventListener('resize', () => { measure(); render(); });
      measure(); p = target; render();
      const orbitObserver = new IntersectionObserver(([en]) => {
        const was = active; active = en.isIntersecting;
        if (!active) els.forEach(goStill);
        if (active && !was) requestAnimationFrame(loopOrbit);
      }, { rootMargin: '200px 0px' });
      orbitObserver.observe(orbit);
    }
  }

  /* text scramble: letters shuffle and resolve left to right */
  function scramble(el) {
    const text = el.dataset.text || (el.dataset.text = el.textContent);
    const glyphs = '!<>-_/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const start = performance.now(), dur = 900 + text.length * 18;
    const stepS = now => {
      const k = Math.min(1, (now - start) / dur);
      const n = Math.floor(text.length * k);
      el.textContent = text.slice(0, n) + [...text.slice(n)].map(c => c === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0]).join('');
      if (k < 1) requestAnimationFrame(stepS); else el.textContent = text;
    };
    requestAnimationFrame(stepS);
  }

  /* ---------------- Sri Lanka case video: only plays while on screen ---------------- */
  const lankaVideo = $('#lankaVideo');
  if (lankaVideo && !reduce && 'IntersectionObserver' in window) {
    const lankaObserver = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { lankaVideo.preload = 'auto'; lankaVideo.play().catch(() => {}); } else lankaVideo.pause();
    }, { rootMargin: '150px 0px' });
    lankaObserver.observe(lankaVideo);
  }

  /* ---------------- Light section (studio) ---------------- */
  const studio = $('#studio');
  if (hasGsap) {
    ScrollTrigger.create({
      trigger: studio, start: 'top 55%', end: 'bottom 45%',
      onToggle: s => document.body.classList.toggle('is-light', s.isActive)
    });
  }

  /* ---------------- Count-up figures ---------------- */
  const countUp = el => {
    const end = +el.dataset.count;
    if (!hasGsap || reduce) { el.textContent = end; return; }
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  };
  if ('IntersectionObserver' in window) {
    const figObserver = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { countUp(en.target); figObserver.unobserve(en.target); }
    }), { threshold: .6 });
    $$('[data-count]').forEach(el => figObserver.observe(el));
  } else $$('[data-count]').forEach(el => { el.textContent = el.dataset.count; });

  /* ---------------- Scroll-driven motion ---------------- */
  const intro = () => {
    if (!hasGsap || reduce) return;

    // Hero: footage shrinks into a framed card as you leave it
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .fromTo('#heroMedia', { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(8% 4% 8% 4% round 24px)', ease: 'none' }, 0)
      .to('#heroVideo', { scale: 1.12, ease: 'none' }, 0)
      .to('.hero__content', { yPercent: -30, opacity: 0, ease: 'none' }, 0);

    // Intro statement: words light up as you read
    $$('.reveal-words').forEach(el => {
      el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
      gsap.to($$('.w', el), { opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });
    gsap.from('.intro .stripes i', { scaleX: 0, duration: 1.2, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.intro', start: 'top 75%' } });

    // Big headings rise in line by line
    if (window.SplitText) {
      $$('.reveal-lines, .giant, .contact__title').forEach(el => {
        // headings holding live content (e.g. the film counter) rise as one block, so nothing is duplicated
        if (el.querySelector('[id]')) {
          gsap.from(el, { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
          return;
        }
        const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'sl' });
        gsap.from(split.lines, { yPercent: 105, duration: 1.2, stagger: .08, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%' } });
      });
    }

    // Rows slide in
    gsap.utils.toArray('.wgroup, .svc').forEach(el => {
      gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
    });

    // Sri Lanka background parallax
    if (innerWidth > 820) gsap.fromTo('#lankaVideo', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.lanka', start: 'top bottom', end: 'center center', scrub: true } });

    // Footer wordmark drifts in
    gsap.from('.footer__word', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.footer__stripes i', { scaleX: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.footer__word', start: 'top 95%' } });
  };

  /* ---------------- Loader → hero reveal ---------------- */
  const loader = $('#loader');
  const heroIn = () => {
    if (!hasGsap || reduce) return;
    gsap.from('.hero__title .line > span', { yPercent: 110, duration: 1.4, stagger: .1, ease: 'expo.out' });
    gsap.from('.hero__kicker, .hero__foot', { y: 24, opacity: 0, duration: 1.2, stagger: .1, delay: .35, ease: 'expo.out' });
    gsap.from('.header', { yPercent: -100, duration: 1.2, delay: .3, ease: 'expo.out', clearProps: 'transform' });
  };
  const finish = () => { loader.classList.add('is-done'); lock(false); };

  let seen = false;
  try { seen = sessionStorage.getItem('irf-seen') === '1'; sessionStorage.setItem('irf-seen', '1'); } catch (e) {}

  if (!hasGsap || reduce || seen) {
    finish(); intro(); heroIn();
  } else {
    lock(true);
    /* Loader: the logo assembles itself, the eye opens and looks around,
       then the camera dives into the pupil and it opens like an iris. */
    const count = $('#loaderCount');
    const o = { v: 0 };
    const draw = $$('.lm-apex, .lm-base');
    draw.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.opacity = 0; });
    const pupil = $('.lm-pupil');
    // where the pupil sits on screen, for the iris and the zoom
    const pupilAt = () => { const r = pupil.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    gsap.set('.lm-eye', { scaleY: 0, transformOrigin: '50% 50%' });
    gsap.set('.lm-pupil', { scale: 0, transformOrigin: '50% 50%' });
    gsap.set('.lm-glow', { scale: .4, opacity: 0, transformOrigin: '50% 50%' });
    gsap.set(loader, { '--r': '0px' });
    gsap.set('.lb--l polygon', { xPercent: -110 });
    gsap.set('.lb--r polygon', { xPercent: 110 });
    const rays = gsap.to('.loader__rays', { rotate: 360, duration: 40, ease: 'none', repeat: -1 });

    const tl = gsap.timeline({ onComplete: () => { rays.kill(); finish(); } });
    tl.to(o, { v: 100, duration: 2.3, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(o.v)).padStart(3, '0'); } }, 0)
      // stripes fly in from both edges and lock into place
      .to('.lb--l polygon', { xPercent: 0, duration: 1.1, stagger: .09, ease: 'expo.out' }, 0.1)
      .to('.lb--r polygon', { xPercent: 0, duration: 1.1, stagger: .09, ease: 'expo.out' }, 0.1)
      // the triangle draws itself
      .set('.lm-apex', { opacity: 1 }, 0.45)
      .set('.lm-base', { opacity: 1 }, 0.55)
      .to('.lm-apex', { strokeDashoffset: 0, duration: .9, ease: 'power3.inOut' }, 0.45)
      .to('.lm-base', { strokeDashoffset: 0, duration: 1, ease: 'power3.inOut' }, 0.55)
      .to('.loader__rays', { opacity: 1, duration: 1.2 }, 0.6)
      // the eye opens, light swells behind it
      .to('.lm-eye', { scaleY: 1, duration: .55, ease: 'back.out(2)' }, 1.15)
      .to('.lm-pupil', { scale: 1, duration: .45, ease: 'back.out(3)' }, 1.35)
      .to('.lm-glow', { scale: 1, opacity: 1, duration: .9, ease: 'expo.out' }, 1.2)
      // it looks left, right, then blinks
      .to('.lm-pupil', { x: -58, duration: .28, ease: 'power2.inOut' }, 1.75)
      .to('.lm-pupil', { x: 58, duration: .36, ease: 'power2.inOut' }, 2.05)
      .to('.lm-pupil', { x: 0, duration: .26, ease: 'power2.inOut' }, 2.43)
      .to('.lm-eye', { scaleY: .08, duration: .09, ease: 'power2.in', yoyo: true, repeat: 1 }, 2.72)
      // exit: stripes leave, labels fade, camera dives into the pupil and the iris opens
      .to('.loader__count, .loader__word', { opacity: 0, duration: .3 }, 2.95)
      .to('.lb--l polygon', { xPercent: -110, duration: .8, stagger: .05, ease: 'expo.in' }, 2.95)
      .to('.lb--r polygon', { xPercent: 110, duration: .8, stagger: .05, ease: 'expo.in' }, 2.95)
      .add(() => {
        const p = pupilAt();
        loader.style.setProperty('--mx', p.x + 'px');
        loader.style.setProperty('--my', p.y + 'px');
        const lr = $('#loaderLogo').getBoundingClientRect();
        gsap.set('#loaderLogo', { transformOrigin: `${p.x - lr.left}px ${p.y - lr.top}px` });
      }, 3.1)
      .to('#loaderLogo', { scale: 14, duration: 1.1, ease: 'expo.in' }, 3.1)
      .to('.loader__rays', { scale: 2.5, opacity: 0, duration: 1.1, ease: 'expo.in' }, 3.1)
      .to(loader, { '--r': () => Math.hypot(innerWidth, innerHeight) + 'px', duration: 1.1, ease: 'expo.inOut' }, 3.75)
      .add(() => { intro(); heroIn(); }, 4.05);
  }

  addEventListener('load', () => hasGsap && ScrollTrigger.refresh());
})();
