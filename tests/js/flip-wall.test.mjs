// Ekdanta · Brand Shelves: the flip wall, on every device. Run with
// `npm run test:js`.
//
// A page of cards at a time out of every brand in the page — nine on a phone,
// eighteen on a laptop. What has to be right is
// the paging: the nine shown are the right nine of the open industry, the
// auto-play walks to the end of an industry and then to the next tab, and a
// tap always wins over the auto-play running behind it. The flips themselves
// are Web Animations, which jsdom has none of, so they are counted, not drawn.
// Desktop and tablets add the pinned assembly: the cards arrive scattered and
// fly into the grid over the first half of the pin, scrubbed by the scroll.
// jsdom has no img.decode() either, so one test supplies one that never
// settles — the stalled logo the wall has to survive.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const flipWall = (await import('../../resources/js/frontend/sections/ekdanta/flip-wall.js')).default;
const motion = JSON.parse(readFileSync(new URL('../../resources/motion/ekdanta/brand-shelves.json', import.meta.url), 'utf8'));

const COUNTS = [10, 9, 4, 1];   // two pages, then a full one, a part one, a single
const NAMES = ['Manufacturing', 'Food and beverage', 'Retail', 'Services'];
const delay = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** Wait for something to become true, rather than for a number of milliseconds. */
async function until(cond, ms = 400) {
    for (let t = 0; t < ms; t += 4) { if (cond()) return true; await delay(4); }
    return false;
}

/** The mobile composition's markup, as brand-shelves.blade.php writes it. */
function wall(counts = COUNTS, { cols = 3, rows = 3, cls = 'ek-bw' } = {}) {
    const tabs = counts.map((n, i) => `<button type="button" role="tab" data-m="wall-tab"
        aria-selected="${i === 0}">${NAMES[i]} <b data-m="wall-tab-count">${n}</b></button>`).join('');
    const cards = counts.flatMap((n, i) => Array.from({ length: n }, (_, j) =>
        `<div class="ek-bw__card" data-industry="${i}"${i > 0 || j >= cols * rows ? ' hidden' : ''}>
            <img alt="${NAMES[i]} ${j + 1}"></div>`)).join('');

    // The grid is the page size, and the stylesheet states it; inline here is
    // the only way jsdom can report a custom property back.
    const dom = new JSDOM(`<!DOCTYPE html><body><section class="ek-brand-shelves"><div class="${cls}">
        <div class="ek-bw__tabs" role="tablist">${tabs}</div>
        <div class="ek-bw__wall" data-m="wall" role="tabpanel" style="--bw-cols: ${cols}; --bw-rows: ${rows}">${cards}</div>
        <div class="ek-bw__pager"><div class="ek-bw__dots" data-m="wall-dots"></div>
        <span data-m="wall-page">1 / 1</span></div></div></section></body>`);

    const { window } = dom;
    globalThis.document = window.document;
    // jsdom reports every document as hidden ("prerender"), and the wall is
    // right not to play in a hidden tab; make it visible so it will.
    let hidden = false;
    Object.defineProperty(window.document, 'hidden', { get: () => hidden, configurable: true });
    globalThis.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 0);
    // measure() reads the grid's own columns and rows back off the element.
    globalThis.getComputedStyle = (el) => window.getComputedStyle(el);

    // Element.animate: jsdom has no Web Animations, so stand in for it.
    const flips = [];
    window.Element.prototype.animate = function animate(frames, opts) {
        const a = { frames, opts, cancelled: false, cancel() { this.cancelled = true; }, finished: new Promise(() => {}) };
        flips.push(a);
        return a;
    };

    let fire = () => {};
    globalThis.IntersectionObserver = class {
        constructor(cb) { fire = (on) => cb([{ isIntersecting: on }]); }
        observe() {}
        disconnect() {}
    };

    const root = window.document.querySelector(`.${cls}`);
    return {
        window, root, flips,
        enter: () => fire(true),
        leave: () => fire(false),
        hide: (on) => {
            hidden = on;
            window.document.dispatchEvent(new window.Event('visibilitychange'));
        },
        tabs: [...root.querySelectorAll('[data-m="wall-tab"]')],
        /** Whose logos are on the wall, in reading order. */
        shown: () => [...root.querySelectorAll('[data-m="wall"] > *')].filter((c) => !c.hidden)
            .map((c) => c.querySelector('img').alt),
        label: () => root.querySelector('[data-m="wall-page"]').textContent,
        dots: () => [...root.querySelectorAll('[data-m="wall-dots"] > *')],
        counts: () => [...root.querySelectorAll('[data-m="wall-tab-count"]')]
            .map((b) => Number((b.querySelector('[aria-hidden="true"]') || b).textContent)),
        /** What a screen reader is told, which never ticks. */
        readCounts: () => [...root.querySelectorAll('[data-m="wall-tab-count"] .visually-hidden')].map((b) => Number(b.textContent)),
        cards: () => [...root.querySelectorAll('[data-m="wall"] > *')],
    };
}

// Quick on purpose: the real 2.5 s hold is asserted against the shipped config
// below, and every test here is about which nine cards are on the wall.
const quick = { scene: { params: { step: 0, flip: 5, hold: 20, nudge: 60 } } };
const open = (w, cfg = quick, reduced = false) =>
    flipWall(w.root.closest('section'), { reduced, config: cfg, root: w.root });

// The pinned wall, with the assembly window the shipped config uses.
const PIN = {
    stage: { pin: true, length: 900 },
    scene: { params: { ...quick.scene.params, flyFrom: 0, flySpread: 230, flyFor: 180 } },
};
/** A card still carries a transform, so it is not home yet. */
const away = (w) => w.cards().filter((c) => !c.hidden && c.style.transform !== '').length;

test('the shipped phone config holds each page for about 2.5 s', () => {
    const p = motion.mobile.scene.params;
    assert.ok(p.hold >= 2000 && p.hold <= 3000, `each page is held about 2.5 s (${p.hold})`);
    assert.ok(p.flip >= 400 && p.flip <= 800, `a flip takes about 600 ms (${p.flip})`);
    assert.ok(p.step >= 50 && p.step <= 100, `the wave steps about 70 ms (${p.step})`);
    assert.ok(p.nudge >= 5000, `a tap owns the wall for a while (${p.nudge})`);
});

test('the first nine of the open industry are on the wall, and nothing else', async () => {
    const w = wall();
    const scene = open(w);
    await delay(10);

    assert.deepEqual(w.shown(), Array.from({ length: 9 }, (_, i) => `Manufacturing ${i + 1}`));
    assert.equal(w.label(), '1 / 2', 'two pages of sixteen... of ten');
    assert.equal(w.dots().length, 2, 'one dot per page');
    assert.equal(w.flips.length, 0, 'the resting page does not flip in');
    scene.destroy();
});

test('the entrance wave flips in nine cards and runs the counts up', async () => {
    const w = wall();
    const scene = open(w);
    await delay(10);
    w.counts();                                   // the markup's own numbers
    w.enter();
    await delay(20);

    assert.equal(w.flips.length, 9, 'one flip per card');
    const delays = w.flips.map((f) => f.opts.delay);
    assert.deepEqual(delays, [0, 0, 0, 0, 0, 0, 0, 0, 0], 'stepped by the config (0 here)');
    assert.ok(w.flips.every((f) => /rotateY\(-90deg\)/.test(f.frames[0].transform)), 'turned edge-on to start');
    assert.ok(w.flips.every((f) => f.frames[0].opacity === 0), 'and blank');

    // The page after this one is fetched during the hold, so a flip never has
    // to wait for the network.
    // jsdom has no `loading` attribute to reflect into, so read the property.
    const eager = [...w.root.querySelectorAll('[data-m="wall"] img')]
        .filter((i) => i.loading === 'eager').map((i) => i.alt);
    assert.ok(eager.includes('Manufacturing 10'), `the next page is already loading (${eager.length} images)`);
    scene.destroy();
});

test('the wave steps across the diagonal, top-left first', async () => {
    const w = wall();
    const scene = open(w, { scene: { params: { step: 70, flip: 5, hold: 9999 } } });
    w.enter();
    await delay(20);

    // row + column, times the step: the top-left card goes first, the
    // bottom-right last, and the anti-diagonal moves as one.
    assert.deepEqual(w.flips.map((f) => f.opts.delay), [0, 70, 140, 70, 140, 210, 140, 210, 280]);
    scene.destroy();
});

test('auto-play walks the pages, then moves to the next tab', async () => {
    const w = wall();
    const scene = open(w);
    // What it shows, in the order it shows it — not what it shows at a moment,
    // which depends on how the timers happen to land.
    const walk = [];
    const mark = () => {
        const at = `${w.tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')}: ${w.label()}`;
        if (walk.at(-1) !== at) walk.push(at);
    };

    await until(() => w.label() === '1 / 2');                      // the resting page
    w.enter();
    for (let i = 0; i < 70; i++) { mark(); await delay(3); }       // ~210 ms of auto-play
    scene.destroy();

    assert.deepEqual(walk.slice(0, 4), ['0: 1 / 2', '0: 2 / 2', '1: 1 / 1', '2: 1 / 1'],
        'the last page of an industry is followed by the next tab');
});

test('it loops back to the first tab after the last', async () => {
    const w = wall([1, 1, 1, 1]);
    const scene = open(w);
    w.enter();
    assert.ok(await until(() => w.tabs[3].getAttribute('aria-selected') === 'true'),
        'it reaches the last tab');
    assert.ok(await until(() => w.tabs[0].getAttribute('aria-selected') === 'true'),
        'and then rounds to the start again');
    scene.destroy();
});

test('it stops while the section is off screen, and while the tab is hidden', async () => {
    const w = wall();
    const scene = open(w);
    w.enter();
    await delay(30);
    const moved = w.label();

    w.leave();
    await delay(80);
    assert.equal(w.label(), moved, 'nothing moves off screen');

    w.enter();
    assert.ok(await until(() => w.label() !== moved), 'and it picks up again');
    scene.destroy();
});

test('tapping a tab opens that industry at its first page', async () => {
    const w = wall();
    const scene = open(w);
    w.enter();
    await delay(30);

    w.tabs[2].click();
    await delay(10);
    assert.equal(w.tabs[2].getAttribute('aria-selected'), 'true');
    assert.deepEqual(w.shown(), ['Retail 1', 'Retail 2', 'Retail 3', 'Retail 4'], 'a part page shows only what it has');
    assert.equal(w.dots().length, 1, 'one page, one dot');
    assert.equal(w.label(), '1 / 1');
    scene.destroy();
});

test('a tap wins over the auto-play running behind it', async () => {
    const w = wall();
    const scene = open(w);
    w.enter();
    await delay(19);                              // the next page is about to fire
    w.tabs[3].click();                            // and the reader taps
    await delay(40);

    assert.deepEqual(w.shown(), ['Services 1'], 'the tapped industry is the one on the wall');
    assert.equal(w.tabs[3].getAttribute('aria-selected'), 'true');
    scene.destroy();
});

test('a tap holds the auto-play off for a while', async () => {
    const w = wall();
    const scene = open(w, { scene: { params: { step: 0, flip: 5, hold: 10, nudge: 120 } } });
    w.enter();
    await delay(20);
    w.tabs[1].click();
    await delay(60);                              // well past the hold, inside the nudge

    assert.deepEqual(w.shown()[0], 'Food and beverage 1', 'still on the tapped page');
    scene.destroy();
});

test('and lets go when the hold runs out, not a page later', async () => {
    // The wait after a tap is the nudge, not the nudge plus another hold:
    // with a 3 s hold that would keep the reader waiting 11 s, not 8.
    const w = wall();
    const scene = open(w, { scene: { params: { step: 0, flip: 5, hold: 200, nudge: 120 } } });
    w.enter();
    await delay(20);
    w.tabs[1].click();
    await delay(190);                             // past the nudge, inside one more hold

    // Food and beverage is one page, so the turn goes on to the next tab.
    assert.deepEqual(w.shown()[0], 'Retail 1', 'the auto-play is going again');
    scene.destroy();
});

test('tapping a dot jumps to that page', async () => {
    const w = wall();
    const scene = open(w);
    await delay(10);

    w.dots()[1].click();
    await delay(10);
    assert.deepEqual(w.shown(), ['Manufacturing 10']);
    assert.equal(w.dots()[1].getAttribute('aria-current'), 'true', 'and the dot marks it');
    scene.destroy();
});

test('swiping pages forward and back, wrapping at both ends', async () => {
    const w = wall();
    const scene = open(w, { scene: { params: { step: 0, flip: 5, hold: 9999, nudge: 0 } } });
    const el = w.root.querySelector('[data-m="wall"]');
    const swipe = async (dx, dy = 0) => {
        const touch = (type, x, y) => el.dispatchEvent(Object.assign(
            new w.window.Event(type, { bubbles: true }), { changedTouches: [{ clientX: x, clientY: y }] },
        ));
        touch('touchstart', 200, 300);
        touch('touchend', 200 + dx, 300 + dy);
        await delay(10);
    };
    await delay(10);

    await swipe(-20);
    assert.equal(w.label(), '1 / 2', 'a short drag is not a swipe');
    await swipe(-60, 120);
    assert.equal(w.label(), '1 / 2', 'and neither is a scroll down the page');

    await swipe(-120);
    assert.equal(w.label(), '2 / 2', 'left: on a page');
    await swipe(120);
    assert.equal(w.label(), '1 / 2', 'right: back a page');
    await swipe(120);
    assert.equal(w.tabs[3].getAttribute('aria-selected'), 'true', 'right from the first page: the tab before');
    await swipe(-120);
    assert.equal(w.tabs[0].getAttribute('aria-selected'), 'true', 'left from the last: round again');
    scene.destroy();
});

test('the arrow keys walk the tablist', async () => {
    const w = wall();
    const scene = open(w);
    await delay(10);

    w.tabs[0].focus();
    w.root.dispatchEvent(new w.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await delay(10);
    assert.equal(w.tabs[1].getAttribute('aria-selected'), 'true');
    assert.equal(w.tabs[1].tabIndex, 0, 'and it is the one the tab key reaches');
    assert.equal(w.tabs[0].tabIndex, -1);
    scene.destroy();
});

test('reduced motion shows a settled wall, the real counts, and never plays', async () => {
    const w = wall();
    const scene = open(w, quick, true);
    w.enter();
    await delay(80);

    assert.equal(w.flips.length, 0, 'no flips at all');
    assert.deepEqual(w.counts(), COUNTS, 'the counts show their values straight away');
    assert.deepEqual(w.shown()[0], 'Manufacturing 1', 'and it stays on the first page');
    assert.equal(w.label(), '1 / 2');

    w.tabs[1].click();                            // the controls still work
    await delay(10);
    assert.deepEqual(w.shown()[0], 'Food and beverage 1');
    assert.equal(w.flips.length, 0, 'still without a flip');
    scene.destroy();
});

test('one industry with nothing in it is not a tab, and never breaks the loop', async () => {
    const w = wall([3]);                          // the view only writes tabs that have brands
    const scene = open(w);
    w.enter();
    await delay(60);

    assert.deepEqual(w.shown(), ['Manufacturing 1', 'Manufacturing 2', 'Manufacturing 3']);
    assert.equal(w.label(), '1 / 1', 'one page, and the auto-play rests on it');
    scene.destroy();
});

test('destroy puts every brand back on the page', async () => {
    const w = wall();
    const scene = open(w);
    w.enter();
    await delay(20);
    scene.destroy();

    assert.equal(w.shown().length, COUNTS.reduce((a, b) => a + b), 'nothing is left hidden');
    const was = w.label();
    await delay(60);
    assert.equal(w.label(), was, 'and the clock is stopped');
});

test('it stops while the browser tab is hidden', async () => {
    const w = wall();
    const scene = open(w);
    w.enter();
    await until(() => w.label() === '2 / 2');

    w.hide(true);
    const parked = w.label();
    await delay(80);
    assert.equal(w.label(), parked, 'a hidden tab plays nothing');

    w.hide(false);
    assert.ok(await until(() => w.label() !== parked), 'and it picks up when it comes back');
    scene.destroy();
});

test('a logo that never decodes does not freeze the wall', async () => {
    const w = wall();
    // The first card's image never finishes decoding, as on a stalled network.
    w.root.querySelector('[data-m="wall"] img').decode = () => new Promise(() => {});
    const scene = open(w, { scene: { params: { step: 0, flip: 20, hold: 20, nudge: 0 } } });
    w.enter();

    assert.ok(await until(() => w.shown().length === 9), 'the page still turns over');
    assert.ok(await until(() => w.label() === '2 / 2'), 'and the auto-play keeps walking');
    scene.destroy();
});

// --- desktop and tablets: the pinned assembly ------------------------------

test('the shipped pinned config settles the wall by the middle of the pin', () => {
    for (const device of ['desktop', 'tablet']) {
        const c = motion[device];
        const p = c.scene.params;
        assert.equal(c.stage.pin, true, `${device} is pinned`);
        assert.ok(c.stage.length >= 800 && c.stage.length <= 950, `${device} pins for about one screen (${c.stage.length})`);
        // The whole assembly has to be done by the half-way point, or the
        // reader watches it finish on the way out of the section.
        const window_ = p.flyFrom + p.flySpread + p.flyFor;
        assert.ok(window_ <= c.stage.length / 2, `${device} is home by mid-pin (${window_} of ${c.stage.length / 2})`);
        assert.ok(p.hold >= 2500 && p.hold <= 3500, `${device} holds a page about 3 s (${p.hold})`);
        for (const [id, t] of Object.entries(c.tracks)) {
            assert.equal(t.trigger, 'scrub', `${device} ${id} follows the scroll`);
            assert.ok(t.range[1] <= c.stage.length / 2, `${device} ${id} is done by mid-pin (${t.range[1]})`);
        }
    }
});

test('a reader meets the pinned wall with the cards scattered and fully opaque', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN);
    scene.measure();
    await delay(10);

    scene.update({ px: -400 });
    assert.equal(away(w), w.shown().length, 'every card is away from its slot');
    assert.ok(w.cards().every((c) => c.style.opacity === ''), 'and none of them is faded');
    assert.deepEqual(w.counts(), [0, 0, 0, 0], 'the counts have not started');
    assert.deepEqual(w.readCounts(), [20, 9, 4, 1], 'but a screen reader is told the real numbers');
    scene.destroy();
});

test('the cards fly home over the first half of the pin and hold to its end', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN);
    scene.measure();
    await delay(10);

    scene.update({ px: 0 });
    assert.equal(away(w), w.shown().length, 'at the start of the pin, nothing has moved yet');
    scene.update({ px: 205 });
    assert.ok(away(w) > 0 && away(w) < w.shown().length, `half way through, some are home (${away(w)} still flying)`);
    scene.update({ px: 410 });
    assert.equal(away(w), 0, 'by the end of the window every card is on its slot');
    assert.deepEqual(w.counts(), [20, 9, 4, 1], 'and the counts are at their totals');
    scene.update({ px: 890 });
    assert.equal(away(w), 0, 'and it holds to the end of the pin');
    assert.deepEqual(w.counts(), [20, 9, 4, 1]);
    scene.destroy();
});

test('scrolling back up scatters it again, and never leaves a card faded', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN);
    scene.measure();
    await delay(10);

    scene.update({ px: 500 });
    for (let px = 500; px >= -300; px -= 25) {
        scene.update({ px });
        assert.ok(w.cards().every((c) => c.style.opacity === ''), `nothing is faded at ${px}`);
    }
    assert.equal(away(w), w.shown().length, 'it ends fully scattered');
    assert.deepEqual(w.counts(), [0, 0, 0, 0], 'with the counts back at nought');

    scene.update({ px: 500 });
    assert.equal(away(w), 0, 'and it settles again on the way down');
    scene.destroy();
});

test('back above the pin it returns to the first industry', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN);
    scene.measure();
    await delay(10);
    scene.update({ px: 500 });

    w.tabs[2].dispatchEvent(new w.window.Event('click', { bubbles: true }));
    await until(() => w.shown()[0]?.startsWith('Retail'));
    assert.ok(w.shown()[0].startsWith('Retail'), 'a click opened the third industry');

    scene.update({ px: -500 });
    await until(() => w.shown()[0]?.startsWith('Manufacturing'));
    assert.ok(w.shown()[0].startsWith('Manufacturing'), 'back above the pin, the first industry is ready again');
    scene.destroy();
});

test('the auto-flip waits until the cards are home', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN);
    scene.measure();
    await delay(10);
    w.enter();

    scene.update({ px: 100 });              // still flying
    const mid = w.label();
    await delay(60);
    assert.equal(w.label(), mid, 'it does not page while the cards are still arriving');

    scene.update({ px: 500 });              // home
    assert.ok(await until(() => w.label() !== mid, 300), `and starts once they are (${mid} -> ${w.label()})`);
    scene.destroy();
});

test('a resize re-pages the wall to the grid it is drawn to', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN);
    scene.measure();
    await delay(10);
    assert.equal(w.shown().length, 18, 'eighteen to a page across six columns');
    assert.equal(w.label(), '1 / 2');

    w.root.querySelector('[data-m="wall"]').style.setProperty('--bw-cols', '3');
    w.root.querySelector('[data-m="wall"]').style.setProperty('--bw-rows', '4');
    scene.measure();
    await delay(10);
    assert.equal(w.shown().length, 12, 'twelve to a page across three');
    assert.equal(w.label(), '1 / 2', 'and the pager follows');
    scene.destroy();
});

test('reduced motion shows the pinned wall settled, with the real counts', async () => {
    const w = wall([20, 9, 4, 1], { cols: 6, rows: 3 });
    const scene = open(w, PIN, true);
    scene.measure();
    await delay(10);

    scene.update({ px: -600 });
    assert.equal(away(w), 0, 'the cards are in the grid before the pin as well');
    assert.deepEqual(w.counts(), [20, 9, 4, 1], 'and the counts read their totals at once');
    assert.equal(w.flips.length, 0, 'nothing flips');
    scene.destroy();
});
