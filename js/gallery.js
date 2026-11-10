/**
 * Manam Elders Home – Gallery
 * ────────────────────────────────────────────────────────────────
 * Features:
 *   • 3-D fan carousel with prev/next navigation
 *   • Clickable thumbnail strip (auto-generated)
 *   • Dot indicators
 *   • Full-screen Lightbox with keyboard & swipe support
 *   • Auto-play (pauses on hover / when lightbox is open)
 *   • Supports both <img> and <video> slides
 *
 * To add images/videos:
 *   1. Copy files to  assets/gallery/
 *   2. Add a new <div class="gallery-slide"> block in index.html
 *      following the pattern in the HTML comments.
 * ────────────────────────────────────────────────────────────────
 */
(function () {
    'use strict';

    /* ── helpers ── */
    const $  = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    /* ── DOM refs ── */
    const track      = $('#galleryTrack');
    const dotsWrap   = $('#galleryDots');
    const thumbsWrap = $('#galleryThumbs');
    const prevBtn    = $('#galleryPrev');
    const nextBtn    = $('#galleryNext');
    const lightbox   = $('#lightbox');
    const lbMedia    = $('#lightboxMedia');
    const lbCaption  = $('#lightboxCaption');
    const lbCounter  = $('#lightboxCounter');
    const lbClose    = $('#lightboxClose');
    const lbPrev     = $('#lbPrev');
    const lbNext     = $('#lbNext');

    if (!track) return;   // no gallery on page

    const slides    = $$('.gallery-slide', track);
    const total     = slides.length;
    let   current   = 0;
    let   autoTimer = null;
    const AUTO_MS   = 4000;

    /* ─────────────────────────────────────────────
       CAROUSEL
    ───────────────────────────────────────────── */

    function positionSlides(idx) {
        slides.forEach((slide, i) => {
            const rel = ((i - idx) % total + total) % total;
            // map rel to -2 … +2 range
            let pos = rel;
            if (rel > Math.floor(total / 2)) pos = rel - total;
            if (pos < -2) pos = -2;
            if (pos >  2) pos =  2;
            slide.setAttribute('data-pos', pos);
            slide.classList.toggle('active', pos === 0);
        });
        updateDots(idx);
        updateThumbs(idx);
    }

    function goTo(idx) {
        current = ((idx % total) + total) % total;
        positionSlides(current);
    }

    function goNext() { goTo(current + 1); }
    function goPrev() { goTo(current - 1); }

    /* ── auto-play ── */
    function startAuto() {
        stopAuto();
        autoTimer = setInterval(goNext, AUTO_MS);
    }
    function stopAuto() {
        clearInterval(autoTimer);
        autoTimer = null;
    }

    /* ── event listeners ── */
    nextBtn.addEventListener('click', () => { goNext(); startAuto(); });
    prevBtn.addEventListener('click', () => { goPrev(); startAuto(); });

    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);

    /* Click on a side slide → navigate to it */
    slides.forEach((slide, i) => {
        slide.addEventListener('click', () => {
            const pos = parseInt(slide.getAttribute('data-pos') || '0');
            if (pos === 0) {
                openLightbox(i);        // centre slide → open lightbox
            } else {
                goTo(i);
                startAuto();
            }
        });
    });

    /* ─────────────────────────────────────────────
       DOTS
    ───────────────────────────────────────────── */

    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'gallery-dot';
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => { goTo(i); startAuto(); });
        dotsWrap.appendChild(dot);
    });

    function updateDots(idx) {
        $$('.gallery-dot', dotsWrap).forEach((d, i) => {
            d.classList.toggle('active', i === idx);
        });
    }

    /* ─────────────────────────────────────────────
       THUMBNAIL STRIP
    ───────────────────────────────────────────── */

    slides.forEach((slide, i) => {
        const thumb   = document.createElement('div');
        thumb.className = 'gallery-thumb';
        thumb.setAttribute('role', 'button');
        thumb.setAttribute('tabindex', '0');
        thumb.setAttribute('aria-label', `Go to slide ${i + 1}`);

        const type = slide.dataset.type || 'image';

        if (type === 'video') {
            const srcEl = $('video', slide);
            const v = document.createElement('video');
            if (srcEl) v.src = srcEl.src;
            v.muted = true;
            v.preload = 'metadata';
            v.setAttribute('aria-hidden', 'true');
            thumb.appendChild(v);
        } else {
            const srcEl = $('img', slide);
            const img = document.createElement('img');
            if (srcEl) { img.src = srcEl.src; img.alt = srcEl.alt || ''; }
            img.loading = 'lazy';
            thumb.appendChild(img);
        }

        thumb.addEventListener('click', () => { goTo(i); startAuto(); });
        thumb.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { goTo(i); startAuto(); }
        });

        thumbsWrap.appendChild(thumb);
    });

    function updateThumbs(idx) {
        $$('.gallery-thumb', thumbsWrap).forEach((t, i) => {
            t.classList.toggle('active', i === idx);
        });
    }

    /* ─────────────────────────────────────────────
       LIGHTBOX
    ───────────────────────────────────────────── */

    let lbIndex = 0;

    function openLightbox(idx) {
        stopAuto();
        lbIndex = idx;
        renderLightbox();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        // pause any playing video inside lightbox
        const vid = $('video', lbMedia);
        if (vid) vid.pause();
        lbMedia.innerHTML = '';
        startAuto();
    }

    function renderLightbox() {
        // pause any playing video
        const oldVid = $('video', lbMedia);
        if (oldVid) oldVid.pause();
        lbMedia.innerHTML = '';

        const slide = slides[lbIndex];
        const type  = slide.dataset.type || 'image';
        const cap   = slide.dataset.caption || '';

        if (type === 'video') {
            const srcEl = $('video', slide);
            const v = document.createElement('video');
            if (srcEl) v.src = srcEl.src;
            v.controls = true;
            v.autoplay = true;
            v.style.maxWidth = '90vw';
            v.style.maxHeight = '78vh';
            v.style.borderRadius = '12px';
            lbMedia.appendChild(v);
        } else {
            const srcEl = $('img', slide);
            const img = document.createElement('img');
            if (srcEl) { img.src = srcEl.src; img.alt = srcEl.alt || cap; }
            img.style.maxWidth  = '90vw';
            img.style.maxHeight = '78vh';
            img.style.objectFit = 'contain';
            img.style.borderRadius = '12px';
            lbMedia.appendChild(img);
        }

        lbCaption.textContent = cap;
        lbCounter.textContent = `${lbIndex + 1} / ${total}`;
    }

    function lbGoNext() { lbIndex = (lbIndex + 1) % total; renderLightbox(); }
    function lbGoPrev() { lbIndex = (lbIndex - 1 + total) % total; renderLightbox(); }

    lbClose.addEventListener('click', closeLightbox);
    lbNext.addEventListener('click', lbGoNext);
    lbPrev.addEventListener('click', lbGoPrev);

    /* Click backdrop to close */
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    /* Keyboard */
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'ArrowRight') lbGoNext();
        if (e.key === 'ArrowLeft')  lbGoPrev();
        if (e.key === 'Escape')     closeLightbox();
    });

    /* Touch / swipe on carousel */
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) { dx < 0 ? goNext() : goPrev(); startAuto(); }
    });

    /* Touch / swipe on lightbox */
    let lbTouchX = 0;
    lightbox.addEventListener('touchstart', (e) => { lbTouchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - lbTouchX;
        if (Math.abs(dx) > 50) { dx < 0 ? lbGoNext() : lbGoPrev(); }
    });

    /* ── init ── */
    positionSlides(0);
    startAuto();

})();
