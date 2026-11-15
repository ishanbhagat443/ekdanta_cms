// The motion engine (resources/js/frontend/motion) against the real Anime.js
// in jsdom. Run with `npm run test:js` (anime keeps a timer alive, hence --test-force-exit).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html class="js-enabled"><body></body></html>', { pretendToBeVisual: true });
const { window } = dom;
for (const key of ['window', 'document', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle',
    'HTMLElement', 'SVGElement', 'Element', 'Node', 'NodeList', 'HTMLCollection', 'CustomEvent', 'Intl']) {
    globalThis[key] ??= window[key];
}
globalThis.window = window;
globalThis.CustomEvent = window.CustomEvent; // Node has its own, which jsdom rejects
globalThis.document = window.document;
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
// Everything is on screen, so observers report each target at once.
const observed = [];
globalThis.IntersectionObserver = window.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(target) { observed.push(target); this.callback([{ target, isIntersecting: true }]); }
    unobserve() {}
    disconnect() {}
};
globalThis.ResizeObserver = class { observe() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.addEventListener = window.addEventListener.bind(window);
globalThis.location = window.location;

const { Scene, stepState, scaleKeyframes, easeOf } = await import('../../resources/js/frontend/motion/scene.js');
const { animate } = await import('animejs');

function section(html) {
    const el = document.createElement('section');
    el.innerHTML = html;
    document.body.append(el);
    return el;
}

/** A scene with 1 screen px per design px and its top at 0, so update(y) means px = y. */
function scene(el, config, env = {}) {
    const s = new Scene(el, config, { device: 'desktop', reduced: false, u: 1, ...env });
    s.top = 0;
    s.scale = 1;
    s.travel = 1000;
    return s;
}

test('steps hold on each item for the dwell, then ease on', () => {
    const st = { range: [0, 300], dwell: 0.5 };
    assert.equal(stepState(0, st, 4).f, 0);
    assert.equal(stepState(40, st, 4).f, 0, 'still dwelling on item 0');
    const mid = stepState(75, st, 4).f;
    assert.ok(mid > 0 && mid < 1, `easing between items, got ${mid}`);
    assert.equal(stepState(400, st, 4).f, 3, 'clamped to the last item');
    assert.equal(stepState(75, st, 4, true).f, Math.round(mid), 'reduced motion: whole steps only');
    assert.equal(stepState(150, { ...st, ease: 'linear' }, 4).f, 1.5, 'linear: an even glide, no dwell');
});

test('design px scale with the design unit, other values do not', () => {
    assert.deepEqual(scaleKeyframes({ translateY: [40, 0], opacity: [0, 1], rotate: [-8, 0] }, 0.5),
        { translateY: [20, 0], opacity: [0, 1], rotate: [-8, 0] });
    assert.deepEqual(scaleKeyframes({ x: [{ to: 100 }] }, 2), { x: [{ to: 200 }] });
});

test('steps(), cubicBezier() and spring() become real easing functions', () => {
    for (const name of ['steps(4)', 'cubicBezier(0.2,0.8,0.2,1)', 'spring(80,10)', 'spring']) {
        assert.equal(typeof easeOf(name), name.startsWith('spring') ? 'object' : 'function', name);
    }
    assert.equal(easeOf('outCubic'), 'outCubic');

    // The Phase 1 "Springy is linear" bug: halfway through, not at exactly 5.
    const box = { x: 0 };
    const probe = animate(box, { x: 10, ease: easeOf('spring'), autoplay: false });
    probe.seek(probe.duration / 2);
    assert.ok(Math.abs(box.x - 5) > 0.5, `expected a spring curve at 50 %, got ${box.x}`);
});

test('scrub tracks on one property hand over in scroll order', () => {
    const el = section('<h2 data-m="head">Heading</h2>');
    const head = el.querySelector('[data-m="head"]');
    const s = scene(el, {
        tracks: [
            { part: 'head', trigger: 'scrub', keyframes: { opacity: [0, 1] }, range: [-200, 0], ease: 'linear' },
            { part: 'head', trigger: 'scrub', keyframes: { opacity: [1, 0.2] }, range: [400, 600], ease: 'linear' },
        ],
    });
    const at = (px) => { s.update(px); return Number(head.style.opacity); };
    assert.equal(at(-500), 0, 'before its range: the start state');
    assert.equal(at(-100), 0.5);
    assert.equal(at(200), 1, 'between the two tracks: the first one\'s end');
    assert.ok(Math.abs(at(500) - 0.6) < 1e-6);
    assert.ok(Math.abs(at(900) - 0.2) < 1e-6);
    assert.equal(at(-100), 0.5, 'scrolling back up reverses');
    assert.equal(s.focusEnd.get(head), 0, 'keyboard focus: in from 0 …');
    assert.equal(s.focusBefore.get(head), 400, '… until it starts to fade out');
});

test('scrub stagger is in scroll px, one child after another', () => {
    const el = section('<ul data-m="cards"><li>a</li><li>b</li></ul>');
    const [a, b] = el.querySelectorAll('li');
    const s = scene(el, { tracks: [{ part: 'cards', children: true, trigger: 'scrub', keyframes: { opacity: [0, 1] }, range: [0, 100], stagger: 100, ease: 'linear' }] });
    s.update(150);
    assert.equal(Number(a.style.opacity), 1);
    assert.equal(Number(b.style.opacity), 0.5);
    assert.equal(s.focusEnd.get(b), 200, 'keyboard focus knows where the second card is shown');
});

test('steps mark the current item and tell assistive tech', () => {
    const el = section('<ol data-m="list"><li>one</li><li>two</li><li>three</li></ol><p aria-live="polite">Question <span data-ek-step-num="2">01</span> of 03</p>');
    const s = scene(el, { steps: { part: 'list', range: [0, 200], dwell: 0.2 } });
    let heard = null;
    el.addEventListener('ek:step', (e) => { heard = e.detail.index; });
    s.update(200);
    const items = el.querySelectorAll('li');
    assert.ok(items[2].classList.contains('is-active'));
    assert.equal(items[2].getAttribute('aria-current'), 'step');
    assert.equal(items[0].hasAttribute('aria-current'), false);
    assert.equal(heard, 2);
    assert.equal(el.querySelector('[data-ek-step-num]').textContent, '03', 'the live step number follows');
    assert.equal(window.EkMotion, undefined, 'scene.js alone has no global side effects');
});

test('reduced motion shows every scrubbed part in its final state (or as drawn, for reduce "start")', () => {
    const el = section('<p data-m="line">Line</p><span data-m="sticker">*</span><h1 data-m="title">Title</h1>');
    const s = scene(el, {
        tracks: [
            { part: 'line', trigger: 'scrub', keyframes: { opacity: [0, 1] }, range: [300, 600] },
            { part: 'sticker', trigger: 'loop', keyframes: { rotate: [0, 360] }, reduce: 'hide' },
            { part: 'title', trigger: 'scrub', keyframes: { opacity: [1, 0] }, range: [0, 400], reduce: 'start' },
        ],
    }, { reduced: true });
    s.update(0);
    s.update(500);
    assert.equal(Number(el.querySelector('[data-m="line"]').style.opacity), 1);
    assert.equal(el.querySelector('[data-m="sticker"]').style.visibility, 'hidden');
    assert.equal(el.querySelector('[data-m="title"]').style.opacity, '', 'reduce "start": a part that leaves stays as drawn');
});

test('reduced motion "step" tracks switch item by item, without tweening, and keep the stage', () => {
    const el = section('<ul data-m="cards"><li>a</li><li>b</li></ul>');
    const [a, b] = el.querySelectorAll('li');
    const s = scene(el, { stage: { pin: true, length: 1000 }, tracks: [
        { part: 'cards', children: true, trigger: 'scrub', keyframes: { opacity: [0, 1] }, range: [0, 300], stagger: 420, reduce: 'step' },
    ] }, { reduced: true });
    assert.equal(s.pinned, true, 'the stage stays pinned so each item can still be reached');
    s.update(100);
    assert.equal(Number(a.style.opacity), 0, 'before its midpoint: as it starts');
    s.update(200);
    assert.equal(Number(a.style.opacity), 1, 'past its midpoint: done, no in-between');
    assert.equal(Number(b.style.opacity), 0);
    s.update(600);
    assert.equal(Number(b.style.opacity), 1);
});

test('count-up keeps the real number for screen readers', () => {
    const el = section('<strong data-m="stat">10,000+</strong>');
    const s = scene(el, { tracks: [{ part: 'stat', trigger: 'scrub', keyframes: { $count: 'en-IN' }, range: [0, 100], ease: 'linear' }] });
    s.update(50);
    const stat = el.querySelector('[data-m="stat"]');
    assert.equal(stat.querySelector('.visually-hidden').textContent, '10,000+');
    assert.equal(stat.querySelector('[aria-hidden="true"]').textContent, '5,000+');
    s.update(100);
    assert.equal(stat.querySelector('[aria-hidden="true"]').textContent, '10,000+');

    // Rebuilt (EkMotion.refresh): still counts to the real number, not to what it last showed.
    s.destroy();
    const again = scene(el, { tracks: [{ part: 'stat', trigger: 'scrub', keyframes: { $count: 'en-IN' }, range: [0, 100], ease: 'linear' }] });
    again.update(100);
    assert.equal(stat.querySelector('.visually-hidden').textContent, '10,000+');
    assert.equal(stat.querySelector('[aria-hidden="true"]').textContent, '10,000+');

    // Reduced motion: the final number at once, wherever the scroll is (an unpinned
    // stage never scrolls through the whole range).
    again.destroy();
    const still = scene(el, { tracks: [{ part: 'stat', trigger: 'scrub', keyframes: { $count: 'en-IN' }, range: [-150, 1050], ease: 'outCubic' }] }, { reduced: true });
    still.update(0);
    assert.equal(stat.querySelector('[aria-hidden="true"]').textContent, '10,000+');
});

test('older [data-anim] sections still animate, with a real spring', async () => {
    const el = section('<p>Old section</p>');
    el.setAttribute('data-anim', 'fade-up');
    el.setAttribute('data-anim-ease', 'spring');
    await import('../../resources/js/frontend/motion/index.js');

    assert.ok(el.hasAttribute('data-anim-done'), 'the CSS stops hiding it; Anime owns the styles');
    assert.ok(observed.includes(el));
    assert.equal(typeof window.EkMotion.get(el).progress, 'number');
    assert.equal(document.documentElement.classList.contains('ek-ready'), true);
});

test('a track that takes a part away from its drawn state leaves; one that brings it there enters', async () => {
    const { leaves } = await import('../../resources/js/frontend/motion/scene.js');
    assert.equal(leaves({ keyframes: { opacity: [1, 0] } }), true, 'fades out');
    assert.equal(leaves({ keyframes: { translateY: [0, 120] } }), true, 'drifts away (parallax)');
    assert.equal(leaves({ keyframes: { opacity: [0, 1] } }), false, 'fades in');
    assert.equal(leaves({ keyframes: { translateY: ['60px', 0], opacity: [0, 1] } }), false, 'rises in');
    assert.equal(leaves({ keyframes: { translateY: [40, -40] } }), false, 'neither: counted as bringing it in, as before');
});

test('an enter track plays when the part\'s box, before any transform, comes into view', () => {
    const el = section('<div data-m="band" style="transform: translateX(600px)">Designers</div>');
    const band = el.querySelector('[data-m="band"]');
    // jsdom has no layout: the band sits 2000 px down the page and is 100 px tall
    Object.defineProperty(band, 'offsetTop', { value: 2000 });
    Object.defineProperty(band, 'offsetHeight', { value: 100 });
    const s = scene(el, { tracks: [{ part: 'band', trigger: 'enter', keyframes: { translateX: [600, 0] }, duration: 1, ease: 'linear' }] });
    const item = s.entering[0];

    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    s.enter();
    assert.equal(item.waiting[0], true, 'below the screen: still waiting, whatever its transform');

    Object.defineProperty(window, 'scrollY', { value: 1500, configurable: true });
    s.enter();
    assert.equal(item.waiting[0], false, 'its box is on screen (2000 − 1500 < 900 − 80): it plays');
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

test('keyboard focus inside a part still waiting to enter shows it finished at once', () => {
    const el = section('<div data-m="card"><a href="tel:1">Call</a></div>');
    Object.defineProperty(el.querySelector('[data-m="card"]'), 'offsetTop', { value: 5000 });
    const s = scene(el, { tracks: [{ part: 'card', trigger: 'enter', keyframes: { opacity: [0, 1] }, duration: 600, ease: 'linear' }] });
    const item = s.entering[0];
    assert.equal(item.waiting[0], true, 'off screen: waiting');

    s.reveal(el.querySelector('a'));
    assert.equal(item.waiting[0], false, 'it will not play again as it scrolls in');
    assert.equal(item.anim[0].currentTime, item.anim[0].duration, 'at its finished state');
});

test('an enter track inside a scaled group plays when the part shows, not where its unscaled offset puts it', () => {
    const el = section('<ol><li data-m="tip">Tip 3</li></ol>');
    const ol = el.querySelector('ol'), tip = el.querySelector('[data-m="tip"]');
    // a phone drawn at 0.55: the list is 1000 px tall as laid out, 550 px on screen, its top at 100
    Object.defineProperty(ol, 'offsetHeight', { value: 1000 });
    ol.getBoundingClientRect = () => ({ top: 100, height: 550, width: 0 });
    Object.defineProperty(tip, 'offsetParent', { value: ol });
    Object.defineProperty(tip, 'offsetTop', { value: 1000 });
    Object.defineProperty(tip, 'offsetHeight', { value: 100 });
    const s = scene(el, { tracks: [{ part: 'tip', trigger: 'enter', keyframes: { opacity: [0, 1] }, duration: 1, ease: 'linear' }] });

    s.enter();
    assert.equal(s.entering[0].waiting[0], false, 'on screen at 100 + 1000 × 0.55 = 650 (< 900 − 80): it plays');
});

test('a steps list longer than its box scrolls the current item to its middle', () => {
    const el = section('<ol data-m="list"><li>one</li><li>two</li><li>three</li></ol>');
    const list = el.querySelector('ol'), items = el.querySelectorAll('li');
    let tall = 300;
    Object.defineProperty(list, 'scrollHeight', { get: () => tall });
    Object.defineProperty(list, 'clientHeight', { value: 120 });
    items.forEach((li, i) => { Object.defineProperty(li, 'offsetTop', { value: i * 100 }); Object.defineProperty(li, 'offsetHeight', { value: 100 }); });
    let to = null;
    list.scrollTo = (o) => { to = o; };
    const s = scene(el, { steps: { part: 'list', range: [0, 200], dwell: 0.2 } });
    s.update(200);
    assert.equal(to?.top, 200 - (120 - 100) / 2, 'item 3 (at 200) centred in the 120 px box');

    to = null;
    tall = 120; // all fit: the list is left alone
    s.update(0);
    assert.equal(to, null);
});

test('while on screen, a part carried into view without a scroll still enters', async () => {
    const el = section('<div data-m="chip">Quote</div>');
    const chip = el.querySelector('[data-m="chip"]');
    let top = 2000; // below the screen, inside a card that has not slid in yet
    Object.defineProperty(chip, 'offsetTop', { get: () => top });
    Object.defineProperty(chip, 'offsetHeight', { value: 40 });
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    const s = scene(el, { tracks: [{ part: 'chip', trigger: 'enter', keyframes: { opacity: [0, 1] }, duration: 1, ease: 'linear' }] });
    s.setOnScreen(true);
    s.enter();
    assert.equal(s.entering[0].waiting[0], true);

    top = 400; // the card slides in: no scroll event
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(s.entering[0].waiting[0], false, 'found within 250 ms');
    s.setOnScreen(false);
});
