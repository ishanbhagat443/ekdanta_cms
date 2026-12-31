/**
 * Ekdanta · Brand Shelves in a real browser.
 *
 *   php artisan serve --port=8003
 *   node tests/e2e/brand-shelves.mjs            (EK_URL overrides the address)
 *
 * Every device draws the same thing now: industry tabs over a wall of logo
 * cards, a page at a time. Phones are 3 x 3 in the page flow (round 15);
 * desktop and tablets are 6 x 3 down to 3 x 4 inside a pinned stage, where the
 * cards arrive scattered and fly into the grid over the first half of the pin.
 *
 * Checks the sizes in the briefs, the pinned timeline, the paging, the logo
 * sizing rule, the reader's controls, and the three "no motion" states.
 */
import { chromium } from 'playwright';

const URL = process.env.EK_URL || 'http://127.0.0.1:8003/';
let failed = 0;
const ok = (cond, msg) => { console.log(`    ${cond ? 'ok  ' : 'FAIL'}  ${msg}`); if (!cond) failed++; };
/** A measurement worth printing that nothing can be asserted about. */
const note = (msg) => { console.log(`    note  ${msg}`); };

const PHONES = [[360, 640], [368, 646], [375, 667], [393, 677], [390, 844], [412, 915], [430, 932]];
const TABLETS = [[768, 1024], [820, 1180]];
// 1280 x 600 and 1366 x 657 are a laptop with the browser chrome; 1590 x 915
// is Ishan's with DevTools open; 1024 x 768 is landscape, so it draws the
// desktop composition, as this codebase's tablet breakpoint is upright-only.
const DESKTOPS = [[1280, 600], [1280, 720], [1366, 657], [1440, 900], [1520, 700], [1590, 915], [1900, 915], [1920, 1080], [2560, 1440], [1024, 768]];

// The grid each size is drawn to: [columns, rows]. The stylesheet states it;
// this is the independent copy, so a change to it has to be deliberate.
const GRID = {
    '1280x600': [6, 3], '1280x720': [6, 3], '1366x657': [6, 3], '1440x900': [6, 3],
    '1520x700': [6, 3], '1590x915': [6, 3], '1900x915': [6, 3], '1920x1080': [6, 3], '2560x1440': [6, 3],
    '1024x768': [5, 3], '768x1024': [3, 4], '820x1180': [3, 4],
};

// The smallest a card may be, from the brief's own targets, less a little.
const CARD_MIN = {
    '1280x600': [178, 73], '1280x720': [178, 80], '1366x657': [190, 85], '1440x900': [190, 94],
    '1520x700': [213, 94], '1590x915': [213, 105], '1900x915': [255, 125], '1920x1080': [258, 128], '2560x1440': [340, 170],
    '1024x768': [160, 76], '768x1024': [215, 105], '820x1180': [230, 112],
};

const hits = (a, b, slack = 0.5) =>
    a.left < b.right - slack && b.left < a.right - slack && a.top < b.bottom - slack && b.top < a.bottom - slack;

const frame = () => {
    const el = document.querySelector('.ek-brand-shelves');
    window.scrollTo({ top: el.offsetTop - 40, behavior: 'instant' });
};

/**
 * The cookie bar sits over the pager on a short screen and swallows the taps
 * meant for the dots. A reader dismisses it once; the tests start past it.
 */
async function settle(page) {
    // Poppins and Hind arrive after the first paint, and the stats labels wrap
    // differently in the fallback face, which moves the wall's height with it.
    // A reader is four screens away by then; a probe is not.
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { document.querySelector('.gsm-cookie-bar')?.remove(); });
}

/**
 * Wait until no card is mid-flip. A fixed pause raced the auto-play's own
 * clock: the probe kept landing in the middle of the next wave.
 */
async function calm(page) {
    await page.waitForTimeout(180);
    await page.waitForFunction(() => {
        const live = [...document.querySelectorAll('.ek-brand-shelves .ek-bw__card')].filter((c) => c.getClientRects().length);
        return live.length > 0 && live.every((c) => c.getAnimations().every((a) => a.playState !== 'running'));
    }, null, { timeout: 4000, polling: 100 }).catch(() => {});
}

async function at(page, f) {
    await page.evaluate((v) => {
        const sec = document.querySelector('.ek-brand-shelves').closest('.gsm-section');
        window.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - window.innerHeight) * v, behavior: 'instant' });
    }, f);
    await page.waitForTimeout(260);
}

// --- the probe --------------------------------------------------------------

const wallProbe = () => {
    const comp = [...document.querySelectorAll('.ek-brand-shelves [data-ek-comp]')].find((c) => c.offsetParent !== null);
    const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
    };
    const cards = [...comp.querySelectorAll('.ek-bw__card')];
    // What is really on the screen, not what carries the hidden attribute:
    // with no JavaScript the stylesheet shows every card in spite of it.
    const live = cards.filter((c) => c.getClientRects().length > 0);
    const head = comp.querySelector('.ek-bw__head') || comp.querySelector('[data-m="brand-head"]');
    const wall = comp.querySelector('.ek-bw__wall');
    const sec = comp.closest('.gsm-section');
    if (!wall || !sec) {
        return { broken: `comp=${comp.dataset.ekComp} wall=${!!wall} sec=${!!sec} comps=`
            + [...document.querySelectorAll('.ek-brand-shelves [data-ek-comp]')]
                .map((c) => `${c.dataset.ekComp}:${getComputedStyle(c).display}:${c.offsetParent !== null}`).join(' ') };
    }
    const st = getComputedStyle(wall);
    const stage = comp.querySelector('[data-ek-stage]');
    const tabCount = (t) => {
        const slot = t.querySelector('[data-m="wall-tab-count"]');
        return Number((slot.querySelector('[aria-hidden="true"]') || slot).textContent.trim()) || 0;
    };

    return {
        comp: comp.dataset.ekComp,
        screen: { w: window.innerWidth, h: window.innerHeight },
        scrollW: document.documentElement.scrollWidth,
        pinned: sec.className.includes('ek-pin-'),
        sticky: getComputedStyle(stage).position,
        stageH: stage.getBoundingClientRect().height,
        screens: sec.offsetHeight / window.innerHeight,
        section: box(comp.closest('.ek')),
        head: box(head),
        link: box(comp.querySelector('[data-m="brand-head"] a, a[data-m="brand-head"]')),
        tabs: [...comp.querySelectorAll('.ek-bw__tab')].map((t) => ({
            ...box(t),
            name: t.firstChild.textContent.trim(),
            count: tabCount(t),
            selected: t.getAttribute('aria-selected') === 'true',
            role: t.getAttribute('role'),
            fs: parseFloat(getComputedStyle(t).fontSize),
        })),
        tabsRole: comp.querySelector('.ek-bw__tabs')?.getAttribute('role'),
        total: cards.length,
        perIndustry: cards.reduce((m, c) => { m[c.dataset.industry] = (m[c.dataset.industry] || 0) + 1; return m; }, {}),
        live: live.length,
        liveIndustries: [...new Set(live.map((c) => c.dataset.industry))],
        wall: box(wall),
        cols: Number(st.getPropertyValue('--bw-cols')) || 0,
        rows: Number(st.getPropertyValue('--bw-rows')) || 0,
        drawnCols: new Set(live.map((c) => Math.round(c.getBoundingClientRect().left))).size,
        card: live[0] && box(live[0]),
        logos: live.map((c) => {
            const i = c.querySelector('img');
            const r = i.getBoundingClientRect();
            const cb = c.getBoundingClientRect();
            return {
                w: r.width, h: r.height, natural: i.naturalWidth, naturalH: i.naturalHeight,
                alt: i.alt, complete: i.complete, src: i.currentSrc || i.src,
                // Share of the card, which is what the sizing rule states.
                sw: r.width / cb.width, sh: r.height / cb.height,
                // Clear space on the tightest side, as a share of the card.
                clear: Math.min((cb.width - r.width) / 2 / cb.width, (cb.height - r.height) / 2 / cb.height),
                inCard: r.left >= cb.left - 0.5 && r.right <= cb.right + 0.5 && r.top >= cb.top - 0.5 && r.bottom <= cb.bottom + 0.5,
            };
        }),
        // A card still mid-flight, mid-flip, or faded.
        moved: live.filter((c) => {
            const t = getComputedStyle(c).transform;
            return t !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(t) && !/matrix3d\(1, 0, 0, 0, 0, 1/.test(t);
        }).length,
        turning: live.filter((c) => c.getAnimations().some((a) => a.playState === 'running')).length,
        faded: live.filter((c) => Number(getComputedStyle(c).opacity) < 0.99).length,
        inWall: live.filter((c) => {
            const r = c.getBoundingClientRect();
            const b = wall.getBoundingClientRect();
            return r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1;
        }).length,
        dots: comp.querySelectorAll('.ek-bw__dot').length,
        active: [...comp.querySelectorAll('.ek-bw__dot')].findIndex((d) => d.getAttribute('aria-current') === 'true'),
        // A dot whose tap area is covered by a neighbour's opens the wrong
        // page, and nothing about the drawing shows it.
        deafDots: [...comp.querySelectorAll('.ek-bw__dot')].filter((d) => {
            const r = d.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return hit !== null && hit.closest('.ek-bw__dot') !== d;
        }).length,
        // The Instagram link's tap area is grown with padding to reach 44 px,
        // which reaches down towards the tabs; a tab whose own centre belongs
        // to something else cannot be tapped, and nothing about it shows.
        // Each is scrolled into the strip first: the last one starts off its
        // right edge by design, and a clipped tab is not hit-testable.
        deafTabs: (() => {
            const strip = comp.querySelector('.ek-bw__tabs');
            const was = strip ? strip.scrollLeft : 0;
            const deaf = [...comp.querySelectorAll('.ek-bw__tab')].filter((t) => {
                t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                const r = t.getBoundingClientRect();
                const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                return !at || at.closest('.ek-bw__tab') !== t;
            }).length;
            if (strip) strip.scrollLeft = was;
            return deaf;
        })(),
        page: comp.querySelector('.ek-bw__page')?.textContent.trim(),
        stats: box(comp.querySelector('.ek-bw__stats')),
        statValues: [...comp.querySelectorAll('.ek-bw__stats dd')].map((d) => (d.querySelector('[aria-hidden="true"]') || d).textContent.trim()),
    };
};

// --- the checks every wall shares -------------------------------------------

function checkWall(d, key) {
    const [cols, rows] = GRID[key] || [3, 3];
    const per = cols * rows;
    const pages = (n) => Math.max(1, Math.ceil(n / per));
    const open = Number(d.liveIndustries[0] ?? 0);

    ok(d.scrollW <= d.screen.w + 0.5, `no sideways page scroll (${d.scrollW} vs ${d.screen.w})`);
    ok(d.tabsRole === 'tablist' && d.tabs.every((t) => t.role === 'tab'), 'tabs are a real tablist');
    ok(d.tabs.filter((t) => t.selected).length === 1, 'exactly one tab is selected');
    ok(new Set(d.tabs.map((t) => Math.round(t.top))).size === 1, 'the tabs stay on one line');
    ok(d.tabs.every((t) => t.h >= 43.5), `every tab is a 44 px target (${Math.min(...d.tabs.map((t) => t.h)).toFixed(1)})`);
    ok(d.tabs.every((t) => t.fs >= 12.9), `tab text is at least 13 px (${Math.min(...d.tabs.map((t) => t.fs)).toFixed(1)})`);
    ok(d.tabs.every((t, i) => t.count === Number(d.perIndustry[i])), `tab counts match the brands (${d.tabs.map((t) => t.count).join('/')})`);

    ok(d.cols === cols && d.rows === rows, `the wall is ${cols} x ${rows} (${d.cols} x ${d.rows})`);
    ok(d.live === Math.min(per, Number(d.perIndustry[open])), `${Math.min(per, Number(d.perIndustry[open]))} cards on the open page (${d.live})`);
    ok(d.liveIndustries.length === 1, `only one industry is on the wall (${d.liveIndustries.join(',')})`);
    ok(d.drawnCols === Math.min(cols, d.live), `${cols} cards across (${d.drawnCols})`);
    ok(d.dots === pages(Number(d.perIndustry[open])), `one dot per page (${d.dots} for ${d.perIndustry[open]} brands)`);
    ok(d.page === `${d.active + 1} / ${d.dots}`, `the pager reads "${d.page}"`);
    ok(d.deafDots === 0, `every dot opens its own page (${d.deafDots} of ${d.dots} covered by a neighbour)`);
    ok(d.deafTabs === 0, `every tab can be tapped (${d.deafTabs} covered by something else)`);
    ok(d.inWall === d.live, `every card is inside the wall (${d.live - d.inWall} are not)`);

    const [mw, mh] = CARD_MIN[key] || [100, 50];
    ok(d.card.w >= mw, `cards are at least ${mw} px wide (${d.card.w.toFixed(1)})`);
    ok(d.card.h >= mh, `and at least ${mh} px tall (${d.card.h.toFixed(1)})`);
    if (d.comp !== 'mobile') {
        ok(d.card.h <= d.card.w / 1.9, `a card is no taller than half its width (${(d.card.w / d.card.h).toFixed(2)}:1)`);
    }

    // The logo sizing rule: every logo covers about the same area of its card,
    // whatever its shape, and none runs to an edge.
    ok(d.logos.every((l) => l.complete && l.w > 1), `every logo on the page has loaded (${d.logos.filter((l) => !l.complete).length} not)`);
    ok(d.logos.every((l) => l.inCard), `no logo spills off its card (${d.logos.filter((l) => !l.inCard).length})`);
    ok(d.logos.every((l) => l.sw <= 0.81 && l.sh <= 0.67), `nothing past 80 % across or 66 % down (${d.logos.filter((l) => l.sw > 0.81 || l.sh > 0.67).length})`);
    ok(d.logos.every((l) => l.clear >= 0.08), `every logo keeps clear of its card's edge (tightest ${(Math.min(...d.logos.map((l) => l.clear)) * 100).toFixed(1)} %)`);
    // A square mark used to come out half the size of the wordmark beside it;
    // the rule puts a tall one at two thirds of the card's height instead.
    ok(d.logos.every((l) => l.sw >= 0.78 || l.sh >= 0.44), `no logo is drawn small on its card (${d.logos.filter((l) => l.sw < 0.78 && l.sh < 0.44).length})`);
    ok(d.logos.every((l) => /\/logo\./.test(l.src)), 'every card draws the trimmed copy');
    // Every logo in the library today comes from a 270 x 96 upload, so the
    // trimmed artwork of a square mark is only 80-110 px wide and a 268 px
    // card draws it at about 1.2x. Only re-uploading the logos larger fixes
    // that, so this guards against a real blur, not against the source files.
    // A 2560 screen draws a 357 px card, which a 270 px upload cannot fill at
    // any size: there the number is recorded, not asserted.
    const up = (l) => (l.natural ? Math.min(l.w, l.h * (l.natural / l.naturalH)) / l.natural : 0);
    const worst = Math.max(...d.logos.map(up));
    if (key.startsWith('2560x')) note(`logos upscale up to ${worst.toFixed(2)}x here — the 270 px uploads, not the layout`);
    else ok(worst <= 1.25, `no logo is blown up far past its own pixels (worst ${worst.toFixed(2)}x)`);
    ok(d.logos.every((l) => l.alt.trim().length > 0), 'every logo carries its brand name');

    ok(!hits(d.wall, d.stats) && !hits(d.wall, d.head), 'the wall clears the heading and the stats');
    ok(!d.link || !hits(d.wall, d.link), 'and the Instagram link');
    ok(!hits(d.tabs[0], d.head), 'the tabs clear the heading');
    ok(d.stats.bottom <= d.screen.h + 1, `the stats row is on the screen (bottom ${d.stats.bottom.toFixed(0)} of ${d.screen.h})`);
}

/** The pinned stage: one screen tall, sticky, and one screen of pin. */
function checkPin(d) {
    ok(d.pinned && d.sticky === 'sticky', `the section is pinned (${d.sticky})`);
    ok(Math.abs(d.stageH - d.screen.h) < 1.5, `the stage is one screen tall (${d.stageH.toFixed(1)} vs ${d.screen.h})`);
    ok(d.screens > 1.8 && d.screens < 2.2, `the pin lasts about one screen (${d.screens.toFixed(2)} screens)`);
    ok(d.head.top >= 0, `nothing is above the top of the screen (head at ${d.head.top.toFixed(0)})`);
}

// ---------------------------------------------------------------------------

const browser = await chromium.launch();

for (const [w, h] of PHONES) {
    console.log(`\n=== PHONE ${w} x ${h} ===`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await settle(page);
    await page.evaluate(frame);
    await page.waitForTimeout(1800);    // the entrance wave

    const d = await page.evaluate(wallProbe);
    console.log(`    (${d.total} brands, ${d.tabs.length} tabs)`);
    ok(d.comp === 'mobile', `the phone composition is the one on screen (${d.comp})`);
    checkWall(d, `${w}x${h}`);
    ok(Math.abs(d.head.left - 12) < 1.2, `12 px on the left (${d.head.left.toFixed(1)})`);
    ok(Math.abs(d.screen.w - d.wall.right - 12) < 1.2, `12 px on the right (${(d.screen.w - d.wall.right).toFixed(1)})`);
    ok(d.head.top >= 67, `the heading clears the header pill (${d.head.top.toFixed(1)} >= 67)`);
    ok(d.card.w >= 100 && d.card.h >= 55, `cards are about 115 x 64 px (${d.card.w.toFixed(1)} x ${d.card.h.toFixed(1)})`);
    ok(d.turning === 0 && d.moved === 0 && d.faded === 0, 'the entrance wave finished, nothing left half-turned');
    ok(d.section.h <= h * 1.25, `about one screen tall (${d.section.h.toFixed(0)})`);
    ok(errors.length === 0, `no script errors (${errors.slice(0, 2).join('; ')})`);
    await ctx.close();
}

// Everything that only needs one size.
{
    const open = async () => {
        const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await settle(page);
        await page.evaluate(frame);
        await page.waitForTimeout(1800);
        return { ctx, page };
    };

    console.log('\n=== 393 x 677, auto-play ===');
    {
        const { ctx, page } = await open();
        const first = await page.evaluate(wallProbe);
        await page.waitForFunction(
            (was) => document.querySelector('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__page').textContent.trim() !== was,
            first.page, { timeout: 5000 },
        ).catch(() => {});
        await calm(page);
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
        await page.locator('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__tab').nth(2).click();
        await page.waitForTimeout(1400);
        let d = await page.evaluate(wallProbe);
        ok(d.tabs[2].selected, 'the tapped tab is the open one');
        ok(d.liveIndustries[0] === '2', `and its brands are on the wall (industry ${d.liveIndustries[0]})`);
        ok(d.page === `1 / ${d.dots}`, `back to its first page (${d.page})`);

        if (d.dots > 1) {
            await page.locator('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__dot').nth(1).click();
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
        const w = await page.locator('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__wall').boundingBox();
        await page.evaluate(({ x, y }) => {
            const el = document.querySelector('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__wall');
            const touch = (type, cx) => el.dispatchEvent(new TouchEvent(type, {
                bubbles: true, changedTouches: [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })],
            }));
            touch('touchstart', x + 140);
            touch('touchend', x + 20);
        }, { x: w.x, y: w.y + w.height / 2 });
        await page.waitForTimeout(1400);
        const after = await page.evaluate(wallProbe);
        ok(after.page !== before.page, `a left swipe pages on (${before.page} -> ${after.page})`);
        ok(after.faded === 0 && after.moved === 0, 'and lands cleanly');
        await ctx.close();
    }

    console.log('\n=== 393 x 677, scrolling away mid-flip ===');
    {
        const { ctx, page } = await open();
        await page.locator('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__tab').nth(1).click();
        await page.waitForTimeout(120);                       // the wave is in flight
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(500);
        await page.evaluate(frame);
        await page.waitForTimeout(1600);
        const d = await page.evaluate(wallProbe);
        ok(d.moved === 0, `no card is left half-turned (${d.moved})`);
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
        await settle(page);
        await page.evaluate(frame);
        await page.waitForTimeout(400);

        const d = await page.evaluate(wallProbe);
        ok(d.turning === 0 && d.moved === 0, 'no flips');
        ok(d.tabs.every((t, i) => t.count === Number(d.perIndustry[i])), 'the tab counts show their real values at once');
        ok(d.statValues.every((v) => v !== '' && v !== '0'), `the stats show their values (${d.statValues.join(' ')})`);

        const first = await page.evaluate(wallProbe);
        await page.waitForTimeout(3400);
        ok((await page.evaluate(wallProbe)).page === first.page, 'and it never auto-plays');

        // The controls still work.
        await page.locator('.ek-brand-shelves [data-ek-comp="mobile"] .ek-bw__tab').nth(1).click();
        await page.waitForTimeout(400);
        ok((await page.evaluate(wallProbe)).liveIndustries[0] === '1', 'tabs still change the wall');
        await ctx.close();
    }

    console.log('\n=== 393 x 677, JavaScript off ===');
    {
        const ctx = await browser.newContext({ viewport: { width: 393, height: 677 }, isMobile: true, hasTouch: true, javaScriptEnabled: false });
        const page = await ctx.newPage();
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await settle(page);
        const d = await page.evaluate(wallProbe);
        ok(!(await page.locator('html.ek-ready').count()), 'the motion engine really did not run');
        ok(d.live === d.total, `every brand is on the page (${d.live} of ${d.total})`);
        ok(d.drawnCols === 3, 'still three across');
        ok(d.tabs.every((t) => t.count > 0), 'the tab counts read');
        await ctx.close();
    }
}

// --- desktop and tablets: the pinned wall ----------------------------------

for (const [group, sizes, isMobile] of [['TABLET', TABLETS, true], ['DESKTOP', DESKTOPS, false]]) {
    for (const [w, h] of sizes) {
        const key = `${w}x${h}`;
        console.log(`\n=== ${group} ${key} ===`);
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile, hasTouch: isMobile });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await settle(page);

        // Settled, in the middle of the pin: where the reader is, and where
        // everything is checked for size, position and overlap.
        await at(page, 0.5);
        const d = await page.evaluate(wallProbe);
        if (d.broken) { ok(false, `the wall is not there: ${d.broken}`); await ctx.close(); continue; }
        console.log(`    (${d.comp} composition, ${d.total} brands, cards ${d.card.w.toFixed(1)} x ${d.card.h.toFixed(1)})`);
        ok(d.comp === (group === 'TABLET' ? 'tablet' : 'desktop'), `draws the ${group.toLowerCase()} composition (${d.comp})`);
        checkPin(d);
        checkWall(d, key);
        ok(d.moved === 0, `every card is home by the middle of the pin (${d.moved} are not)`);
        ok(d.faded === 0, 'and none of them is faded');
        ok(d.tabs.every((t, i) => t.count === Number(d.perIndustry[i])), `every tab count is at its total (${d.tabs.map((t) => t.count).join('/')})`);
        ok(d.statValues.every((v) => v !== '' && v !== '0'), `the stats read their values (${d.statValues.join(' ')})`);

        // Arriving: the cards are already drawn, scattered, fully opaque, and
        // nothing has been counted yet.
        await at(page, -0.2);
        const arrive = await page.evaluate(wallProbe);
        ok(arrive.live > 0, `cards are already drawn before the pin (${arrive.live})`);
        ok(arrive.faded === 0, `and every one of them is fully opaque (${arrive.faded} faded)`);
        ok(arrive.moved >= arrive.live - 1, `they are scattered, not already in the grid (${arrive.live - arrive.moved} already home)`);
        ok(arrive.tabs.every((t) => t.count === 0), `the counts have not started (${arrive.tabs.map((t) => t.count).join('/')})`);

        // Holding settled to the end of the pin.
        await at(page, 0.99);
        const end = await page.evaluate(wallProbe);
        ok(end.moved === 0 && end.faded === 0, `still settled at the end of the pin (${end.moved} moved, ${end.faded} faded)`);
        ok(end.tabs.every((t, i) => t.count === Number(end.perIndustry[i])), 'and the counts still read their totals');

        // Back up and down again: nothing may be left mid-flight.
        for (const f of [0.8, 0.6, 0.4, 0.2, 0.0, -0.3, 0.1, 0.5]) await at(page, f);
        const again = await page.evaluate(wallProbe);
        ok(again.moved === 0 && again.faded === 0, `scrolling up and back leaves nothing mid-flight (${again.moved})`);
        ok(again.live > 0 && again.liveIndustries.length === 1, 'and the wall still holds one industry');
        ok(errors.length === 0, `no script errors (${errors.slice(0, 2).join('; ')})`);
        await ctx.close();
    }
}

// --- desktop: the auto-flip and the reader's controls ----------------------
{
    const open = async () => {
        const ctx = await browser.newContext({ viewport: { width: 1520, height: 700 } });
        const page = await ctx.newPage();
        await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await settle(page);
        await at(page, 0.6);           // settled, inside the pin
        return { ctx, page };
    };

    console.log('\n=== DESKTOP 1520 x 700, auto-flip ===');
    {
        const { ctx, page } = await open();
        const first = await page.evaluate(wallProbe);
        await page.waitForFunction(
            (was) => {
                const live = [...document.querySelectorAll('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__card')].filter((c) => c.getClientRects().length);
                return `${document.querySelector('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__page').textContent.trim()}|${live[0]?.dataset.industry}` !== was;
            },
            `${first.page}|${first.liveIndustries[0]}`, { timeout: 9000 },
        ).catch(() => {});
        await calm(page);
        const then = await page.evaluate(wallProbe);
        ok(then.page !== first.page || then.liveIndustries[0] !== first.liveIndustries[0],
            `it moves on by itself (${first.liveIndustries[0]}:${first.page} -> ${then.liveIndustries[0]}:${then.page})`);
        ok(then.live > 0 && then.faded === 0 && then.moved === 0, 'and the new page lands cleanly');

        // It runs through every industry, not just the first.
        const seen = new Set([first.liveIndustries[0], then.liveIndustries[0]]);
        for (let i = 0; i < 14 && seen.size < first.tabs.length; i++) {
            await page.waitForTimeout(1600);
            seen.add((await page.evaluate(wallProbe)).liveIndustries[0]);
        }
        ok(seen.size === first.tabs.length, `the auto-flip reaches every industry (${[...seen].sort().join(',')})`);
        await ctx.close();
    }

    console.log('\n=== DESKTOP 1520 x 700, off screen and hidden ===');
    {
        const { ctx, page } = await open();
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(600);
        const parked = await page.evaluate(wallProbe);
        await page.waitForTimeout(4200);
        ok((await page.evaluate(wallProbe)).page === parked.page, `it stops when the section is off screen (${parked.page})`);
        await ctx.close();
    }

    console.log('\n=== DESKTOP 1520 x 700, the pointer and the keyboard hold it ===');
    {
        const { ctx, page } = await open();
        await page.locator('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__wall').hover();
        await page.waitForTimeout(400);
        const held = await page.evaluate(wallProbe);
        await page.waitForTimeout(4200);
        const still = await page.evaluate(wallProbe);
        ok(still.page === held.page && still.liveIndustries[0] === held.liveIndustries[0],
            `the pointer on the wall holds the page (${held.page} -> ${still.page})`);
        await ctx.close();
    }

    console.log('\n=== DESKTOP 1520 x 700, clicking a tab and a dot ===');
    {
        const { ctx, page } = await open();
        await page.locator('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__tab').nth(2).click();
        await page.waitForTimeout(1400);
        let d = await page.evaluate(wallProbe);
        ok(d.tabs[2].selected, 'the clicked tab is the open one');
        ok(d.liveIndustries[0] === '2', `and its brands are on the wall (industry ${d.liveIndustries[0]})`);
        ok(d.page === `1 / ${d.dots}`, `back to its first page (${d.page})`);

        if (d.dots > 1) {
            await page.locator('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__dot').nth(1).click();
            await page.waitForTimeout(1400);
            d = await page.evaluate(wallProbe);
            ok(d.active === 1 && d.page === `2 / ${d.dots}`, `clicking a dot jumps to that page (${d.page})`);
        }

        // The tablist moves with the arrow keys, as a tablist should.
        await page.locator('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__tab').nth(0).focus();
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(1200);
        d = await page.evaluate(wallProbe);
        ok(d.tabs[1].selected, 'the right arrow opens the next industry');
        await ctx.close();
    }

    console.log('\n=== DESKTOP 1520 x 700, scrolling away mid-flip ===');
    {
        const { ctx, page } = await open();
        await page.locator('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__tab').nth(1).click();
        await page.waitForTimeout(120);                       // the wave is in flight
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(500);
        await at(page, 0.6);
        await page.waitForTimeout(1400);
        const d = await page.evaluate(wallProbe);
        ok(d.moved === 0, `no card is left half-turned (${d.moved})`);
        ok(d.faded === 0 && d.live > 0, 'and none is left blank');
        await ctx.close();
    }
}

// --- the three states with no motion ---------------------------------------

for (const how of ['prefers-reduced-motion', 'Pause animations', 'JavaScript off']) {
    console.log(`\n=== DESKTOP 1520 x 700, ${how} ===`);
    const ctx = await browser.newContext({
        viewport: { width: 1520, height: 700 },
        reducedMotion: how === 'prefers-reduced-motion' ? 'reduce' : 'no-preference',
        javaScriptEnabled: how !== 'JavaScript off',
    });
    const page = await ctx.newPage();
    if (how === 'Pause animations') await page.addInitScript(() => localStorage.setItem('ek-motion-paused', '1'));
    await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
        await settle(page);
    if (how !== 'JavaScript off') await at(page, 0.3);

    const d = await page.evaluate(wallProbe);
    ok(d.moved === 0, `every card is already in the grid (${d.moved} are not)`);
    ok(d.faded === 0, 'and every one of them is shown');
    ok(d.turning === 0, 'no flips');
    ok(d.tabs.every((t, i) => t.count === Number(d.perIndustry[i])), `the tab counts show their real values at once (${d.tabs.map((t) => t.count).join('/')})`);
    ok(d.logos.every((l) => l.complete && l.w > 1), 'and every logo on the wall has loaded');

    if (how === 'JavaScript off') {
        ok(!(await page.locator('html.ek-ready').count()), 'the motion engine really did not run');
        ok(d.live === d.total, `every brand is on the page (${d.live} of ${d.total})`);
    } else {
        ok(d.statValues.every((v) => v !== '' && v !== '0'), `the stats read their values (${d.statValues.join(' ')})`);
        const first = await page.evaluate(wallProbe);
        await page.waitForTimeout(4200);
        ok((await page.evaluate(wallProbe)).page === first.page, 'and it never auto-plays');
        await page.locator('.ek-brand-shelves [data-ek-comp="desktop"] .ek-bw__tab').nth(1).click();
        await page.waitForTimeout(500);
        ok((await page.evaluate(wallProbe)).liveIndustries[0] === '1', 'tabs still change the wall');
    }
    await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} CHECK(S) FAILED` : '\nALL CHECKS PASSED');
process.exit(failed ? 1 : 0);
