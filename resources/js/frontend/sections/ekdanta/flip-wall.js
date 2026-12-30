/**
 * Brand Shelves on phones: industry tabs over a 3 x 3 wall of logo cards.
 *
 * The shelves this replaces drew every logo about 58 x 21 px, too small to
 * read. Nine cards to a page gives each logo roughly 115 x 64 px instead, and
 * the wall pages through an industry a screenful at a time.
 *
 * Markup (brand-shelves.blade.php, the mobile composition only):
 *   [data-m="wall"]        > a card per brand, each data-industry="<tab>"
 *   [data-m="wall-tab"]    one per industry, in order, with
 *   [data-m="wall-tab-count"] inside it
 *   [data-m="wall-dots"]   a button per page of the open industry
 *   [data-m="wall-page"]   "1 / 2"
 *
 * Every brand is in the page already, so the wall reads and the logos load
 * without JavaScript; this only ever hides the cards that are not on the
 * open page. Nothing here reads layout in a frame loop: the flips are Web
 * Animations, and the clock is a timer.
 */
const PER_PAGE = 9;
const COLS = 3;

export default function flipWall(el, { reduced, config, root }) {
    const wall = root.querySelector('[data-m="wall"]');
    const tabs = [...root.querySelectorAll('[data-m="wall-tab"]')];
    if (!wall || !tabs.length) return null; // not the phone composition

    const p = { step: 70, flip: 600, hold: 2500, nudge: 8000, ...(config.scene?.params || {}) };
    const cards = [...wall.children];
    const dots = root.querySelector('[data-m="wall-dots"]');
    const label = root.querySelector('[data-m="wall-page"]');
    const groups = tabs.map((_, i) => cards.filter((c) => Number(c.dataset.industry) === i));
    const pagesOf = (i) => Math.max(1, Math.ceil(groups[i].length / PER_PAGE));

    let tab = 0;
    let page = 0;
    let seen = false;        // the entrance wave has played
    let open = false;        // the section is in the middle of the screen
    let timer = 0;
    let held = 0;            // auto-play paused until this time, after a tap
    let flying = [];
    let seq = 0;             // a tap mid-flip must win over the auto-play behind it

    /** Stop any flip in flight and leave the card as it will rest. */
    function land() {
        flying.forEach((a) => { try { a.cancel(); } catch { /* already gone */ } });
        flying = [];
    }

    /** The nine cards of a page, in reading order. */
    const pageOf = (i, n) => groups[i].slice(n * PER_PAGE, n * PER_PAGE + PER_PAGE);

    /** Where the auto-play goes after a page: the next one, else the next tab. */
    const after = (i, n) => (n < pagesOf(i) - 1 ? [i, n + 1] : [(i + 1) % tabs.length, 0]);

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
        paint();

        if (!wave || reduced) return;
        flying = want.map((card, i) => {
            const turn = card.animate(
                [{ transform: 'perspective(600px) rotateY(-90deg)', opacity: 0 },
                 { transform: 'perspective(600px) rotateY(0deg)', opacity: 1 }],
                { duration: p.flip, delay: (Math.floor(i / COLS) + (i % COLS)) * p.step, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' },
            );
            turn.finished.then(() => { flying = flying.filter((a) => a !== turn); }).catch(() => {});
            return turn;
        });

        ready(pageOf(...after(tab, page)));  // fetch the page after this one now
    }

    /** The tab counts run up from 0 with the first wave. */
    function countUp() {
        if (reduced) return;    // the markup already shows the real numbers
        const ends = tabs.map((t) => Number(t.querySelector('[data-m="wall-tab-count"]')?.textContent || 0));
        const started = performance.now();
        const run = (now) => {
            const at = Math.min(1, (now - started) / 900);
            tabs.forEach((t, i) => {
                const slot = t.querySelector('[data-m="wall-tab-count"]');
                if (slot) slot.textContent = String(Math.round(ends[i] * at));
            });
            if (at < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
    }

    function next() {
        return show(...after(tab, page), true);
    }

    function tick() {
        clearTimeout(timer);
        timer = setTimeout(() => {
            const wait = Math.max(0, held - Date.now());
            if (!open || document.hidden || reduced) return;            // the observer restarts it
            if (wait) { timer = setTimeout(tick, wait); return; }
            next().then(tick);
        }, p.hold);
    }

    function stop() { clearTimeout(timer); timer = 0; }

    /** A tap or a swipe owns the wall for a while. */
    function nudged() { held = Date.now() + p.nudge; }

    // --- the reader's controls -------------------------------------------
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
        const at = tabs.indexOf(document.activeElement);
        if (at < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
        e.preventDefault();
        const to = (at + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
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

    tabs[0]?.parentElement?.addEventListener('click', onTab);
    dots?.addEventListener('click', onDot);
    root.addEventListener('keydown', onKey);
    wall.addEventListener('touchstart', onStart, { passive: true });
    wall.addEventListener('touchend', onEnd, { passive: true });

    // --- when it runs ------------------------------------------------------
    // The middle half of the screen: the wall plays while it is being looked
    // at, whatever the phone's height, and stops the moment it is not.
    const watch = new IntersectionObserver((entries) => {
        open = entries[entries.length - 1].isIntersecting;
        if (!open) { stop(); land(); return; }
        if (!seen) { seen = true; countUp(); show(tab, page, true).then(tick); return; }
        tick();
    }, { rootMargin: '-25% 0px -25% 0px' });
    watch.observe(el);

    const onHide = () => { if (document.hidden) { stop(); land(); } else if (open) tick(); };
    document.addEventListener('visibilitychange', onHide);

    show(0, 0, false); // the resting page, before the section is reached

    return {
        update() {},   // the wall runs on its own clock, not on the scroll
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
            cards.forEach((c) => { c.hidden = false; });
        },
    };
}
