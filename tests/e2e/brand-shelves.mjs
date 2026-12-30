/**
 * Ekdanta · Brand Shelves in a real browser.
 *
 *   php artisan serve --port=8003
 *   node tests/e2e/brand-shelves.mjs            (EK_URL overrides the address)
 *
 * Phones draw the flip wall (round 15): industry tabs over a 3 x 3 grid of
 * logo cards. Tablets and desktop keep the shelves the logos fly onto, sized
 * from the real counts (round 14). Neither set of checks knows how many
 * brands there are — run it with today's and with the counts to come.
 */
import { chromium } from 'playwright';

const URL = process.env.EK_URL || 'http://127.0.0.1:8003/';
let failed = 0;
const ok = (cond, msg) => { console.log(`    ${cond ? 'ok  ' : 'FAIL'}  ${msg}`); if (!cond) failed++; };

const PHONES = [[360, 640], [368, 646], [375, 667], [393, 677], [390, 844], [412, 915], [430, 932]];
const TABLETS = [[768, 1024], [820, 1180]];
const DESKTOPS = [[1280, 600], [1366, 657], [1440, 900], [1920, 1080]];

const hits = (a, b, slack = 0.5) =>
    a.left < b.right - slack && b.left < a.right - slack && a.top < b.bottom - slack && b.top < a.bottom - slack;

const frame = () => {
    const el = document.querySelector('.ek-brand-shelves');
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35, behavior: 'instant' });
};

// --- the phone flip wall ---------------------------------------------------

const wallProbe = () => {
    const comp = document.querySelector('.ek-brand-shelves [data-ek-comp="mobile"]');
    const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
    };
    const cards = [...comp.querySelectorAll('.ek-bw__card')];
    // What is really on the screen, not what carries the hidden attribute:
    // with no JavaScript the stylesheet shows every card in spite of it.
    const live = cards.filter((c) => c.getClientRects().length > 0);
    const head = comp.querySelector('.ek-bw__head');

    return {
        shown: comp.offsetParent !== null,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        section: box(comp.closest('.ek')),
        head: box(head),
        headParts: [...head.children].map(box),
        tabs: [...comp.querySelectorAll('.ek-bw__tab')].map((t) => ({
            ...box(t),
            name: t.firstChild.textContent.trim(),
            count: Number(t.querySelector('[data-m="wall-tab-count"]').textContent),
            selected: t.getAttribute('aria-selected') === 'true',
            role: t.getAttribute('role'),
            fs: parseFloat(getComputedStyle(t).fontSize),
        })),
        tabsRole: comp.querySelector('.ek-bw__tabs')?.getAttribute('role'),
        tabsScrollW: comp.querySelector('.ek-bw__tabs')?.scrollWidth,
        tabsClientW: comp.querySelector('.ek-bw__tabs')?.clientWidth,
        total: cards.length,
        perIndustry: cards.reduce((m, c) => { m[c.dataset.industry] = (m[c.dataset.industry] || 0) + 1; return m; }, {}),
        live: live.length,
        liveIndustries: [...new Set(live.map((c) => c.dataset.industry))],
        wall: box(comp.querySelector('.ek-bw__wall')),
        cols: new Set(live.map((c) => Math.round(c.getBoundingClientRect().left))).size,
        card: live[0] && box(live[0]),
        logos: live.map((c) => {
            const i = c.querySelector('img');
            const r = i.getBoundingClientRect();
            return { w: r.width, h: r.height, natural: i.naturalWidth, alt: i.alt, complete: i.complete };
        }),
        turning: live.filter((c) => c.getAnimations().some((a) => a.playState === 'running')).length,
        halfTurned: live.filter((c) => {
            const t = getComputedStyle(c).transform;
            return t !== 'none' && !/matrix\(1, 0, 0, 1/.test(t) && !/matrix3d\(1, 0, 0, 0, 0, 1/.test(t);
        }).length,
        faded: live.filter((c) => Number(getComputedStyle(c).opacity) < 0.99).length,
        dots: comp.querySelectorAll('.ek-bw__dot').length,
        active: [...comp.querySelectorAll('.ek-bw__dot')].findIndex((d) => d.getAttribute('aria-current') === 'true'),
        page: comp.querySelector('.ek-bw__page')?.textContent.trim(),
        stats: box(comp.querySelector('.ek-bw__stats')),
        statValues: [...comp.querySelectorAll('.ek-bw__stats dd')].map((d) => d.textContent.trim()),
    };
};

function checkWall(d, w) {
    const pages = (n) => Math.max(1, Math.ceil(n / 9));
    ok(d.scrollW <= d.innerW + 0.5, `no sideways page scroll (${d.scrollW} vs ${d.innerW})`);
    ok(d.tabsRole === 'tablist' && d.tabs.every((t) => t.role === 'tab'), 'tabs are a real tablist');
    ok(d.tabs.filter((t) => t.selected).length === 1, 'exactly one tab is selected');
    ok(new Set(d.tabs.map((t) => Math.round(t.top))).size === 1, 'the tabs stay on one line');
    ok(d.tabs.every((t) => t.h >= 43.5), `every tab is a 44 px target (${Math.min(...d.tabs.map((t) => t.h)).toFixed(1)})`);
    ok(d.tabs.every((t) => t.fs >= 12.9), `tab text is at least 13 px (${Math.min(...d.tabs.map((t) => t.fs)).toFixed(1)})`);
    ok(d.tabs.every((t) => t.count === Number(d.perIndustry[d.tabs.indexOf(t)])), `tab counts match the brands (${d.tabs.map((t) => t.count).join('/')})`);

    // 12 px side space, and the header pill never covers the heading.
    ok(Math.abs(d.head.left - 12) < 1.2, `12 px on the left (${d.head.left.toFixed(1)})`);
    ok(Math.abs(d.innerW - d.wall.right - 12) < 1.2, `12 px on the right (${(d.innerW - d.wall.right).toFixed(1)})`);
    ok(d.head.top >= 67, `the heading clears the header pill (${d.head.top.toFixed(1)} >= 67)`);

    // The wall: nine at a time, three across, three rows tall, always.
    const open = Number(d.liveIndustries[0] ?? 0);
    const want = Math.min(9, Number(d.perIndustry[open]));
    ok(d.live === want, `${want} cards on the open page (${d.live})`);
    ok(d.liveIndustries.length === 1, `only one industry is on the wall (${d.liveIndustries.join(',')})`);
    ok(d.cols === Math.min(3, d.live), `three logos across (${d.cols})`);
    ok(d.dots === pages(Number(d.perIndustry[open])), `one dot per page (${d.dots})`);
    ok(d.page === `${d.active + 1} / ${d.dots}`, `the pager reads "${d.page}"`);

    // Cards and logos: big enough to read, never cropped or blown up.
    const near = w / 393;
    ok(Math.abs(d.card.w - 115 * near) < 9, `cards are about ${Math.round(115 * near)} px wide (${d.card.w.toFixed(1)})`);
    ok(Math.abs(d.card.h - 64 * near) < 7, `and about ${Math.round(64 * near)} px tall (${d.card.h.toFixed(1)})`);
    ok(d.logos.every((l) => l.complete && l.w > 1), `every logo on the page has loaded (${d.logos.filter((l) => !l.complete).length} not)`);
    ok(d.logos.every((l) => l.w <= d.card.w * 0.81 + 1 && l.h <= d.card.h * 0.61 + 1), 'no logo spills past its 80 % / 60 % box');
    ok(d.logos.every((l) => l.w >= 40), `no logo is tiny (smallest ${Math.min(...d.logos.map((l) => l.w)).toFixed(1)} px)`);
    ok(d.logos.every((l) => !l.natural || l.w <= l.natural + 1), 'no logo is blown up past its own pixels');
    ok(d.logos.every((l) => l.alt.trim().length > 0), 'every logo carries its brand name');

    // Nothing overlaps, and the section is about one screen.
    ok(!hits(d.wall, d.stats) && !hits(d.wall, d.head), 'the wall clears the heading and the stats');
    ok(d.stats.bottom <= d.section.bottom + 0.5, 'the stats row is inside the section');
    ok(d.section.h <= window_h(w) * 1.25, `about one screen tall (${d.section.h.toFixed(0)})`);
}

// Playwright evaluates in the page; this is only for the message above.
let VIEW_H = 0;
const window_h = () => VIEW_H;

// --- the tablet and desktop shelves ---------------------------------------

const shelfProbe = () => {
    const comp = [...document.querySelectorAll('.ek-brand-shelves [data-ek-comp]')].find((c) => c.offsetParent !== null);
    const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
    };
    const shelf = [...comp.querySelectorAll('[data-m="shelf"]')];

    return {
        comp: comp.dataset.ekComp,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        art: box(comp.querySelector('.ek-art')),
        head: box(comp.querySelector('[data-m="brand-head"]')),
        headText: [...comp.querySelectorAll('[data-m="brand-head"] h2, [data-m="brand-head"] p, [data-m="brand-head"] a')].map(box),
        stats: box(comp.querySelector('[data-m="brand-stats"]')),
        shelves: shelf.map((s) => {
            const fill = s.querySelector('[data-m="shelf-fill"]');
            return {
                ...box(s),
                name: s.querySelector('span').textContent.trim(),
                label: box(s.querySelector('span')),
                count: box(s.querySelector('[data-m="shelf-count"]')),
                shown: Number(s.querySelector('[data-m="shelf-count"]').textContent),
                fillW: fill.getBoundingClientRect().width,
                barW: fill.parentElement.getBoundingClientRect().width,
            };
        }),
        tiles: [...comp.querySelectorAll('[data-m="tiles"] > li')].map((t) => ({
            ...box(t), shelf: Number(t.dataset.shelf), opacity: Number(getComputedStyle(t).opacity),
        })),
        totals: shelf.map((_, i) => comp.querySelectorAll(`[data-m="tiles"] > li[data-shelf="${i}"]`).length),
    };
};

function checkShelves(d) {
    ok(d.scrollW <= d.innerW + 0.5, `no sideways scroll (${d.scrollW} vs ${d.innerW})`);
    d.shelves.forEach((s, i) => {
        ok(s.shown === d.totals[i], `${s.name}: the count reads ${s.shown}, really ${d.totals[i]}`);
        ok(s.fillW > s.barW - 1.5, `${s.name}: the fill bar is full`);
    });

    let stray = 0; let onHeader = 0; let faded = 0;
    d.tiles.forEach((t) => {
        const s = d.shelves[t.shelf];
        if (!s) { stray++; return; }
        if (t.left < s.left - 1 || t.right > s.right + 1 || t.top < s.top - 1) stray++;
        if (hits(t, s)) onHeader++;
        if (t.opacity < 0.99) faded++;
    });
    ok(stray === 0, `all ${d.tiles.length} logos sit inside their own shelf (${stray} stray)`);
    ok(onHeader === 0, `none covers a label, a count or a fill bar (${onHeader} do)`);
    ok(faded === 0, `every logo is fully shown (${faded} faded)`);
    ok(d.tiles.filter((t) => hits(t, d.stats)).length === 0, 'the stats row stays clear');
    ok(d.tiles.filter((t) => d.headText.some((h) => hits(t, h))).length === 0, 'the heading stays clear');
    ok(d.shelves.every((s) => s.bottom <= d.stats.top + 0.5), 'every shelf header is above the stats row');
    ok(d.stats.bottom <= d.art.bottom + 0.5, 'the stats row is inside the artboard');
}

async function scrub(page) {
    await page.evaluate(frame);
    for (let i = 1; i <= 12; i++) {
        await page.evaluate((f) => {
            const el = document.querySelector('.ek-brand-shelves');
            window.scrollTo({ top: el.offsetTop + el.offsetHeight * f - window.innerHeight * 0.6, behavior: 'instant' });
        }, i / 12);
        await page.waitForTimeout(60);
    }
    await page.waitForTimeout(400);
}

// ---------------------------------------------------------------------------

const browser = await chromium.launch();

for (const [w, h] of PHONES) {
    console.log(`\n=== PHONE ${w} x ${h} ===`);
    VIEW_H = h;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(frame);
    await page.waitForTimeout(1800);    // the entrance wave

    const d = await page.evaluate(wallProbe);
    console.log(`    (${d.total} brands, ${d.tabs.length} tabs)`);
    ok(d.shown, 'the phone composition is the one on screen');
    checkWall(d, w);
    ok(d.turning === 0 && d.halfTurned === 0 && d.faded === 0, 'the entrance wave finished, nothing left half-turned');
    ok(errors.length === 0, `no script errors (${errors.slice(0, 2).join('; ')})`);
    await ctx.close();
}

// Everything that only needs one size.
{
    const open = async () => {
        const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await page.evaluate(frame);
        await page.waitForTimeout(1800);
        return { ctx, page };
    };
    VIEW_H = 677;

    console.log('\n=== 393 x 677, auto-play ===');
    {
        const { ctx, page } = await open();
        const first = await page.evaluate(wallProbe);
        await page.waitForFunction(
            (was) => document.querySelector('.ek-bw__page').textContent.trim() !== was,
            first.page, { timeout: 5000 },
        ).catch(() => {});
        await page.waitForTimeout(1200);                      // let the wave land
        const then = await page.evaluate(wallProbe);
        ok(then.page !== first.page || then.liveIndustries[0] !== first.liveIndustries[0], `it moved on by itself (${first.page} -> ${then.page})`);
        ok(then.live > 0 && then.faded === 0, 'and the new page is fully shown');

        // Off screen, it stops.
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(600);
        const parked = await page.evaluate(wallProbe);
        await page.waitForTimeout(3400);
        const still = await page.evaluate(wallProbe);
        ok(still.page === parked.page, `it stops when the section is off screen (${parked.page} -> ${still.page})`);
        await ctx.close();
    }

    console.log('\n=== 393 x 677, tapping a tab and a dot ===');
    {
        const { ctx, page } = await open();
        await page.locator('.ek-bw__tab').nth(2).click();
        await page.waitForTimeout(1400);
        let d = await page.evaluate(wallProbe);
        ok(d.tabs[2].selected, 'the tapped tab is the open one');
        ok(d.liveIndustries[0] === '2', `and its brands are on the wall (industry ${d.liveIndustries[0]})`);
        ok(d.page === `1 / ${d.dots}`, `back to its first page (${d.page})`);

        if (d.dots > 1) {
            await page.locator('.ek-bw__dot').nth(1).click();
            await page.waitForTimeout(1400);
            d = await page.evaluate(wallProbe);
            ok(d.active === 1 && d.page === `2 / ${d.dots}`, `tapping a dot jumps to that page (${d.page})`);
        }
        await ctx.close();
    }

    console.log('\n=== 393 x 677, swiping the wall ===');
    {
        const { ctx, page } = await open();
        const before = await page.evaluate(wallProbe);
        const w = await page.locator('.ek-bw__wall').boundingBox();
        await page.evaluate(({ x, y }) => {
            const el = document.querySelector('.ek-bw__wall');
            const touch = (type, cx) => el.dispatchEvent(new TouchEvent(type, {
                bubbles: true, changedTouches: [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })],
            }));
            touch('touchstart', x + 140);
            touch('touchend', x + 20);
        }, { x: w.x, y: w.y + w.height / 2 });
        await page.waitForTimeout(1400);
        const after = await page.evaluate(wallProbe);
        ok(after.page !== before.page, `a left swipe pages on (${before.page} -> ${after.page})`);
        ok(after.faded === 0 && after.halfTurned === 0, 'and lands cleanly');
        await ctx.close();
    }

    console.log('\n=== 393 x 677, scrolling away mid-flip ===');
    {
        const { ctx, page } = await open();
        await page.locator('.ek-bw__tab').nth(1).click();
        await page.waitForTimeout(120);                       // the wave is in flight
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(500);
        await page.evaluate(frame);
        await page.waitForTimeout(1600);
        const d = await page.evaluate(wallProbe);
        ok(d.halfTurned === 0, `no card is left half-turned (${d.halfTurned})`);
        ok(d.faded === 0, `and none is left blank (${d.faded})`);
        ok(d.live > 0, 'the wall still has its page');
        await ctx.close();
    }

    for (const how of ['prefers-reduced-motion', 'Pause animations']) {
        console.log(`\n=== 393 x 677, ${how} ===`);
        const ctx = await browser.newContext({
            viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true,
            reducedMotion: how === 'prefers-reduced-motion' ? 'reduce' : 'no-preference',
        });
        const page = await ctx.newPage();
        if (how !== 'prefers-reduced-motion') await page.addInitScript(() => localStorage.setItem('ek-motion-paused', '1'));
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await page.evaluate(frame);
        await page.waitForTimeout(400);

        const d = await page.evaluate(wallProbe);
        ok(d.turning === 0 && d.halfTurned === 0, 'no flips');
        ok(d.tabs.every((t) => t.count === Number(d.perIndustry[d.tabs.indexOf(t)])), 'the tab counts show their real values at once');
        ok(d.statValues.every((v) => v !== '' && v !== '0'), `the stats show their values (${d.statValues.join(' ')})`);

        const first = await page.evaluate(wallProbe);
        await page.waitForTimeout(3400);
        ok((await page.evaluate(wallProbe)).page === first.page, 'and it never auto-plays');

        // The controls still work.
        await page.locator('.ek-bw__tab').nth(1).click();
        await page.waitForTimeout(400);
        ok((await page.evaluate(wallProbe)).liveIndustries[0] === '1', 'tabs still change the wall');
        await ctx.close();
    }

    console.log('\n=== 393 x 677, JavaScript off ===');
    {
        const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true, javaScriptEnabled: false });
        const page = await ctx.newPage();
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        const d = await page.evaluate(wallProbe);
        ok(!(await page.locator('html.ek-ready').count()), 'the motion engine really did not run');
        ok(d.live === d.total, `every brand is on the page (${d.live} of ${d.total})`);
        ok(d.cols === 3, 'still three across');
        ok(d.tabs.every((t) => t.count > 0), 'the tab counts read');
        await ctx.close();
    }
}

for (const [group, sizes, isMobile] of [['TABLET', TABLETS, true], ['DESKTOP', DESKTOPS, false]]) {
    for (const [w, h] of sizes) {
        console.log(`\n=== ${group} ${w} x ${h} ===`);
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile, hasTouch: isMobile });
        const page = await ctx.newPage();
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await scrub(page);
        const d = await page.evaluate(shelfProbe);
        console.log(`    (${d.comp} composition, ${d.tiles.length} logos)`);
        ok(d.comp === (group === 'TABLET' ? 'tablet' : 'desktop'), `draws the ${group.toLowerCase()} composition`);
        checkShelves(d);
        await ctx.close();
    }
}

await browser.close();
console.log(failed ? `\n${failed} CHECK(S) FAILED` : '\nALL CHECKS PASSED');
process.exit(failed ? 1 : 0);
