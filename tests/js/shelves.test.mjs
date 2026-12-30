// Ekdanta · Brand Shelves, the logos flying onto their shelves. Run with
// `npm run test:js`.
//
// Tablets and desktop scrub the whole choreography with the scroll. Where the
// shelves are is the view's to say: BrandShelvesSection::layout() sizes them
// from the real logo counts and writes them into data-ek-slots, and the
// tablet composition reads its widths back from the stylesheet. Phones draw
// the flip wall instead — see flip-wall.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const scatterToSlots = (await import('../../resources/js/frontend/sections/ekdanta/scatter-to-slots.js')).default;
const motion = JSON.parse(readFileSync(new URL('../../resources/motion/ekdanta/brand-shelves.json', import.meta.url), 'utf8'));

const SHELVES = [16, 8, 8, 12]; // Manufacturing, Food and beverage, Retail, Services
const UNIT = 0.8;
// The tablet composition, in screen px: shelves at 24 and 206 design units,
// 160 wide, at --u 0.8.
const CSS = { '--u': '0.8', '--ek-bs-x0': '19.2px', '--ek-bs-x1': '164.8px', '--ek-bs-step': '68.8px', '--ek-bs-row': '23.2px' };

// What BrandShelvesSection::layout() writes into data-ek-slots for these four
// counts. Two columns, Manufacturing and Retail down the left; a shelf's top
// is `a` row pitches plus `b` units under the first one. PHPUnit's
// BrandShelvesLayoutTest holds PHP to these same numbers.
const SLOTS = {
    cols: 2, top: 236, head: 26, step: 86, row: 29,
    shelves: [{ x: null, lane: 0, a: 0, b: 0 }, { x: null, lane: 1, a: 0, b: 0 },
              { x: null, lane: 0, a: 8, b: 38 }, { x: null, lane: 1, a: 4, b: 38 }],
};
const DESKTOP_SLOTS = {
    cols: 2, top: 236, head: 64, step: 147, row: 58,
    shelves: [96, 418, 740, 1062].map((x, i) => ({ x, lane: i, a: 0, b: 0 })),
};

/** Just enough DOM for the scene: it only reads datasets and writes styles. */
function stage(cssVars = CSS, slots = SLOTS) {
    const tiles = [];
    SHELVES.forEach((n, s) => {
        for (let j = 0; j < n; j++) tiles.push({ dataset: { shelf: String(s) }, style: {} });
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
            querySelector: (sel) => (sel === '[data-m="tiles"]'
                ? { children: tiles, dataset: { ekSlots: JSON.stringify(slots) } }
                : sel === '.ek-art' ? art : null),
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

const landed = (s) => s.counts.map((c) => Number(c.textContent));
/** The scene rounds to 0.1 screen px, so compare positions with a tolerance. */
const near = (got, want, msg) => assert.ok(Math.abs(got - want) < 0.2, `${msg}: ${got} is not about ${want}`);

/** A tile's x back in design px (the scene writes screen px). */
const x = (tile, u = UNIT) => Number(/translate\(([-\d.]+)px/.exec(tile.style.transform)[1]) / u;

test('the shipped config leaves the shelves to tablets and desktop', () => {
    // Phones draw the wall: no pin, and no shelf track to scrub.
    assert.equal(motion.mobile.stage.pin, false, 'no long pinned scroll on phones');
    assert.equal(motion.mobile.tracks.shelves, undefined, 'and no shelf track');
    // Shelf geometry belongs to the view now, so none of it is left in here.
    for (const device of ['desktop', 'tablet', 'mobile']) {
        for (const gone of ['shelves', 'slot', 'scale']) {
            assert.equal(motion[device].scene.params[gone], undefined, `${device} no longer carries ${gone}`);
        }
    }
    // Desktop and tablets keep the scroll-linked motion, with no clock at all.
    for (const device of ['desktop', 'tablet']) {
        assert.equal(motion[device].stage.pin, true, `${device} stays pinned`);
        for (const t of Object.values(motion[device].tracks)) assert.equal(t.trigger, 'scrub', `${device} stays scrubbed`);
    }
});

test('tablets keep the drawn shelf, at whatever width the stylesheet gives it', () => {
    const tick = clock();
    const s = stage();
    const scene = scatterToSlots(null, { device: 'tablet', reduced: false, u: UNIT, config: motion.tablet, root: s.root });

    scene.update({ px: 3000 }, { u: UNIT });
    near(x(s.tiles[0]), 24, 'the drawn left shelf');
    near(x(s.tiles[1]), 110, 'the second logo sits on the shelf\'s far edge');
    near(x(s.tiles[16]), 206, 'the drawn right shelf');
});

test('with no stylesheet at all the view\'s own layout still places every logo', () => {
    const tick = clock();
    const s = stage({}, DESKTOP_SLOTS); // desktop: no --ek-bs-* are defined
    const scene = scatterToSlots(null, { device: 'desktop', reduced: false, u: 1, config: motion.desktop, root: s.root });

    scene.update({ px: 3000 }, { u: 1 });
    near(x(s.tiles[0], 1), 96, 'the drawn shelf x');
    near(x(s.tiles[1], 1), 243, 'one step across');
    near(x(s.tiles[16], 1), 418, 'the second shelf');
});

test('reduced motion shows the settled shelves and the final counts at once', () => {
    const tick = clock();
    const s = stage();
    const scene = scatterToSlots(null, { device: 'tablet', reduced: true, u: UNIT, config: motion.tablet, root: s.root });

    scene.update({ px: 300 }, { u: UNIT }); // barely into the section
    assert.deepEqual(landed(s), SHELVES, 'full counts straight away');
    near(x(s.tiles[1]), 110, 'already on its shelf');
    s.tiles.forEach((t, i) => {
        assert.equal(t.style.opacity, '1.000', `logo ${i} visible`);
        assert.ok(!/rotate\(-?[1-9]/.test(t.style.transform), `logo ${i} is not turned`);
    });

    tick(3000);
    assert.deepEqual(landed(s), SHELVES, 'and nothing moves afterwards');
});

test('desktop stays on the scroll, with no clock running', () => {
    const tick = clock();
    const s = stage({}, DESKTOP_SLOTS);
    const scene = scatterToSlots(null, { device: 'desktop', reduced: false, u: 1, config: motion.desktop, root: s.root });

    // Time alone does nothing on desktop.
    tick(4000);
    assert.deepEqual(landed(s), [0, 0, 0, 0]);

    // The scroll, and only the scroll, moves it.
    scene.update({ px: 3000 }, { u: 1 });
    assert.deepEqual(landed(s), SHELVES);
});
