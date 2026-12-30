// Ekdanta · Brand Shelves, the phone choreography. Run with `npm run test:js`.
//
// On phones the logos settle on a clock instead of the scroll, so a visitor
// who stops scrolling can never be left with logos hanging over the shelf
// labels and every count at 0. These run the real scene against the real
// shipped motion config.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const scatterToSlots = (await import('../../resources/js/frontend/sections/ekdanta/scatter-to-slots.js')).default;
const motion = JSON.parse(readFileSync(new URL('../../resources/motion/ekdanta/brand-shelves.json', import.meta.url), 'utf8'));

const SHELVES = [16, 8, 8, 12]; // Manufacturing, Food and beverage, Retail, Services
const UNIT = 0.8;
// What ekdanta/_brand-shelves.scss works out on a short phone, in screen px.
const CSS = { '--u': '0.8', '--ek-bs-x0': '-30px', '--ek-bs-x1': '150px', '--ek-bs-slot': '120px' };

/** Just enough DOM for the scene: it only reads datasets and writes styles. */
function stage(cssVars = CSS) {
    const tiles = [];
    SHELVES.forEach((n, s) => {
        for (let j = 0; j < n; j++) tiles.push({ dataset: { shelf: String(s), col: String(s % 2) }, style: {} });
    });
    const counts = SHELVES.map(() => ({ textContent: '' }));
    const fills = SHELVES.map(() => ({ style: {} }));
    const art = {};
    globalThis.getComputedStyle = (el) => ({ getPropertyValue: (n) => (el === art ? cssVars[n] ?? '' : '') });
    return {
        tiles,
        counts,
        fills,
        root: {
            querySelector: (sel) => (sel === '[data-m="tiles"]' ? { children: tiles } : sel === '.ek-art' ? art : null),
            querySelectorAll: (sel) => (sel === '[data-m="shelf-count"]' ? counts : sel === '[data-m="shelf-fill"]' ? fills : []),
        },
    };
}

/** A clock we drive by hand, so "two seconds later" needs no waiting. */
function clock() {
    let now = 0;
    let queue = [];
    globalThis.requestAnimationFrame = (fn) => queue.push(fn);
    globalThis.cancelAnimationFrame = () => { queue = []; };
    Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true, writable: true });
    return (ms, frame = 16) => {
        for (let t = 0; t < ms; t += frame) {
            now += frame;
            queue.splice(0).forEach((fn) => fn(now));
        }
    };
}

const phone = (s, reduced = false) => scatterToSlots(null, {
    device: 'mobile', reduced, u: UNIT, config: motion.mobile, root: s.root,
});

const landed = (s) => s.counts.map((c) => Number(c.textContent));
/** The scene rounds to 0.1 screen px, so compare positions with a tolerance. */
const near = (got, want, msg) => assert.ok(Math.abs(got - want) < 0.2, `${msg}: ${got} is not about ${want}`);

/** A tile's x back in design px (the scene writes screen px). */
const x = (tile, u = UNIT) => Number(/translate\(([-\d.]+)px/.exec(tile.style.transform)[1]) / u;

test('the shipped phone config drives the clock, and leaves the stage unpinned', () => {
    const p = motion.mobile.scene.params;
    assert.equal(motion.mobile.stage.pin, false, 'no long pinned scroll on phones');
    assert.ok(p.settleFor > 0 && p.settleFor <= 2200, 'settles within about two seconds');
    assert.ok(p.scatterFor >= 600 && p.scatterFor <= 800, 'scatters back in 0.6–0.8 s');
    assert.ok(p.exitAt < p.enterAt, 'the two thresholds cannot flip on a nudge');
    // Desktop and tablets keep the scroll-linked motion, with no clock at all.
    for (const device of ['desktop', 'tablet']) {
        assert.equal(motion[device].scene.params.settleFor, undefined, `${device} has no clock`);
        assert.equal(motion[device].stage.pin, true, `${device} stays pinned`);
        for (const t of Object.values(motion[device].tracks)) assert.equal(t.trigger, 'scrub', `${device} stays scrubbed`);
    }
});

test('the logos settle on their own, without the visitor scrolling again', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s);

    // Nothing has arrived before the shelves come into view.
    assert.deepEqual(landed(s), [0, 0, 0, 0]);

    scene.update({ px: motion.mobile.scene.params.enterAt }, { u: UNIT }); // half the stage on screen
    tick(motion.mobile.scene.params.settleFor + 100);                     // and then nobody touches anything

    assert.deepEqual(landed(s), SHELVES, 'every shelf ends at its real total');
    s.fills.forEach((f, i) => assert.equal(f.style.transform, 'scaleX(1.000)', `shelf ${i} bar full`));
    s.tiles.forEach((t, i) => assert.equal(t.style.opacity, '1.000', `logo ${i} is visible`));
});

test('the counts climb while the logos are still landing', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s);

    scene.update({ px: -400 }, { u: UNIT });
    tick(1200);
    const half = landed(s).reduce((a, b) => a + b, 0);
    assert.ok(half > 0 && half < 44, `some but not all have landed (got ${half})`);

    tick(1200);
    assert.deepEqual(landed(s), SHELVES, 'and they finish at the totals');
});

test('scrolling back up past the start scatters them, coming back settles them again', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s);
    const { scatterFor, settleFor, enterAt, exitAt } = motion.mobile.scene.params;

    scene.update({ px: enterAt }, { u: UNIT });
    tick(settleFor + 100);
    assert.deepEqual(landed(s), SHELVES);

    scene.update({ px: exitAt - 1 }, { u: UNIT });
    tick(scatterFor + 100);
    assert.deepEqual(landed(s), [0, 0, 0, 0], 'back to their loose positions');

    scene.update({ px: enterAt }, { u: UNIT });
    tick(settleFor + 100);
    assert.deepEqual(landed(s), SHELVES, 'and they settle again');
});

test('scrolling down past the section keeps them settled', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s);

    scene.update({ px: motion.mobile.scene.params.enterAt }, { u: UNIT });
    tick(motion.mobile.scene.params.settleFor + 100);
    scene.update({ px: 900 }, { u: UNIT }); // well past the stage
    tick(500);

    assert.deepEqual(landed(s), SHELVES);
});

test('a nudge between the two thresholds never flips the clock', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s);
    const { enterAt, exitAt, settleFor } = motion.mobile.scene.params;

    scene.update({ px: enterAt }, { u: UNIT });
    tick(settleFor + 100);
    scene.update({ px: (enterAt + exitAt) / 2 }, { u: UNIT }); // in between
    tick(400);

    assert.deepEqual(landed(s), SHELVES, 'still settled');
});

test('the logos land in the widened shelves the stylesheet drew', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s);

    scene.update({ px: -400 }, { u: UNIT });
    tick(motion.mobile.scene.params.settleFor + 100);

    // --ek-bs-x0 -30px, --ek-bs-x1 150px, --ek-bs-slot 120px, --u 0.8 →
    // design px: left column 1st/2nd logo -37.5 / 112.5, right column 187.5 / 337.5.
    near(x(s.tiles[0]), -37.5, 'left column, first logo in the row');
    near(x(s.tiles[1]), 112.5, 'left column, second logo sits at the shelf\'s far edge');
    near(x(s.tiles[16]), 187.5, 'right column, first logo');
    near(x(s.tiles[17]), 337.5, 'right column, second logo');
});

test('without the stylesheet the logos keep their drawn slots', () => {
    const tick = clock();
    const s = stage({ '--u': '0.8' }); // no --ek-bs-* at all
    const scene = phone(s);

    scene.update({ px: -400 }, { u: UNIT });
    tick(motion.mobile.scene.params.settleFor + 100);

    const [[sx0]] = motion.mobile.scene.params.shelves;
    near(x(s.tiles[0]), sx0, 'the drawn shelf x');
    near(x(s.tiles[1]), sx0 + motion.mobile.scene.params.slot[0], 'the drawn slot');
});

test('reduced motion shows the settled shelves and the final counts at once', () => {
    const tick = clock();
    const s = stage();
    const scene = phone(s, true);

    scene.update({ px: -400 }, { u: UNIT }); // one update, no time passing at all
    assert.deepEqual(landed(s), SHELVES, 'full counts straight away');
    near(x(s.tiles[1]), 112.5, 'on its widened shelf');
    s.tiles.forEach((t, i) => {
        assert.equal(t.style.opacity, '1.000', `logo ${i} visible`);
        assert.ok(!/rotate\(-?[1-9]/.test(t.style.transform), `logo ${i} is not turned`);
    });

    tick(3000);
    assert.deepEqual(landed(s), SHELVES, 'and nothing moves afterwards');
});

test('desktop stays on the scroll, with no clock running', () => {
    const tick = clock();
    const s = stage();
    const scene = scatterToSlots(null, { device: 'desktop', reduced: false, u: 1, config: motion.desktop, root: s.root });

    // Time alone does nothing on desktop.
    tick(4000);
    assert.deepEqual(landed(s), [0, 0, 0, 0]);

    // The scroll, and only the scroll, moves it.
    scene.update({ px: 3000 }, { u: 1 });
    assert.deepEqual(landed(s), SHELVES);
});
