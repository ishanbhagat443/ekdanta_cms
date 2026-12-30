/**
 * Ekdanta · Brand Shelves on phones, checked in a real browser at the six
 * sizes from the round-13 brief. Run against a dev server:
 *   php artisan serve --port=8003
 *   node tests/e2e/brand-shelves.mjs
 */
import { chromium } from 'playwright';

const URL = process.env.EK_URL || 'http://127.0.0.1:8003/';
const SIZES = [[360, 640], [375, 667], [390, 844], [393, 677], [412, 915], [430, 932]];
const PAD = 12;
const TOTALS = { Manufacturing: 16, 'Food and beverage': 8, Retail: 8, Services: 12 };

let failures = 0;
const ok = (cond, label) => {
    if (!cond) { failures++; console.log('    FAIL  ' + label); } else { console.log('    ok    ' + label); }
};
const near = (got, want, tol, label) => ok(Math.abs(got - want) <= tol, `${label} (${got.toFixed(1)}, want ${want}±${tol})`);

/** Everything the checks need, read from the live page in one go. */
const probe = () => {
    const sec = document.querySelector('.ek-brand-shelves');
    const comp = sec.querySelector('[data-ek-comp="mobile"]');
    const art = comp.querySelector('.ek-art');
    const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
    const shelves = [...comp.querySelectorAll('[data-m="shelf"]')].map((s) => ({
        label: s.querySelector('span').textContent.trim(),
        count: Number(s.querySelector('[data-m="shelf-count"]').textContent),
        fill: Number(/scaleX\(([\d.]+)\)/.exec(s.querySelector('[data-m="shelf-fill"]').style.transform)?.[1] ?? 0),
        box: box(s),
        labelEm: (() => { // the glyph band, not the line box
            const el = s.querySelector('span');
            const r = el.getBoundingClientRect();
            const fs = parseFloat(getComputedStyle(el).fontSize);
            return { l: r.left, r: r.right, t: r.top + r.height / 2 - fs / 2, b: r.top + r.height / 2 + fs / 2 };
        })(),
        labelH: s.querySelector('span').getBoundingClientRect().height,
        labelFs: parseFloat(getComputedStyle(s.querySelector('span')).fontSize),
        labelScrollW: s.querySelector('span').scrollWidth,
        labelClientW: s.querySelector('span').clientWidth,
        barBox: box(s.querySelector('[data-m="shelf-fill"]').parentElement),
    }));
    return {
        docScrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        head: box(comp.querySelector('[data-m="brand-head"]')),
        stats: box(comp.querySelector('[data-m="brand-stats"]')),
        statsOpacity: Number(getComputedStyle(comp.querySelector('[data-m="brand-stats"]')).opacity),
        statNumbers: [...comp.querySelectorAll('[data-m="brand-count"]')].map((n) => (n.querySelector('[aria-hidden]') ?? n).textContent.trim()),
        shelves,
        art: box(art),
        tiles: [...comp.querySelector('[data-m="tiles"]').children].map((t) => ({
            shelf: Number(t.dataset.shelf), col: Number(t.dataset.col),
            op: Number(t.style.opacity || 1), box: box(t),
            turned: /rotate\((-?[\d.]+)deg\)/.exec(t.style.transform)?.[1] ?? '0',
        })),
    };
};

const browser = await chromium.launch();

for (const [w, h] of SIZES) {
    console.log(`\n=== ${w} x ${h} ===`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });

    // Scroll the shelves into view, then STOP: nothing else may touch the page.
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45, behavior: 'instant' });
    });
    await page.waitForTimeout(2600); // the clock settles in 2000 ms

    const d = await page.evaluate(probe);

    ok(d.docScrollW <= d.innerW, `no sideways scroll (${d.docScrollW} <= ${d.innerW})`);
    near(d.head.l, PAD, 1, 'head starts at 12 px');
    near(d.head.r, w - PAD, 1, 'head ends at screen - 12 px');
    near(d.stats.l, PAD, 1, 'stats start at 12 px');
    near(d.stats.r, w - PAD, 1, 'stats end at screen - 12 px');

    const left = d.shelves.filter((s) => Math.abs(s.box.l - PAD) < 1);
    ok(left.length === 2, `two shelves in the left column (${left.length})`);
    const right = d.shelves.filter((s) => Math.abs(s.box.r - (w - PAD)) < 1);
    ok(right.length === 2, `two shelves in the right column (${right.length})`);

    for (const s of d.shelves) {
        ok(s.count === TOTALS[s.label], `${s.label}: count ${s.count} = ${TOTALS[s.label]}`);
        ok(s.fill > 0.999, `${s.label}: bar full (scaleX ${s.fill})`);
        ok(s.labelScrollW <= s.labelClientW + 1, `${s.label}: label not cut off (${s.labelScrollW} <= ${s.labelClientW})`);
    }

    // Every logo settled: on its shelf, upright, visible, inside the screen.
    const unsettled = d.tiles.filter((t) => t.op < 0.99 || Math.abs(Number(t.turned)) > 0.5);
    ok(unsettled.length === 0, `all ${d.tiles.length} logos settled and upright (${unsettled.length} not)`);

    const offscreen = d.tiles.filter((t) => t.box.l < PAD - 1 || t.box.r > w - PAD + 1);
    ok(offscreen.length === 0, `no logo outside the 12 px side space (${offscreen.length} outside)`);

    // A logo must never sit on a shelf's label or its count.
    let overlaps = 0;
    let barHits = 0;
    for (const t of d.tiles) {
        for (const s of d.shelves) {
            const hit = (b) => t.box.l < b.r && t.box.r > b.l && t.box.t < b.b && t.box.b > b.t;
            if (hit(s.labelEm)) overlaps++;
            if (hit(s.barBox)) barHits++;
        }
    }
    ok(overlaps === 0, `no logo over a shelf name or count (${overlaps})`);
    ok(barHits === 0, `no logo over a shelf's fill bar (${barHits})`);

    // Each logo inside the shelf it belongs to.
    const strays = d.tiles.filter((t) => {
        const s = d.shelves[t.shelf];
        return !s || t.box.l < s.box.l - 1 || t.box.r > s.box.r + 1;
    });
    ok(strays.length === 0, `every logo inside its own shelf (${strays.length} stray)`);

    for (const s of d.shelves) ok(s.labelH < s.labelFs * 1.6, `${s.label}: fits on one line (${s.labelH.toFixed(1)} vs ${s.labelFs.toFixed(1)} px)`);

    // Read on: with the section framed, the stats row and its count-ups arrive.
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
    });
    await page.waitForTimeout(2400); // its enter tracks run at 1600–2100 ms
    const read = await page.evaluate(probe);
    ok(read.statsOpacity > 0.99, `stats row visible (opacity ${read.statsOpacity})`);
    ok(!read.statNumbers.includes('0'), `no stat stuck at 0 (${read.statNumbers.join(' / ')})`);
    ok(read.shelves.every((s) => s.count === TOTALS[s.label]), 'shelf counts still right');

    // Scroll back up past the start, then come back: they must settle again.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(900);
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45, behavior: 'instant' });
    });
    await page.waitForTimeout(2600);
    const again = await page.evaluate(probe);
    ok(again.shelves.every((s) => s.count === TOTALS[s.label]), 'settles again after scrolling up and back');
    ok(again.tiles.every((t) => t.op > 0.99 && Math.abs(Number(t.turned)) < 0.5), 'no logo left hanging mid-air');

    await ctx.close();
}

// Reduced motion: settled shelves and final counts, with nothing moving.
console.log('\n=== 393 x 677, prefers-reduced-motion: reduce ===');
{
    const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45, behavior: 'instant' });
    });
    await page.waitForTimeout(250); // barely any time at all
    const d = await page.evaluate(probe);
    ok(d.shelves.every((s) => s.count === TOTALS[s.label]), 'final counts straight away');
    ok(d.tiles.every((t) => t.op > 0.99), 'every logo already on its shelf');
    ok(d.tiles.every((t) => Math.abs(Number(t.turned)) < 0.5), 'nothing turned');
    const before = d.tiles.map((t) => t.box.l.toFixed(1)).join();
    await page.waitForTimeout(700);
    const after = (await page.evaluate(probe)).tiles.map((t) => t.box.l.toFixed(1)).join();
    ok(before === after, 'and nothing moves');
    near(d.head.l, PAD, 1, 'head still starts at 12 px');
    await ctx.close();
}

// "Pause animations" (the footer / menu button) must do what reduced motion does.
console.log('\n=== 393 x 677, "Pause animations" ===');
{
    const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    const pressed = await page.evaluate(() => {
        const b = [...document.querySelectorAll('[data-ek-pause]')].find((e) => !e.hidden);
        if (!b) return false;
        b.click();
        return document.documentElement.getAttribute('data-motion') === 'off';
    });
    ok(pressed, 'the pause button switched motion off');
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45, behavior: 'instant' });
    });
    await page.waitForTimeout(250);
    const d = await page.evaluate(probe);
    ok(d.shelves.every((s) => s.count === TOTALS[s.label]), 'final counts straight away');
    ok(d.tiles.every((t) => t.op > 0.99 && Math.abs(Number(t.turned)) < 0.5), 'every logo already on its shelf');
    const before = d.tiles.map((t) => t.box.l.toFixed(1)).join();
    await page.waitForTimeout(700);
    ok((await page.evaluate(probe)).tiles.map((t) => t.box.l.toFixed(1)).join() === before, 'and nothing moves');
    near(d.head.l, PAD, 1, 'head still starts at 12 px');
    await ctx.close();
}

// The shelves no longer hold a long pinned scroll, so the next section has to
// follow straight on.
console.log('\n=== 393 x 677, the section after it ===');
{
    const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    const d = await page.evaluate(() => {
        const sec = document.querySelector('.ek-brand-shelves').closest('.gsm-section');
        const next = sec.nextElementSibling;
        const a = sec.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        return { h: a.height, screen: window.innerHeight, gap: b.top - a.bottom, next: next.className };
    });
    ok(d.next.includes('services-panels'), `the Services panels follow (${d.next.trim().split(/\s+/)[1]})`);
    near(d.gap, 0, 1, 'no gap and no overlap between them');
    near(d.h / d.screen, 1, 0.05, 'the shelves are one screen tall, not a long pinned scroll');
    await ctx.close();
}

// Desktop keeps the scroll-linked motion: nothing lands until the visitor scrolls.
console.log('\n=== 1440 x 900, desktop unchanged ===');
{
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    const read = () => page.evaluate(() => {
        const sec = document.querySelector('.ek-brand-shelves').closest('.gsm-section');
        const comp = document.querySelector('.ek-brand-shelves [data-ek-comp="desktop"]');
        return {
            pinned: getComputedStyle(sec.querySelector('[data-ek-stage]')).position,
            tall: sec.getBoundingClientRect().height / window.innerHeight,
            counts: [...comp.querySelectorAll('[data-m="shelf-count"]')].map((c) => Number(c.textContent)),
        };
    });
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves').closest('.gsm-section');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
    });
    await page.waitForTimeout(600);
    const start = await read();
    ok(start.pinned === 'sticky', 'the desktop stage is still pinned');
    ok(start.tall > 2, `and still a long scroll (${start.tall.toFixed(1)} screens)`);
    ok(start.counts.every((c) => c === 0), 'nothing has landed on time alone');

    await page.evaluate(() => window.scrollBy({ top: window.innerHeight * 2, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const done = await read();
    ok(done.counts.reduce((a, b) => a + b, 0) === 44, `the scroll lands them (${done.counts.join(',')})`);
    await ctx.close();
}

// Tablets draw the same phone composition, so the phone-only rules must not
// reach them: they keep the drawn 24-unit gutters and the scroll-linked motion.
for (const [w, h] of [[820, 1180], [900, 700]]) {
    console.log(`\n=== ${w} x ${h}, tablet untouched ===`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    await page.evaluate(() => {
        const s = document.querySelector('.ek-brand-shelves').closest('.gsm-section');
        window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
    });
    await page.waitForTimeout(2600); // long enough for a clock, if one were running
    const d = await page.evaluate(() => {
        const sec = document.querySelector('.ek-brand-shelves').closest('.gsm-section');
        const comp = [...document.querySelectorAll('.ek-brand-shelves [data-ek-comp]')].find((c) => c.offsetParent !== null);
        const art = comp.querySelector('.ek-art');
        const u = parseFloat(getComputedStyle(art).getPropertyValue('--u'));
        const head = comp.querySelector('[data-m="brand-head"]').getBoundingClientRect();
        return {
            comp: comp.dataset.ekComp,
            pinned: getComputedStyle(sec.querySelector('[data-ek-stage]')).position,
            tall: sec.getBoundingClientRect().height / window.innerHeight,
            counts: [...comp.querySelectorAll('[data-m="shelf-count"]')].map((c) => Number(c.textContent)),
            headFromArt: (head.left - art.getBoundingClientRect().left) / u,
        };
    });
    ok(d.pinned === 'sticky', `the stage is still pinned (${d.pinned})`);
    ok(d.tall > 2, `and still a long scroll (${d.tall.toFixed(1)} screens)`);
    ok(d.counts.every((c) => c === 0), `nothing landed on time alone (${d.counts.join(',')})`);
    near(d.headFromArt, 24, 1.5, 'the head keeps the drawn 24-unit gutter');
    await ctx.close();
}

// A longer industry name (an editor can type one) must wrap, never be cut off.
console.log('\n=== 360 x 640, a long industry name ===');
{
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    const d = await page.evaluate(() => {
        const span = document.querySelector('.ek-brand-shelves [data-ek-comp="mobile"] [data-m="shelf"] span');
        span.textContent = 'Infrastructure and precast concrete';
        const count = span.parentElement.querySelector('[data-m="shelf-count"]').getBoundingClientRect();
        const r = span.getBoundingClientRect();
        const fs = parseFloat(getComputedStyle(span).fontSize);
        return { lines: Math.round(r.height / fs), clipped: span.scrollWidth > span.clientWidth + 1,
                 text: span.textContent, overlapsCount: r.right > count.left + 0.5 };
    });
    ok(d.lines > 1, `it wrapped instead of being cut off (${d.lines} lines)`);
    ok(!d.clipped, 'nothing is clipped');
    ok(!d.overlapsCount, 'and it does not run under the count');
    await ctx.close();
}

// With JavaScript off the view's own drawn layout is all there is, and it has
// to be the widened one: the geometry is CSS, so the logos sit on the shelves
// the stylesheet drew, with each shelf's real total beside it.
console.log('\n=== 393 x 677, JavaScript off ===');
{
    const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    // The engine marks the page when it runs; neither mark may be there.
    ok(!(await page.locator('html.ek-ready').count()) && !(await page.locator('.ek-brand-shelves.ek-revealed').count()),
        'the motion engine really did not run');
    const shelf = page.locator('.ek-brand-shelves [data-ek-comp="mobile"] [data-m="shelf"]').first();
    const head = page.locator('.ek-brand-shelves [data-ek-comp="mobile"] [data-m="brand-head"]').first();
    const tile = page.locator('.ek-brand-shelves [data-ek-comp="mobile"] [data-m="tiles"] > li').first();
    const [hb, sb, tb] = await Promise.all([head.boundingBox(), shelf.boundingBox(), tile.boundingBox()]);
    near(hb.x, PAD, 1, 'the head still starts at 12 px');
    near(hb.x + hb.width, 393 - PAD, 1, 'and still ends at screen - 12 px');
    near(sb.x, PAD, 1, 'the first shelf starts at 12 px');
    ok(tb.x >= PAD - 1 && tb.x + tb.width <= 393 - PAD + 1, 'the first logo is inside the side space');
    ok(await shelf.locator('[data-m="shelf-count"]').innerText() === '16', 'the shelf shows its real total');
    ok((await head.innerText()).includes('45+ brands'), 'and the heading reads');
    await ctx.close();
}

await browser.close();
console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
