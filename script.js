/**
 * animations.js — Full Animation Engine (ekizr.com style)
 * 1.  Page load fade + rise
 * 2.  Scroll progress bar
 * 3.  Custom cursor dot + lagging ring
 * 4.  Particle / constellation background
 * 5.  Typing effect        [data-typing="Word One|Word Two"]
 * 6.  Scroll reveal        (IntersectionObserver)
 * 7.  Magnetic hover       (buttons & nav links)
 * 8.  Ripple click effect
 * 9.  3-D tilt cards
 * 10. Smooth scroll + active nav highlight
 * 11. Interactive lift     (hover raise + shadow)
 * 12. Counter animation    [data-count="99"]
 * 13. Lazy image fade-in   [data-src="photo.jpg"]
 * 14. Lightbox overlay
 * 15. Certificate viewer page
 * 16. Page transition curtain
 */
(function () {
    'use strict';

    var RM     = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var HOVER  = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    var MOBILE = window.innerWidth < 768;
    var ENABLE_CUSTOM_CURSOR = false;
    var ENABLE_CURSOR_REACTIVE_MOTION = true;

    function q(s, p)   { return (p || document).querySelector(s); }
    function qa(s, p)  { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }
    function raf(f) { return requestAnimationFrame(f); }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       1. PAGE LOAD FADE (Smooth & Safe)
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (document.body) {
        document.body.style.opacity = '1';
    }
    window.addEventListener('pageshow', function () {
        if (document.body) {
            document.body.style.opacity = '1';
            document.body.style.transition = '';
        }
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       2. SCROLL PROGRESS BAR
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM) {
        var bar = document.createElement('div');
        bar.style.cssText =
            'position:fixed;top:0;left:0;height:3px;width:0%;z-index:99999;pointer-events:none;' +
            'background:linear-gradient(90deg,#4a5aa0,#8fa0e8);border-radius:0 2px 2px 0;' +
            'transition:width 60ms linear;';
        document.body.appendChild(bar);
        var _rid = null;
        window.addEventListener('scroll', function () {
            if (_rid) return;
            _rid = raf(function () {
                _rid = null;
                var s = document.documentElement.scrollTop;
                var h = document.documentElement.scrollHeight - window.innerHeight;
                bar.style.width = (h > 0 ? Math.round(s / h * 100) : 0) + '%';
            });
        }, { passive: true });
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       3. CUSTOM CURSOR — dot + lagging glowing ring
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (ENABLE_CUSTOM_CURSOR && !RM && HOVER && !MOBILE) {
        var dot  = document.createElement('div');
        var ring = document.createElement('div');
        dot.style.cssText =
            'position:fixed;pointer-events:none;width:8px;height:8px;border-radius:50%;' +
            'background:#00d2ff;box-shadow:0 0 10px #00d2ff, 0 0 20px #00d2ff;' +
            'transform:translate(-50%,-50%);z-index:99998;' +
            'top:0;left:0;opacity:0;transition:opacity 300ms ease,transform 150ms ease;';
        ring.style.cssText =
            'position:fixed;pointer-events:none;width:40px;height:40px;border-radius:50%;' +
            'border:1.5px solid rgba(0,210,255,.5);box-shadow:0 0 15px rgba(0,210,255,.2);' +
            'transform:translate(-50%,-50%);' +
            'z-index:99997;top:0;left:0;opacity:0;' +
            'transition:width 250ms ease,height 250ms ease,border-color 250ms ease,background 250ms ease,opacity 300ms ease;';
        document.body.appendChild(dot);
        document.body.appendChild(ring);

        var mx=0,my=0,rx=0,ry=0,crid=null;
        document.addEventListener('mousemove', function (e) {
            mx = e.clientX; my = e.clientY;
            dot.style.left = mx + 'px'; dot.style.top = my + 'px';
            dot.style.opacity = ring.style.opacity = '1';
            if (crid) return;
            (function loop() {
                crid = raf(function () {
                    crid = null;
                    rx += (mx - rx) * .15; ry += (my - ry) * .15;
                    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
                    if (Math.abs(mx - rx) > .4 || Math.abs(my - ry) > .4) loop();
                });
            })();
        });
        document.addEventListener('mouseleave', function () {
            dot.style.opacity = ring.style.opacity = '0';
        });
        var _hov = 'a,button,.btn,.project-card,.page-card,.feature-card,.focus-card,.neo-card,.polaroid-frame,.tab,.tech-tags span,input,textarea,.cert-zoomable,[role=button],.social-icon';
        document.addEventListener('mouseover', function (e) {
            if (!e.target.closest(_hov)) return;
            ring.style.width = ring.style.height = '60px';
            ring.style.borderColor = 'rgba(126,112,255,.8)';
            ring.style.background = 'rgba(0,210,255,.06)';
            dot.style.transform = 'translate(-50%,-50%) scale(2)';
            dot.style.background = '#7e70ff';
        });
        document.addEventListener('mouseout', function (e) {
            if (!e.target.closest(_hov)) return;
            ring.style.width = ring.style.height = '40px';
            ring.style.borderColor = 'rgba(0,210,255,.5)';
            ring.style.background = 'transparent';
            dot.style.transform = 'translate(-50%,-50%) scale(1)';
            dot.style.background = '#00d2ff';
        });
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       4. PARTICLE CONSTELLATION (WITH MOUSE INTERACTION)
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM && !MOBILE) {
        var hero = q('.portfolio-hero') || q('.hero') || q('.page-section') || q('.contact-section-simple') || q('.hero-section-simple');
        if (hero) {
            var cv = document.createElement('canvas');
            cv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:.65;';
            if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
            hero.insertBefore(cv, hero.firstChild);
            var ctx = cv.getContext('2d');
            var pts = [];
            var PCNT = 60;
            var mousePos = { x: -1000, y: -1000 };
            hero.addEventListener('mousemove', function(e) {
                var rect = hero.getBoundingClientRect();
                mousePos.x = e.clientX - rect.left;
                mousePos.y = e.clientY - rect.top;
            });
            hero.addEventListener('mouseleave', function() {
                mousePos.x = -1000; mousePos.y = -1000;
            });
            function presize() { cv.width = hero.offsetWidth; cv.height = hero.offsetHeight; }
            function mkpt() {
                return { x: Math.random() * cv.width, y: Math.random() * cv.height,
                         vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5,
                         r: Math.random() * 2 + 1, a: Math.random() * .6 + .2 };
            }
            presize();
            for (var _i = 0; _i < PCNT; _i++) pts.push(mkpt());
            window.addEventListener('resize', presize, { passive: true });
            (function draw() {
                raf(draw);
                ctx.clearRect(0, 0, cv.width, cv.height);
                pts.forEach(function (p) {
                    p.x += p.vx; p.y += p.vy;
                    if (p.x < 0) p.x = cv.width;  if (p.x > cv.width)  p.x = 0;
                    if (p.y < 0) p.y = cv.height; if (p.y > cv.height) p.y = 0;

                    // Mouse repulsion / connection glow
                    var mdx = p.x - mousePos.x, mdy = p.y - mousePos.y;
                    var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
                    if (mdist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mousePos.x, mousePos.y);
                        ctx.strokeStyle = 'rgba(0, 210, 255, ' + (0.4 * (1 - mdist / 120)) + ')';
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }

                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0, 210, 255,' + p.a + ')'; ctx.fill();
                });
                for (var a = 0; a < pts.length; a++) {
                    for (var b = a + 1; b < pts.length; b++) {
                        var ddx = pts[a].x - pts[b].x, ddy = pts[a].y - pts[b].y;
                        var dd  = Math.sqrt(ddx * ddx + ddy * ddy);
                        if (dd < 110) {
                            ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y);
                            ctx.strokeStyle = 'rgba(126,112,255,' + (.2 * (1 - dd / 110)) + ')';
                            ctx.lineWidth = .7; ctx.stroke();
                        }
                    }
                }
            })();
        }
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       5. TYPING EFFECT
       <span data-typing="Hello World|Web Dev"></span>
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    qa('[data-typing]').forEach(function (el) {
        var words  = el.getAttribute('data-typing').split('|');
        var speed  = parseInt(el.getAttribute('data-typing-speed') || '85', 10);
        var pause  = parseInt(el.getAttribute('data-typing-pause') || '1600', 10);
        var wi = 0, ci = 0, del = false;
        function tick() {
            var word = words[wi];
            ci = del ? ci - 1 : ci + 1;
            el.textContent = word.substring(0, ci) || '\u00A0';
            var next = del ? speed / 2 : speed;
            if (!del && ci === word.length) { next = pause; del = true; }
            else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; next = 380; }
            setTimeout(tick, next);
        }
        tick();
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       6. SCROLL REVEAL
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM) {
        var _sel = [
            'header','h1','h2','h3','h4','p','blockquote',
            '.hero-text','.hero-image','.hero-intro','.hero-actions',
            '.project-card','.page-card','.feature-card','.focus-card','.stat-card',
            '.neo-card','.polaroid-frame','.about-photo-wrapper','.education-card','.experience-card',
            '.project-detail-shell','.project-preview','.project-thumb',
            '.project-actions','.portfolio-tabs','.portfolio-showcase',
            '.tech-tags span','.btn','.tab','.detail-back',
            '.detail-actions-row','.cert-more-title','.page-title',
            'section > *','footer > *',
            '.about-content','.skills-list','.timeline-item','.timeline-card','.edu-summary-card','.exp-summary-card','.experience-card','.contact-form','.social-links'
        ].join(',');
        var _els = [];
        try { _els = qa(_sel); } catch (e) {}
        _els.forEach(function (el) {
            if (el.dataset.rv) return;
            el.dataset.rv = '1';
            
            // Check if element is already in or near top viewport on page load
            var rect = el.getBoundingClientRect();
            var isInViewport = rect.top < (window.innerHeight || document.documentElement.clientHeight) && rect.bottom > 0;

            if (isInViewport || el.closest('nav') || el.closest('.portfolio-tabs') || el.closest('.project-filter-bar') || el.closest('.article-paper-wrap') || el.closest('.paper-body-card') || el.closest('.project-detail-copy')) {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            } else {
                el.style.opacity   = '0';
                el.style.transform = 'translateY(22px)';
                el.style.transition =
                    'opacity 560ms cubic-bezier(.22,.61,.36,1),' +
                    'transform 560ms cubic-bezier(.22,.61,.36,1)';
            }
        });
        if ('IntersectionObserver' in window) {
            var _io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var el = entry.target;
                    el.style.opacity = '1'; 
                    el.style.transform = 'translateY(0)';
                    _io.unobserve(el);
                });
            }, { threshold: 0.05, rootMargin: '50px 0px 50px 0px' });
            _els.forEach(function (el) { 
                if (el.style.opacity === '0') {
                    _io.observe(el); 
                }
            });
        } else {
            _els.forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
        }
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       7. MAGNETIC HOVER
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (ENABLE_CURSOR_REACTIVE_MOTION && !RM && HOVER && !MOBILE) {
        document.addEventListener('mousemove', function (e) {
            qa('.btn,.project-actions a,nav a').forEach(function (el) {
                var r  = el.getBoundingClientRect();
                var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                var dx = e.clientX - cx, dy = e.clientY - cy;
                var d  = Math.sqrt(dx * dx + dy * dy);
                if (d < 80) {
                    var pull = (1 - d / 80) * 10;
                    el.style.transform  = 'translate(' + (dx / d * pull) + 'px,' + (dy / d * pull) + 'px)';
                    el.style.transition = 'transform 100ms ease';
                } else if (el.style.transform) {
                    el.style.transform  = 'translate(0,0)';
                    el.style.transition = 'transform 400ms cubic-bezier(.22,.61,.36,1)';
                }
            });
        }, { passive: true });
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       8. RIPPLE CLICK
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM) {
        if (!q('#_rpl-s')) {
            var _rs = document.createElement('style');
            _rs.id  = '_rpl-s';
            _rs.textContent = '@keyframes _rpl{to{transform:scale(1);opacity:0}}';
            document.head.appendChild(_rs);
        }
        document.addEventListener('click', function (e) {
            var el = e.target.closest('a,button,.btn,.project-card,.page-card,.tab,.tech-tags span');
            if (!el) return;
            if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
            el.style.overflow = 'hidden';
            var r  = el.getBoundingClientRect();
            var sp = document.createElement('span');
            var sz = Math.max(r.width, r.height) * 2;
            sp.style.cssText =
                'position:absolute;border-radius:50%;pointer-events:none;' +
                'background:rgba(74,90,160,.18);transform:scale(0);' +
                'animation:_rpl 600ms ease-out forwards;' +
                'width:' + sz + 'px;height:' + sz + 'px;' +
                'left:' + (e.clientX - r.left - sz / 2) + 'px;' +
                'top:'  + (e.clientY - r.top  - sz / 2) + 'px;';
            el.appendChild(sp);
            setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 650);
        });
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       9. 3-D TILT CARDS
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (ENABLE_CURSOR_REACTIVE_MOTION && !RM && HOVER && !MOBILE) {
        var TILT_SEL = '.project-card, .page-card, .feature-card, .focus-card, .neo-card, .polaroid-frame, .stat-card, .about-photo-card, .education-card, .experience-card, .contact-card-container, .timeline-card, .edu-summary-card, .exp-summary-card, .exp-gallery-card';
        document.addEventListener('mousemove', function (e) {
            qa(TILT_SEL).forEach(function (card) {
                var r = card.getBoundingClientRect();
                if (e.clientX < r.left - 20 || e.clientX > r.right  + 20 ||
                    e.clientY < r.top  - 20 || e.clientY > r.bottom + 20) {
                    card.style.transform  = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
                    card.style.transition = 'transform 450ms ease';
                    return;
                }
                var cx = (e.clientX - r.left) / r.width  - .5;
                var cy = (e.clientY - r.top)  / r.height - .5;
                card.style.transform  = 'perspective(900px) rotateX(' + (cy * -9) + 'deg) rotateY(' + (cx * 9) + 'deg) scale(1.025)';
                card.style.transition = 'transform 80ms cubic-bezier(.1,.5,.2,1)';
            });
        }, { passive: true });
        qa(TILT_SEL).forEach(function (c) {
            c.addEventListener('mouseleave', function () {
                c.style.transform  = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
                c.style.transition = 'transform 450ms cubic-bezier(.22,.61,.36,1)';
            });
        });
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       10. SMOOTH SCROLL + ACTIVE NAV
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href^="#"]');
        if (!link) return;
        var id = link.getAttribute('href').slice(1);
        if (!id) return;
        var t  = document.getElementById(id);
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    });
    var _cur = window.location.pathname.split('/').pop() || 'index.html';
    qa('nav a').forEach(function (a) {
        var href = (a.getAttribute('href') || '').split('/').pop();
        if (href && href === _cur) a.setAttribute('aria-current', 'page');
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       11. INTERACTIVE LIFT (hover raise)
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM) {
        function addLift(sel, ly, sh) {
            qa(sel).forEach(function (el) {
                if (el.dataset.lift) return;
                el.dataset.lift = '1';
                var base = el.style.transition || '';
                var ext  = 'transform 200ms ease,box-shadow 200ms ease';
                el.style.transition = base ? base + ',' + ext : ext;
                function on()  { el.style.transform = 'translateY(' + ly + 'px)'; if (sh) el.style.boxShadow = sh; }
                function off() { el.style.transform = ''; if (sh) el.style.boxShadow = ''; }
                if (HOVER) { el.addEventListener('mouseenter', on); el.addEventListener('mouseleave', off); }
                el.addEventListener('focus',      on);
                el.addEventListener('blur',       off);
                el.addEventListener('touchstart', on,  { passive: true });
                el.addEventListener('touchend',   off, { passive: true });
            });
        }
        addLift('.project-card,.page-card,.feature-card', -4, '0 18px 36px rgba(0,0,0,.22)');
        addLift('.btn,.project-actions a,.tab,.detail-back,.tech-tags span', -2, '');
        addLift('.project-thumb img,.hero-image img,.cert-zoomable', -2, '');
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       12. COUNTER ANIMATION
       <span data-count="150">0</span>
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM) {
        var _cnts = qa('[data-count]');
        if (_cnts.length && 'IntersectionObserver' in window) {
            var _cio = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var el  = entry.target;
                    var end = parseInt(el.getAttribute('data-count'), 10);
                    var t0  = null;
                    raf(function step(ts) {
                        if (!t0) t0 = ts;
                        var prog = Math.min((ts - t0) / 1400, 1);
                        el.textContent = Math.round((1 - Math.pow(1 - prog, 3)) * end);
                        if (prog < 1) raf(step);
                    });
                    _cio.unobserve(el);
                });
            }, { threshold: .5 });
            _cnts.forEach(function (el) { _cio.observe(el); });
        }
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       13. LAZY IMAGE FADE-IN
       <img data-src="photo.jpg" alt="...">
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if ('IntersectionObserver' in window) {
        var _limgs = qa('img[data-src]');
        if (_limgs.length) {
            var _lio = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var img = entry.target;
                    img.src = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    img.style.transition = 'opacity 500ms ease';
                    img.onload = function () { img.style.opacity = '1'; };
                    _lio.unobserve(img);
                });
            }, { threshold: .1 });
            _limgs.forEach(function (img) { img.style.opacity = '0'; _lio.observe(img); });
        }
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       14. LIGHTBOX OVERLAY
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function getBase() { return window.location.pathname.indexOf('/pages/') !== -1 ? '../../' : ''; }
    function resolveSrc(p) {
        if (!p) return getBase() + 'assets/piagam.jpg';
        if (/^(https?:|data:)/.test(p)) return p;
        if (/^(\.\.\/)+/.test(p)) return p;
        if (p.indexOf('assets/') === 0) return getBase() + p;
        return getBase() + 'assets/' + p.replace(/^\/?/, '');
    }
    function openOverlay(src, alt) {
        var ov = document.createElement('div');
        ov.style.cssText =
            'position:fixed;inset:0;background:rgba(0,0,0,.92);' +
            'display:flex;align-items:center;justify-content:center;' +
            'padding:24px;z-index:99999;cursor:zoom-out;opacity:0;' +
            'transition:opacity 220ms ease;';
        var btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = 'Tutup';
        btn.style.cssText =
            'position:fixed;top:18px;right:18px;border:0;border-radius:8px;' +
            'padding:10px 18px;font-weight:700;font-size:14px;' +
            'background:#4a5aa0;color:#fff;cursor:pointer;' +
            'transition:background 200ms ease;';
        btn.onmouseenter = function () { btn.style.background = '#3a4a90'; };
        btn.onmouseleave = function () { btn.style.background = '#4a5aa0'; };
        var img = document.createElement('img');
        img.src = resolveSrc(src); img.alt = alt || 'Preview';
        img.style.cssText =
            'max-width:min(92vw,1200px);max-height:90vh;width:auto;height:auto;' +
            'object-fit:contain;border-radius:10px;background:#fff;cursor:default;' +
            'transform:scale(.92);transition:transform 280ms cubic-bezier(.22,.61,.36,1);';
        function close() {
            if (!ov.parentNode) return;
            ov.style.opacity = '0'; img.style.transform = 'scale(.92)';
            setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, RM ? 0 : 200);
            document.removeEventListener('keydown', onKey);
        }
        function onKey(e) { if (e.key === 'Escape') close(); }
        ov.appendChild(img); ov.appendChild(btn);
        document.body.appendChild(ov);
        raf(function () { ov.style.opacity = '1'; img.style.transform = 'scale(1)'; });
        ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
        btn.addEventListener('click', close);
        document.addEventListener('keydown', onKey);
    }
    qa('.cert-zoomable').forEach(function (img) {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', function () {
            openOverlay(img.getAttribute('data-full') || img.src, img.alt);
        });
    });
    qa('.project-actions.cert-actions a[href*="certificate-viewer"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            var href = new URL(link.href, window.location.href);
            var im   = href.searchParams.get('img');
            if (im) openOverlay(im, link.textContent.trim());
        });
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       15. CERTIFICATE VIEWER PAGE
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    var _cimg = document.getElementById('certificateImage');
    var _cbtn = document.getElementById('closeViewerBtn');
    if (_cimg && _cbtn) {
        var _cp   = new URLSearchParams(window.location.search);
        _cimg.src = resolveSrc(_cp.get('img') || 'assets/piagam.jpg');
        var _back = _cp.get('back') ||
            (window.location.pathname.indexOf('/pages/') !== -1 ? '../../portfolio.html' : 'portfolio.html');
        _cbtn.addEventListener('click', function () {
            if (window.history.length > 1) { window.history.back(); return; }
            window.location.href = _back;
        });
    }

    qa('.detail-back').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            if (window.history.length > 1 && document.referrer) {
                e.preventDefault();
                window.history.back();
            }
        });
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       16. PAGE TRANSITIONS (NATIVE & INSTANT)
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    // Clean native navigation without blocking overlays or delay curtain

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       17. PORTFOLIO PROJECT CATEGORY FILTER
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    window.filterProjects = function (cat, btn) {
        var btns = document.querySelectorAll('.filter-btn');
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.remove('active');
        }
        if (btn) btn.classList.add('active');

        var cards = document.querySelectorAll('.project-card');
        for (var j = 0; j < cards.length; j++) {
            var card = cards[j];
            var rawCat = card.getAttribute('data-category') || '';
            var categories = rawCat.split(' ');
            if (cat === 'all' || categories.indexOf(cat) !== -1) {
                card.style.display = 'flex';
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
                card.classList.remove('filter-hide');
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
                card.classList.add('filter-hide');
            }
        }
    };

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       18. LIVE INTERACTIVE DIRECT SEARCH ENGINE
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    var SEARCH_DB = [
        // Projects
        { keywords: ['bukit', 'penganten', 'wisata'], title: 'Website Bukit Penganten', type: 'Proyek Web', url: 'pages/projects/bukit-penganten.html', desc: 'Website informasi destinasi wisata' },
        { keywords: ['flower', 'bunga', 'e-commerce', 'ecommerce', 'toko'], title: 'E-Commerce Flower Shop', type: 'Proyek Web', url: 'pages/projects/ecommerce-flower.html', desc: 'Tampilan e-commerce toko bunga' },
        { keywords: ['portofolio', 'portfolio', 'web indah', 'profil web'], title: 'Website Portofolio', type: 'Proyek Web', url: 'pages/projects/website-portofolio.html', desc: 'Website digital perangkum karya Indah' },
        { keywords: ['kopi', 'kedai', 'coffee', 'cafe'], title: 'Website Kedai Kopi', type: 'Proyek Web', url: 'pages/projects/website-kedai-kopi.html', desc: 'Website kedai kopi nuansa hangat' },
        { keywords: ['agripos', 'agri', 'pertanian', 'ritel', 'stok'], title: 'AGRI-POS Pertanian', type: 'App & Sistem', url: 'pages/projects/agripos.html', desc: 'Manajemen ritel & stok hasil pertanian' },
        { keywords: ['posfy', 'kasir', 'sistem kasir', 'transaksi'], title: 'UI/UX Sistem Kasir Posfy', type: 'App & Sistem', url: 'pages/projects/posfy.html', desc: 'Alur kasir & transaksi intuitif' },
        { keywords: ['eksbum', 'wisata eksbum', 'ux eksbum'], title: 'UI/UX Destinasi Wisata EKSBUM', type: 'Desain & UI/UX', url: 'pages/projects/eksbum.html', desc: 'Rancangan promosi & eksplorasi wisata' },
        { keywords: ['lpg', 'kebumen', 'distribusi', 'kebijakan', 'jurnal', 'artikel', 'pengawasan', 'subsidi'], title: 'Jurnal Pengawasan Distribusi LPG 3 kg Kebumen', type: 'Artikel Ilmiah', url: 'pages/articles/distribusi-lpg-kebumen.html', desc: 'Kajian tata kelola koordinasi pengawasan LPG 3 kg di Kebumen' },
        { keywords: ['kakao', 'fermentasi', 'iot', 'computer vision', 'cnn', 'biji kakao', 'riset', 'bpdp'], title: 'Riset IoT & Computer Vision Fermentasi Biji Kakao', type: 'Riset Mahasiswa', url: 'pages/articles/riset-iot-fermentasi-kakao.html', desc: 'Riset smart agriculture fermentasi kakao berbasis IoT dan AI' },
        
        // Pages
        { keywords: ['about', 'tentang', 'profil', 'biografi', 'indah'], title: 'About Me (Tentang Indah)', type: 'Halaman', url: 'about.html', desc: 'Profil, latar belakang, dan keahlian' },
        { keywords: ['education', 'pendidikan', 'edukasi', 'upb', 'kuliah', 'kampus'], title: 'Education (Pendidikan)', type: 'Halaman', url: 'education.html', desc: 'Riwayat pendidikan & pencapaian' },
        { keywords: ['experience', 'pengalaman', 'karir', 'organisasi'], title: 'Experience (Pengalaman)', type: 'Halaman', url: 'experience.html', desc: 'Pengalaman kerja & organisasi' },
        { keywords: ['contact', 'kontak', 'hubungi', 'email', 'wa', 'whatsapp', 'telepon'], title: 'Contact (Hubungi Saya)', type: 'Halaman', url: 'contact.html', desc: 'Kirim pesan, WhatsApp, Email' },
        { keywords: ['sertifikat', 'certificate', 'piagam', 'penghargaan'], title: 'Certificates (Sertifikat)', type: 'Halaman', url: 'portfolio.html', desc: 'Lihat koleksi sertifikat & piagam' },
        { keywords: ['tech', 'stack', 'skill', 'keahlian', 'html', 'css', 'javascript', 'figma', 'git'], title: 'Tech Stack (Keahlian)', type: 'Halaman', url: 'portfolio-techstack.html', desc: 'Tools & bahasa pemrograman' },

        // Categories
        { keywords: ['website', 'web'], title: 'Lihat Semua Proyek Website', type: 'Kategori', url: 'portfolio-projects.html?cat=website', desc: '4 Proyek Website Interaktif' },
        { keywords: ['desain', 'design', 'figma'], title: 'Lihat Semua Desain & UI/UX', type: 'Kategori', url: 'portfolio-projects.html?cat=desain', desc: 'Rancangan Antarmuka & Wireframe' },
        { keywords: ['uiux', 'ui/ux', 'ui', 'ux'], title: 'Lihat Semua Proyek UI/UX', type: 'Kategori', url: 'portfolio-projects.html?cat=uiux', desc: 'Desain Pengalaman Pengguna' },
        { keywords: ['app', 'sistem', 'aplikasi'], title: 'Lihat Semua Aplikasi & Sistem', type: 'Kategori', url: 'portfolio-projects.html?cat=app', desc: 'Aplikasi Web & Sistem Dashboard' }
    ];

    function getBaseUrl() {
        return window.location.pathname.indexOf('/pages/') !== -1 ? '../../' : '';
    }

    function executeDirectSearch(qStr) {
        var query = (qStr || '').trim().toLowerCase();
        if (!query) return;

        // 1. Check exact or high match in database
        var bestMatch = null;
        for (var i = 0; i < SEARCH_DB.length; i++) {
            var item = SEARCH_DB[i];
            for (var k = 0; k < item.keywords.length; k++) {
                if (item.keywords[k] === query || (query.length > 2 && item.keywords[k].includes(query))) {
                    bestMatch = item;
                    break;
                }
            }
            if (bestMatch) break;
        }

        if (bestMatch) {
            window.location.href = getBaseUrl() + bestMatch.url;
        } else {
            window.location.href = getBaseUrl() + 'portfolio-projects.html?q=' + encodeURIComponent(query);
        }
    }

    // Attach search handlers to inputs and search pills
    qa('.search-pill').forEach(function (pill) {
        var input = pill.querySelector('input');
        var btn   = pill.querySelector('.search-btn');
        if (!input) return;

        // Ensure relative position for dropdown
        if (getComputedStyle(pill).position === 'static') pill.style.position = 'relative';

        // Dropdown container
        var drop = document.createElement('div');
        drop.className = 'search-dropdown-menu';
        drop.style.cssText =
            'position:absolute;top:calc(100% + 10px);left:0;right:0;background:rgba(8,18,52,0.96);' +
            'border:1px solid rgba(0,210,255,0.35);border-radius:18px;backdrop-filter:blur(16px);' +
            'box-shadow:0 18px 45px rgba(0,0,0,0.7), 0 0 25px rgba(0,210,255,0.15);' +
            'z-index:99999;max-height:360px;overflow-y:auto;display:none;padding:10px 0;';
        pill.appendChild(drop);

        function renderMatches(val) {
            var qVal = (val || '').trim().toLowerCase();
            if (!qVal || qVal.length < 1) {
                drop.style.display = 'none';
                drop.innerHTML = '';
                return;
            }

            var matches = SEARCH_DB.filter(function (item) {
                if (item.title.toLowerCase().includes(qVal) || item.desc.toLowerCase().includes(qVal)) return true;
                return item.keywords.some(function (k) { return k.includes(qVal); });
            });

            if (!matches.length) {
                drop.innerHTML = '<div style="padding:16px 20px;font-size:0.88rem;color:rgba(255,255,255,0.6);text-align:center;">' +
                    'Tekan <strong style="color:#00d2ff;">Enter</strong> untuk mencari "<strong>' + qVal + '</strong>" di halaman proyek</div>';
                drop.style.display = 'block';
                return;
            }

            var html = '';
            matches.slice(0, 6).forEach(function (item) {
                var targetUrl = getBaseUrl() + item.url;
                html += '<a href="' + targetUrl + '" class="search-drop-item" style="' +
                    'display:flex;align-items:center;justify-content:space-between;padding:12px 20px;' +
                    'text-decoration:none;border-bottom:1px solid rgba(255,255,255,0.05);transition:background 0.2s ease;">' +
                    '<div style="text-align:left;">' +
                        '<div style="font-weight:700;font-size:0.93rem;color:#ffffff;">' + item.title + '</div>' +
                        '<div style="font-size:0.78rem;color:rgba(255,255,255,0.6);margin-top:2px;">' + item.desc + '</div>' +
                    '</div>' +
                    '<span style="font-size:0.72rem;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(0,210,255,0.12);color:#00d2ff;border:1px solid rgba(0,210,255,0.25);white-space:nowrap;margin-left:12px;">' +
                        item.type +
                    '</span>' +
                '</a>';
            });
            drop.innerHTML = html;
            drop.style.display = 'block';

            // Hover effects on dropdown items
            qa('.search-drop-item', drop).forEach(function (a) {
                a.addEventListener('mouseenter', function () { a.style.background = 'rgba(0,210,255,0.12)'; });
                a.addEventListener('mouseleave', function () { a.style.background = 'transparent'; });
            });
        }

        var isProjectsPage = window.location.pathname.indexOf('portfolio-projects.html') !== -1;

        input.addEventListener('input', function () {
            if (!isProjectsPage) renderMatches(input.value);
        });

        input.addEventListener('focus', function () {
            if (!isProjectsPage && input.value.trim()) renderMatches(input.value);
        });

        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                drop.style.display = 'none';
                executeDirectSearch(input.value);
            }
        });

        if (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                drop.style.display = 'none';
                executeDirectSearch(input.value);
            });
        }

        document.addEventListener('click', function (e) {
            if (!pill.contains(e.target)) drop.style.display = 'none';
        });
    });

    // Auto-filter on portfolio-projects.html when URL contains ?q= or ?cat=
    if (window.location.pathname.indexOf('portfolio-projects.html') !== -1) {
        var params = new URLSearchParams(window.location.search);
        var qParam = params.get('q') || '';
        var catParam = params.get('cat') || '';

        if (catParam) {
            var catBtn = q('.filter-btn[data-filter="' + catParam + '"]');
            if (catBtn) window.filterProjects(catParam, catBtn);
        } else if (qParam) {
            var projInput = document.getElementById('projectSearchInput');
            if (projInput) projInput.value = qParam;

            var cards = qa('.project-card');
            var qLower = qParam.toLowerCase();
            cards.forEach(function (card) {
                var text = card.textContent.toLowerCase();
                if (text.includes(qLower)) {
                    card.style.display = 'flex';
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        var projInput = document.getElementById('projectSearchInput');
        if (projInput) {
            projInput.addEventListener('input', function () {
                var val = projInput.value.trim().toLowerCase();
                qa('.project-card').forEach(function (card) {
                    var text = card.textContent.toLowerCase();
                    if (!val || text.includes(val)) {
                        card.style.display = 'flex';
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        }
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       19. CV DIRECT DOWNLOAD LINK
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    // .btn-cv directly opens/downloads assets/CV_Indah_Ruwahna.png

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       20. TOOLS SHOWCASE FILTER TABS
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    qa('.tool-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
            var filter = pill.getAttribute('data-filter');
            qa('.tool-pill').forEach(function (p) { p.classList.remove('active'); });
            pill.classList.add('active');

            qa('.tool-icon-item, .bento-tool-card').forEach(function (item) {
                var cat = item.getAttribute('data-category') || '';
                if (filter === 'all' || cat.indexOf(filter) !== -1) {
                    item.style.display = 'flex';
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                    qa('*', item).forEach(function (child) {
                        if (child.style.opacity === '0') child.style.opacity = '1';
                        if (child.style.transform && child.style.transform.indexOf('translateY') !== -1) {
                            child.style.transform = 'translateY(0)';
                        }
                    });
                } else {
                    item.style.display = 'none';
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                }
            });
        });
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       20B. CERTIFICATES CATEGORY FILTER (KEJUARAAN & PENGHARGAAN)
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function applyCertFilter(filter) {
        qa('.certificate-card').forEach(function (item) {
            var cat = item.getAttribute('data-category') || '';
            if (filter === 'all' || cat.indexOf(filter) !== -1) {
                item.style.display = 'flex';
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
                qa('*', item).forEach(function (child) {
                    if (child.style.opacity === '0') child.style.opacity = '1';
                    if (child.style.transform && child.style.transform.indexOf('translateY') !== -1) {
                        child.style.transform = 'translateY(0)';
                    }
                });
            } else {
                item.style.display = 'none';
                item.style.opacity = '0';
                item.style.transform = 'scale(0.85)';
            }
        });
    }

    qa('.cert-filter-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
            var filter = pill.getAttribute('data-filter');
            qa('.cert-filter-pill').forEach(function (p) { p.classList.remove('active'); });
            pill.classList.add('active');
            applyCertFilter(filter);
        });
    });

    // Run initial filter on page load if active filter pill is present
    var initCertPill = q('.cert-filter-pill.active');
    if (initCertPill) {
        applyCertFilter(initCertPill.getAttribute('data-filter') || 'kejuaraan');
    }

    // 20B. EXPERIENCE & ACTIVITIES CATEGORY FILTER
    function applyExpFilter(filter) {
        qa('.experience-card').forEach(function (item) {
            var cat = item.getAttribute('data-category') || '';
            if (filter === 'all' || cat.indexOf(filter) !== -1) {
                item.style.display = 'flex';
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
            } else {
                item.style.display = 'none';
                item.style.opacity = '0';
                item.style.transform = 'scale(0.9)';
            }
        });
    }

    qa('.exp-filter-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
            var filter = pill.getAttribute('data-filter');
            qa('.exp-filter-pill').forEach(function (p) { p.classList.remove('active'); });
            pill.classList.add('active');
            applyExpFilter(filter);
        });
    });

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       20C. ACTIVITY MULTI-PHOTO SLIDERS
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function initActivitySliders() {
        qa('.activity-slider').forEach(function (slider) {
            var images = qa('.slider-track img', slider);
            var dots = qa('.slider-dots .dot', slider);
            var counter = q('.slider-counter', slider);
            var prevBtn = q('.prev-btn', slider);
            var nextBtn = q('.next-btn', slider);
            var total = images.length;
            if (total <= 1) return;
            var current = 0;
            function showSlide(idx) {
                current = (idx + total) % total;
                images.forEach(function (img, i) {
                    if (i === current) img.classList.add('active');
                    else img.classList.remove('active');
                });
                dots.forEach(function (dot, i) {
                    if (i === current) dot.classList.add('active');
                    else dot.classList.remove('active');
                });
                if (counter) counter.textContent = (current + 1) + '/' + total;
            }
            if (prevBtn) {
                prevBtn.addEventListener('click', function (e) {
                    e.stopPropagation(); e.preventDefault(); showSlide(current - 1);
                });
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', function (e) {
                    e.stopPropagation(); e.preventDefault(); showSlide(current + 1);
                });
            }
            dots.forEach(function (dot, i) {
                dot.addEventListener('click', function (e) {
                    e.stopPropagation(); e.preventDefault(); showSlide(i);
                });
            });
            var startX = 0;
            slider.addEventListener('touchstart', function (e) {
                if (e.touches && e.touches.length === 1) startX = e.touches[0].clientX;
            }, { passive: true });
            slider.addEventListener('touchend', function (e) {
                if (!startX) return;
                var endX = (e.changedTouches && e.changedTouches.length) ? e.changedTouches[0].clientX : 0;
                var diff = endX - startX;
                if (Math.abs(diff) > 35) {
                    if (diff < 0) showSlide(current + 1);
                    else showSlide(current - 1);
                }
                startX = 0;
            }, { passive: true });
        });
    }
    initActivitySliders();

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       20D. POLAROID FILM STRIP SWITCHER
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function initPolaroidFilmStrips() {
        qa('.polaroid-card').forEach(function (card) {
            // Strictly query within this specific card only
            var thumbs = qa('.film-thumb', card);
            var slides = qa('.polaroid-slide', card);
            var counter = q('.polaroid-stamp', card);
            if (thumbs.length === 0 || slides.length === 0) return;

            // Make sure the active slide is visible and non-active are hidden
            var activeIdx = -1;
            thumbs.forEach(function (t, i) {
                if (t.classList.contains('active')) activeIdx = i;
            });
            if (activeIdx === -1) {
                activeIdx = 0;
                thumbs[0].classList.add('active');
            }
            slides.forEach(function (s, sIdx) {
                if (sIdx === activeIdx) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });

            thumbs.forEach(function (thumb, idx) {
                thumb.addEventListener('click', function (e) {
                    e.stopPropagation();
                    e.preventDefault();

                    // 1. Update thumbs inside THIS card only
                    thumbs.forEach(function (t) { t.classList.remove('active'); });
                    thumb.classList.add('active');

                    // 2. Update slides inside THIS card only
                    slides.forEach(function (s, sIdx) {
                        if (sIdx === idx) {
                            s.classList.add('active');
                        } else {
                            s.classList.remove('active');
                        }
                    });

                    // 3. Update counter inside THIS card only
                    if (counter) {
                        counter.textContent = '📸 ' + (idx + 1) + ' / ' + thumbs.length;
                    }
                });
            });
        });
    }
    initPolaroidFilmStrips();

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       21. DYNAMIC 3D TILT CARD MOTION
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    if (!RM && HOVER && !MOBILE) {
        qa('.sweetspot-card, .certificate-card, .article-item-minimal').forEach(function(card) {
            card.addEventListener('mousemove', function(e) {
                var rect = card.getBoundingClientRect();
                var x = e.clientX - rect.left;
                var y = e.clientY - rect.top;
                var cx = rect.width / 2;
                var cy = rect.height / 2;
                var rx = (cy - y) / 18;
                var ry = (x - cx) / 18;
                card.style.transform = 'perspective(1000px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-8px) scale(1.018)';
                card.style.transition = 'transform 100ms ease-out';
            });
            card.addEventListener('mouseleave', function() {
                card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
                card.style.transition = 'transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1)';
            });
        });
    }
    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       22. PORTFOLIO STORAGE & ADMIN ENGINE
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    var PortfolioStorage = {
        KEYS: {
            PROJECTS: 'indah_portfolio_projects',
            ARTICLES: 'indah_portfolio_articles'
        },
        getProjects: function () {
            try {
                var data = localStorage.getItem(this.KEYS.PROJECTS);
                return data ? JSON.parse(data) : [];
            } catch (e) { return []; }
        },
        saveProjects: function (projects) {
            localStorage.setItem(this.KEYS.PROJECTS, JSON.stringify(projects));
        },
        getArticles: function () {
            try {
                var data = localStorage.getItem(this.KEYS.ARTICLES);
                return data ? JSON.parse(data) : [];
            } catch (e) { return []; }
        },
        saveArticles: function (articles) {
            localStorage.setItem(this.KEYS.ARTICLES, JSON.stringify(articles));
        },
        addProject: function (proj) {
            var list = this.getProjects();
            proj.id = 'proj_' + Date.now();
            proj.createdAt = new Date().toISOString();
            list.unshift(proj);
            this.saveProjects(list);
            return proj;
        },
        updateProject: function (id, updatedProj) {
            var list = this.getProjects();
            for (var i = 0; i < list.length; i++) {
                if (list[i].id === id) {
                    updatedProj.id = id;
                    updatedProj.createdAt = list[i].createdAt;
                    list[i] = updatedProj;
                    break;
                }
            }
            this.saveProjects(list);
        },
        deleteProject: function (id) {
            var list = this.getProjects().filter(function (p) { return p.id !== id; });
            this.saveProjects(list);
        },
        addArticle: function (art) {
            var list = this.getArticles();
            art.id = 'art_' + Date.now();
            art.createdAt = new Date().toISOString();
            list.unshift(art);
            this.saveArticles(list);
            return art;
        },
        updateArticle: function (id, updatedArt) {
            var list = this.getArticles();
            for (var i = 0; i < list.length; i++) {
                if (list[i].id === id) {
                    updatedArt.id = id;
                    updatedArt.createdAt = list[i].createdAt;
                    list[i] = updatedArt;
                    break;
                }
            }
            this.saveArticles(list);
        },
        deleteArticle: function (id) {
            var list = this.getArticles().filter(function (a) { return a.id !== id; });
            this.saveArticles(list);
        }
    };

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       23. DYNAMIC RENDERER ON PORTFOLIO PAGES
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function renderDynamicProjects() {
        var grid = q('.portfolio-grid-sweetspot');
        if (!grid) return;
        var userProjects = PortfolioStorage.getProjects();
        if (!userProjects || userProjects.length === 0) return;

        userProjects.forEach(function (proj) {
            var article = document.createElement('article');
            article.className = 'sweetspot-card project-card user-uploaded-card';
            article.setAttribute('data-category', 'website uiux user-upload');

            var badgeClass = 'badge-website';
            if (proj.badge.indexOf('MOBILE') !== -1) badgeClass = 'badge-uiux';

            article.innerHTML =
                '<div class="sweetspot-thumb">' +
                    '<img src="' + (proj.img || 'assets/e-commerce flower shop.png') + '" alt="' + proj.title + '">' +
                '</div>' +
                '<div class="sweetspot-content">' +
                    '<div class="sweetspot-meta">' +
                        '<span class="sweetspot-badge ' + badgeClass + '">' + proj.badge + '</span>' +
                        '<span class="sweetspot-num" style="color:#00d2ff;font-weight:bold;">NEW</span>' +
                    '</div>' +
                    '<h3>' + proj.title + '</h3>' +
                    '<p>' + proj.desc + '</p>' +
                    '<div class="sweetspot-actions">' +
                        (proj.demoUrl ? '<a href="' + proj.demoUrl + '" target="_blank" class="btn-sm-demo">Lihat Preview 🚀</a>' : '') +
                        (proj.detailUrl ? '<a href="' + proj.detailUrl + '" class="btn-sm-detail">Detail &rarr;</a>' : '<a href="#" class="btn-sm-detail">Detail &rarr;</a>') +
                    '</div>' +
                '</div>';

            grid.insertBefore(article, grid.firstChild);
        });
    }

    function renderDynamicArticles() {
        var container = q('.article-list-minimal');
        if (!container) return;
        var userArticles = PortfolioStorage.getArticles();
        if (!userArticles || userArticles.length === 0) return;

        userArticles.forEach(function (art) {
            var article = document.createElement('article');
            article.className = 'article-item-minimal user-uploaded-article';

            article.innerHTML =
                '<div class="article-main-info">' +
                    '<div class="article-meta-badge">' +
                        '<span class="art-tag">' + art.tag + '</span>' +
                        '<span class="art-date">' + art.date + ' • ' + art.readTime + '</span>' +
                    '</div>' +
                    '<h3 class="art-title">' + art.title + '</h3>' +
                    '<p class="art-desc">' + art.desc + '</p>' +
                '</div>' +
                '<div class="article-action-cell">' +
                    '<a href="' + (art.detailUrl || '#') + '" class="btn-read-minimal">Baca Artikel &rarr;</a>' +
                '</div>';

            container.insertBefore(article, container.firstChild);
        });
    }

    // Run dynamic renderers
    renderDynamicProjects();
    renderDynamicArticles();

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       24. INTRO SPLASH SCREEN CONTROLLER
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function initIntroSplash() {
        var splash = q('#intro-splash');
        if (!splash) return;

        // Hanya tampilkan animasi jika pengunjung baru pertama kali membuka website di sesi ini
        var hasSeenIntro = false;
        try {
            hasSeenIntro = sessionStorage.getItem('indah_intro_played') === 'true';
        } catch (e) {
            hasSeenIntro = false;
        }

        // Jika sudah pernah melihat intro (misal pindah dari About me ke Home), langsung tampilkan Home tanpa animasi
        if (hasSeenIntro) {
            splash.style.display = 'none';
            document.body.style.overflow = '';
            var heroLeft = q('.portfolio-left');
            var heroRight = q('.portfolio-right');
            var nav = q('nav');
            if (nav) { nav.style.opacity = '1'; nav.style.transform = 'none'; }
            if (heroLeft) { heroLeft.style.opacity = '1'; heroLeft.style.transform = 'none'; }
            if (heroRight) { heroRight.style.opacity = '1'; heroRight.style.transform = 'none'; }
            return;
        }

        // Set flag segera agar jika berpindah halaman tidak terulang kembali di sesi ini
        try {
            sessionStorage.setItem('indah_intro_played', 'true');
        } catch (e) {}

        // Play cinematic intro sequence on first visit
        var isExiting = false;
        var autoTimer = null;

        // Prevent body scroll while splash screen is active
        document.body.style.overflow = 'hidden';

        function animateHeroReveal() {
            var heroLeft = q('.portfolio-left');
            var heroRight = q('.portfolio-right');
            var nav = q('nav');

            [nav, heroLeft, heroRight].forEach(function(el) {
                if (!el) return;
                el.style.opacity = '0';
                el.style.transform = 'translateY(24px)';
                el.style.transition = 'opacity 800ms cubic-bezier(0.16, 1, 0.3, 1), transform 800ms cubic-bezier(0.16, 1, 0.3, 1)';
            });

            raf(function() {
                if (nav) { 
                    nav.style.opacity = '1'; 
                    nav.style.transform = 'translateY(0)';
                    setTimeout(function() { if (nav) nav.style.transform = ''; }, 850);
                }
                setTimeout(function() {
                    if (heroLeft) { heroLeft.style.opacity = '1'; heroLeft.style.transform = 'translateY(0)'; }
                }, 150);
                setTimeout(function() {
                    if (heroRight) { heroRight.style.opacity = '1'; heroRight.style.transform = 'translateY(0)'; }
                }, 300);
            });
        }

        function exitSplash() {
            if (isExiting) return;
            isExiting = true;
            if (autoTimer) clearTimeout(autoTimer);

            // Save flag so it won't show again in current browser session
            try {
                sessionStorage.setItem('indah_intro_played', 'true');
            } catch (e) {}

            splash.classList.add('splash-exit');
            document.body.style.overflow = '';

            // Trigger hero entrance reveal
            animateHeroReveal();

            setTimeout(function () {
                splash.style.display = 'none';
            }, 850);
        }

        function playIntroSequence() {
            splash.style.display = 'flex';
            splash.classList.remove('splash-exit');
            document.body.style.overflow = 'hidden';
            isExiting = false;

            // Re-trigger character animations if replaying
            var animatedElements = splash.querySelectorAll('.splash-sub-label span, .splash-letters span, .splash-purple-dot');
            animatedElements.forEach(function(el) {
                el.style.animation = 'none';
                el.offsetHeight; // force reflow
                el.style.animation = '';
            });

            // Auto exit after ~2.2s so letter flips and purple dot pop finish gracefully
            if (autoTimer) clearTimeout(autoTimer);
            autoTimer = setTimeout(function() {
                exitSplash();
            }, 2800);
        }

        // Allow user to click anywhere on splash screen to enter site instantly
        splash.addEventListener('click', function() {
            exitSplash();
        });

        if (purpleDot) {
            purpleDot.addEventListener('click', function (e) {
                e.stopPropagation();
                purpleDot.style.transform = 'scale(1.5) rotate(25deg)';
                setTimeout(function () { purpleDot.style.transform = ''; }, 350);
            });
        }

        if (replayBtn) {
            replayBtn.addEventListener('click', function () {
                try { sessionStorage.removeItem('indah_intro_played'); } catch(e) {}
                playIntroSequence();
            });
        }

        // Start cinematic sequence on first load
        playIntroSequence();
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       NAV SCROLL STATE LISTENER
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function initNavScroll() {
        var nav = document.querySelector('nav');
        if (!nav) return;
        function updateNav() {
            if (window.scrollY > 30) {
                nav.classList.add('nav-scrolled');
            } else {
                nav.classList.remove('nav-scrolled');
            }
        }
        window.addEventListener('scroll', updateNav, { passive: true });
        updateNav();
    }
    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       ROLE TITLE TYPEWRITER ANIMATION (User Reference Style)
       Smoothly types: Web Developer, UI/UX Designer, Front-end Developer, Figma Designer
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
    function initRoleTypewriter() {
        var el = document.getElementById('typing-role-text');
        if (!el) return;

        var roles = [
            'Web Developer',
            'UI/UX Designer',
            'Front-end Developer',
            'Figma Designer'
        ];

        var roleIdx = 0;
        var charIdx = 0;
        var isDeleting = false;
        var typingSpeed = 95;

        el.textContent = '';

        function type() {
            var currentRole = roles[roleIdx];

            if (isDeleting) {
                charIdx--;
                el.textContent = currentRole.substring(0, charIdx);
                typingSpeed = 45;
            } else {
                charIdx++;
                el.textContent = currentRole.substring(0, charIdx);
                typingSpeed = 90 + Math.random() * 20;
            }

            if (!isDeleting && charIdx === currentRole.length) {
                typingSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
                typingSpeed = 450;
            }

            setTimeout(type, typingSpeed);
        }

        setTimeout(type, 800);
    }

    initRoleTypewriter();
    initIntroSplash();

})();

    
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   INTERACTIVE HOBBY DETAIL MODAL (GLOBAL & FAIL-SAFE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
window.openHobbyModal = function(tabKey) {
    var modal = document.getElementById('hobbyDetailModal');
    if (!modal) return;
    tabKey = tabKey || 'hiking';

    var tabBtns = document.querySelectorAll('.hobby-tabs-nav .htab-btn');
    var panes = document.querySelectorAll('.hobby-modal-body .hobby-pane');

    tabBtns.forEach(function(btn) {
        if (btn.getAttribute('data-tab') === tabKey) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    panes.forEach(function(pane) {
        if (pane.id === 'pane-' + tabKey) {
            pane.classList.add('active');
            pane.style.display = 'block';
        } else {
            pane.classList.remove('active');
            pane.style.display = 'none';
        }
    });

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    modal.style.display = 'flex';
    modal.style.opacity = '1';
    document.body.style.overflow = 'hidden';
};

window.closeHobbyModal = function() {
    var modal = document.getElementById('hobbyDetailModal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    modal.style.display = 'none';
    modal.style.opacity = '0';
    document.body.style.overflow = '';
};

document.addEventListener('DOMContentLoaded', function() {
    var modal = document.getElementById('hobbyDetailModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) window.closeHobbyModal();
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            window.closeHobbyModal();
        }
    });
});


window.selectMountainSubTab = function(mountainKey) {
    var btns = document.querySelectorAll('.mountain-subtabs-nav .msubtab-btn');
    var panes = document.querySelectorAll('.mountain-content-pane');

    btns.forEach(function(btn) {
        if (btn.getAttribute('data-mountain') === mountainKey) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    panes.forEach(function(pane) {
        if (pane.id === 'mt-pane-' + mountainKey) {
            pane.classList.add('active');
            pane.style.display = 'block';
        } else {
            pane.classList.remove('active');
            pane.style.display = 'none';
        }
    });
};
