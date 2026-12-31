/**
 * Brand Shelves: industry tabs over a wall of logo cards, on every device.
 *
 * The four shelves this replaces shared one pinned screen between every brand,
 * so each logo added made all of them smaller — 102 x 36 px a card at 67
 * brands on a laptop. The wall pages instead of shrinking.
 *
 * Markup (brand-shelves.blade.php -> parts/brand-wall.blade.php):
 *   [data-m="wall"]        > a card per brand, each data-industry="<tab>"
 *   [data-m="wall-tab"]    one per industry, in order, with
 *   [data-m="wall-tab-count"] inside it
 *   [data-m="wall-dots"]   a button per page of the open industry
 *   [data-m="wall-page"]   "1 / 3"
 *
 * A page is the grid's own columns x rows, which only the browser knows, so it
 * is read from the resolved grid in measure() — once, never in a frame loop.
 *
 * Desktop and tablets are pinned: the cards arrive scattered and fly into the
 * grid over the first half of the pin, scrubbed by the scroll, and only start
 * flipping once they are home. Phones are in the page flow and begin on the
 * flip. Every brand is in the page already, so the wall reads and the logos
 * load without JavaScript; this only ever hides cards off the open page.
 */
export default function flipWall(el, { reduced, config, root }) {
    const wall = root.querySelector('[data-m="wall"]');
    const tabs = [...root.querySelectorAll('[data-m="wall-tab"]')];
    if (!wall || !tabs.length) return null;

    const pinned = !!config.stage?.pin;
    const clamp = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);
    const ease = (t) => 1 - (1 - t) ** 3;
    const p = {
        step: 70, flip: 600, hold: 2500, nudge: 8000,
        // The pinned assembly, in design px of scroll.
        flyFrom: 0, flySpread: 230, flyFor: 180, draw: 0.35, jitter: 0.26, turn: 14, shrink: 0.18, arc: 0.18,
        ...(config.scene?.params || {}),
    };
    const cards = [...wall.children];
    const dots = root.querySelector('[data-m="wall-dots"]');
    const label = root.querySelector('[data-m="wall-page"]');
    const groups = tabs.map((_, i) => cards.filter((c) => Number(c.dataset.industry) === i));

    let per = 9;             // cards to a page; measure() reads the real grid
    let cols = 3;
    let tab = 0;
    let page = 0;
    let seen = false;        // the entrance has played
    let open = false;        // the section is in the middle of the screen
    let home = !pinned;      // the cards have flown in (always, with no pin)
    let frozen = false;      // the pointer or the keyboard is in the wall
    let timer = 0;
    let held = 0;            // auto-play paused until this time, after a tap
    let flying = [];
    let seq = 0;             // a tap mid-flip must win over the auto-play behind it
    let shown = [];          // the cards on the open page, in reading order

    const pagesOf = (i) => Math.max(1, Math.ceil(groups[i].length / per));
    const pageOf = (i, n) => groups[i].slice(n * per, n * per + per);
    /** Where the auto-play goes after a page: the next one, else the next tab. */
    const after = (i, n) => (n < pagesOf(i) - 1 ? [i, n + 1] : [(i + 1) % tabs.length, 0]);

    /** Stop any flip in flight and leave the card as it will rest. */
    function land() {
        flying.forEach((a) => { try { a.cancel(); } catch { /* already gone */ } });
        flying = [];
    }

    /**
     * Make sure a logo is decoded before it is flipped in: a card must never
     * turn over to show a blank. Cards off the open page are display:none, so
     * their lazy images would otherwise never start loading.
     */
    async function ready(show) {
        // An image that never arrives must not freeze the wall, so the wait is
        // capped at one flip: past that the card turns over regardless.
        const cap = new Promise((r) => { setTimeout(r, p.flip); });
        await Promise.all(show.map((card) => {
            const img = card.querySelector('img');
            if (!img) return null;
            img.loading = 'eager';
            return img.decode ? Promise.race([img.decode().catch(() => {}), cap]) : null;
        }));
    }

    function paint() {
        tabs.forEach((t, i) => {
            t.setAttribute('aria-selected', i === tab ? 'true' : 'false');
            t.tabIndex = i === tab ? 0 : -1;
        });
        if (tabs[tab].id) wall.setAttribute('aria-labelledby', tabs[tab].id);
        if (label) label.textContent = `${page + 1} / ${pagesOf(tab)}`;
        if (dots) {
            const want = pagesOf(tab);
            while (dots.children.length > want) dots.lastElementChild.remove();
            while (dots.children.length < want) {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'ek-bw__dot';
                dots.append(b);
            }
            [...dots.children].forEach((b, i) => {
                b.setAttribute('aria-current', i === page ? 'true' : 'false');
                b.setAttribute('aria-label', `Page ${i + 1} of ${want}`);
            });
        }
    }

    async function show(nextTab, nextPage, wave) {
        const want = pageOf(nextTab, nextPage);
        if (!want.length && (nextTab !== tab || nextPage !== page)) return;

        const mine = ++seq;
        land();
        await ready(want);
        if (mine !== seq) return;   // a later page was asked for while we waited

        tab = nextTab;
        page = nextPage;
        cards.forEach((c) => { c.hidden = true; });
        want.forEach((c) => { c.hidden = false; });
        shown = want;
        paint();
        if (!home) { draw(); return; }      // the scatter owns the transforms
        shown.forEach((c) => { c.style.transform = ''; });

        if (!wave || reduced) return;
        flying = want.map((card, i) => {
            const turn = card.animate(
                [{ transform: 'perspective(900px) rotateY(-90deg)', opacity: 0 },
                 { transform: 'perspective(900px) rotateY(0deg)', opacity: 1 }],
                { duration: p.flip, delay: (Math.floor(i / cols) + (i % cols)) * p.step, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' },
            );
            turn.finished.then(() => { flying = flying.filter((a) => a !== turn); }).catch(() => {});
            return turn;
        });

        ready(pageOf(...after(tab, page)));  // fetch the page after this one now
    }

    // --- the tab counts -----------------------------------------------------
    // They run up with the wall: on a timer on a phone, scrubbed by the scroll
    // where the stage is pinned. The engine's own count-up track cannot do the
    // pinned one: before its range it leaves the final number showing, and the
    // brief wants a nought until the cards start flying.
    //
    // The real number stays in the page for a screen reader; only the copy
    // beside it ticks, and that one is hidden from them.
    const counters = tabs.map((t) => {
        const slot = t.querySelector('[data-m="wall-tab-count"]');
        if (!slot) return null;
        // The number as the page rendered it. A rebuilt wall (resize, the
        // builder's preview) must not read back the ticking copy it wrote
        // last time, or the count multiplies by ten every pass.
        slot.dataset.ekCount ??= slot.textContent.trim();
        const to = Number(slot.dataset.ekCount) || 0;
        const sr = document.createElement('span');
        sr.className = 'visually-hidden';
        sr.textContent = String(to);
        const ticking = document.createElement('span');
        ticking.setAttribute('aria-hidden', 'true');
        ticking.textContent = String(reduced ? to : 0);
        slot.replaceChildren(sr, ticking);
        return { to, ticking };
    });

    /** Show the counts at `n` of the way up, 0 … 1. */
    function counted(n) {
        if (reduced) return;
        counters.forEach((c) => { if (c) c.ticking.textContent = String(Math.round(c.to * n)); });
    }

    /** Phones: the counts run on their own once the wall is reached. */
    function countUp() {
        if (reduced || pinned) return;
        const started = performance.now();
        const run = (now) => {
            const n = Math.min(1, (now - started) / 900);
            counted(n);
            if (n < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
    }

    // --- the pinned assembly ------------------------------------------------
    // Before the pin the cards are already drawn, scattered over the wall at
    // full opacity, smaller and tilted; over the first half of the pin they
    // fly home. Each card's scatter is a share of its OWN size, drawn from its
    // slot towards the middle of the wall, so nothing is measured and no card
    // can land outside the wall and be clipped by the stage.
    let at = 0;             // 0 scattered … 1 home

    const wobble = (n) => {
        const x = Math.sin((n + 1) * 12.9898) * 43758.5453;
        return x - Math.floor(x);        // 0 … 1, the same every time
    };

    function draw() {
        const rows = Math.max(1, Math.ceil(shown.length / cols));
        shown.forEach((card, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            // A diagonal wave: the top-left card leaves first and lands first.
            const t = ease(clamp((at * (p.flySpread + p.flyFor) - p.flySpread * ((r + c) / Math.max(1, (rows - 1) + (cols - 1)))) / p.flyFor));
            if (t >= 1) { card.style.transform = ''; return; }
            const k = 1 - t;
            // Towards the middle of the wall, plus a fixed jitter per slot.
            const dx = ((cols - 1) / 2 - c) * p.draw + (wobble(i * 2) - 0.5) * 2 * p.jitter;
            const dy = ((rows - 1) / 2 - r) * p.draw + (wobble(i * 2 + 1) - 0.5) * 2 * p.jitter;
            const spin = (wobble(i * 3) - 0.5) * 2 * p.turn;
            const lift = Math.sin(t * Math.PI) * p.arc * (i % 2 ? 1 : -1);
            card.style.transform = `translate(${(dx * k * 100).toFixed(2)}%, ${((dy * k + lift) * 100).toFixed(2)}%)`
                + ` rotate(${(spin * k).toFixed(2)}deg) scale(${(1 - p.shrink * k).toFixed(3)})`;
        });
    }

    // --- the clock ----------------------------------------------------------
    function next() {
        return show(...after(tab, page), true);
    }

    // `in` is how long to wait before the next page. It is the hold between
    // pages, except when a tap has just bought the reader time: then it is
    // what is left of that, and the page turns the moment it runs out.
    function tick(inMs = p.hold) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (!open || !home || frozen || document.hidden || reduced) return;   // a watcher restarts it
            const wait = Math.max(0, held - Date.now());
            if (wait) { tick(wait); return; }
            next().then(() => tick());
        }, inMs);
    }

    function stop() { clearTimeout(timer); timer = 0; }

    /** A tap or a swipe owns the wall for a while. */
    function nudged() { held = Date.now() + p.nudge; }

    // --- the reader's controls ----------------------------------------------
    const onTab = (e) => {
        const t = e.target.closest('[data-m="wall-tab"]');
        if (!t) return;
        nudged();
        show(tabs.indexOf(t), 0, true);
    };
    const onDot = (e) => {
        const b = e.target.closest('button');
        if (!b || !dots.contains(b)) return;
        nudged();
        show(tab, [...dots.children].indexOf(b), true);
    };
    // Keyboard: the tablist moves with the arrow keys, as a tablist should.
    const onKey = (e) => {
        const where = tabs.indexOf(document.activeElement);
        if (where < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
        e.preventDefault();
        const to = (where + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        tabs[to].focus();
        nudged();
        show(to, 0, true);
    };

    let swipeX = 0;
    let swipeY = 0;
    const onStart = (e) => { swipeX = e.changedTouches[0].clientX; swipeY = e.changedTouches[0].clientY; };
    const onEnd = (e) => {
        const dx = e.changedTouches[0].clientX - swipeX;
        const dy = e.changedTouches[0].clientY - swipeY;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return; // a page scroll, not a swipe
        nudged();
        if (dx < 0) next();
        else if (page > 0) show(tab, page - 1, true);
        else show((tab + tabs.length - 1) % tabs.length, 0, true);
    };

    // The pointer resting on the wall, or the keyboard inside it, holds the
    // page still — nobody should have to race a 3 s timer to read a logo.
    const chill = (on) => () => { frozen = on; if (on) { stop(); land(); } else if (open && home) tick(); };
    const onIn = chill(true);
    const onOut = chill(false);

    tabs[0]?.parentElement?.addEventListener('click', onTab);
    dots?.addEventListener('click', onDot);
    root.addEventListener('keydown', onKey);
    wall.addEventListener('touchstart', onStart, { passive: true });
    wall.addEventListener('touchend', onEnd, { passive: true });
    wall.addEventListener('pointerenter', onIn);
    wall.addEventListener('pointerleave', onOut);
    wall.addEventListener('focusin', onIn);
    wall.addEventListener('focusout', onOut);

    // --- when it runs --------------------------------------------------------
    // The middle half of the screen: the wall plays while it is being looked
    // at, whatever the screen's height, and stops the moment it is not.
    const watch = new IntersectionObserver((entries) => {
        open = entries[entries.length - 1].isIntersecting;
        if (!open) { stop(); land(); return; }
        if (!seen) { seen = true; countUp(); show(tab, page, home).then(tick); return; }
        if (home) tick();
    }, { rootMargin: '-25% 0px -25% 0px' });
    watch.observe(el);

    const onHide = () => { if (document.hidden) { stop(); land(); } else if (open && home) tick(); };
    document.addEventListener('visibilitychange', onHide);

    show(0, 0, false); // the resting page, before the section is reached

    return {
        /** The grid is the page size, and only the stylesheet knows it. */
        measure() {
            const st = getComputedStyle(wall);
            const c = Math.max(1, parseInt(st.getPropertyValue('--bw-cols'), 10) || 0);
            const r = Math.max(1, parseInt(st.getPropertyValue('--bw-rows'), 10) || 0);
            if (c === cols && c * r === per) return;
            cols = c;
            per = c * r;
            // The open brand stays open when the grid changes under it.
            const first = groups[tab][page * per] ? page : 0;
            show(tab, Math.min(first, pagesOf(tab) - 1), false);
        },

        update(state) {
            if (!pinned) return;            // the phone wall runs on its own clock
            const was = home;
            at = reduced ? 1 : clamp((state.px - p.flyFrom) / (p.flySpread + p.flyFor));
            home = at >= 1;
            counted(at);
            if (home !== was) {
                if (home) { shown.forEach((c) => { c.style.transform = ''; }); if (open) tick(); }
                else { stop(); land(); }
            }
            if (!home) {
                // Back above the pin the wall resets, so the reader always
                // meets the first industry's first page flying in.
                if (at <= 0 && (tab !== 0 || page !== 0)) show(0, 0, false);
                draw();
            }
        },

        destroy() {
            stop();
            land();
            watch.disconnect();
            document.removeEventListener('visibilitychange', onHide);
            root.removeEventListener('keydown', onKey);
            dots?.removeEventListener('click', onDot);
            tabs[0]?.parentElement?.removeEventListener('click', onTab);
            wall.removeEventListener('touchstart', onStart);
            wall.removeEventListener('touchend', onEnd);
            wall.removeEventListener('pointerenter', onIn);
            wall.removeEventListener('pointerleave', onOut);
            wall.removeEventListener('focusin', onIn);
            wall.removeEventListener('focusout', onOut);
            cards.forEach((c) => { c.hidden = false; c.style.transform = ''; });
        },
    };
}
