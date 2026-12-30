/**
 * Scatter to slots: tiles pop up around a scatter area (in a seeded random
 * order), then fly in an arc onto their shelf, shelf by shelf. Each shelf's
 * count and fill bar follow the tiles that have landed. Under reduced
 * motion the tiles fade in already on their shelves.
 * Used by Brand Shelves (Home).
 * Markup: [data-m="tiles"][data-ek-slots] > tile (data-shelf="<index>"),
 * [data-m="shelf-count"] and [data-m="shelf-fill"] per shelf, in shelf order.
 *
 * Where the shelves are is the view's to say, not this file's and not the
 * motion config's: BrandShelvesSection::layout() sizes them from the real
 * logo counts, writes them into data-ek-slots, and draws the same slots as
 * the no-JS layout. The tablet composition takes its shelf width, left edge
 * and row pitch from the stylesheet, read back in measure().
 * Any `shelves`, `slot` or `scale` left in a saved motion config is ignored.
 *
 * Desktop and tablets scrub the whole choreography with the scroll, as drawn.
 * Phones do not use this at all any more: they draw the flip wall instead
 * (round 15), so the clock that used to drive this on a phone is gone.
 */
import { clamp, lerp, inOutQuad as ease, easeOut } from '../../motion/math.js';

/** The design's generator (Park–Miller), so the scatter matches it exactly. */
function seeded(seed) {
    let s = seed;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

export default function scatterToSlots(el, { reduced, u, config, root }) {
    const p = {
        seed: 21, area: [200, 905, 300, 400], turn: 56, rankStep: 12, popFrom: -500, popFor: 200,
        flyFrom: 300, flyShelf: 70, flyItem: 28, flyFor: 450, arc: 80, bob: 6, fadeIn: [-300, 400],
        ...(config.scene?.params || {}),
    };
    const board = root.querySelector('[data-m="tiles"]');
    const tiles = [...(board?.children || [])];
    const slots = (() => {
        try {
            return JSON.parse(board?.dataset.ekSlots || '');
        } catch {
            return null;
        }
    })() || { cols: 2, top: 0, head: 0, step: 0, row: 0, shelves: [] };
    const counts = [...root.querySelectorAll('[data-m="shelf-count"]')];
    const fills = [...root.querySelectorAll('[data-m="shelf-fill"]')];

    const art = root.querySelector('.ek-art');

    // Layout, decided once: pop order, scatter spot and slot of every tile.
    const rnd = seeded(p.seed);
    const order = tiles.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    const rank = [];
    order.forEach((v, i) => { rank[v] = i; });
    const perShelf = [];
    const plan = tiles.map((tile) => {
        const shelf = Number(tile.dataset.shelf || 0);
        const j = perShelf[shelf] = (perShelf[shelf] ?? -1) + 1;
        return {
            shelf, j, sx: 0, sy: 0,
            cx: p.area[0] + rnd() * p.area[1], cy: p.area[2] + rnd() * p.area[3], cr: (rnd() - 0.5) * p.turn,
        };
    });
    const totals = perShelf.map((n) => n + 1);

    // One design px in screen px. Kept here so the clock's frames never read
    // layout: measure() is the only place that looks at the page.
    let unit = u;

    /**
     * Every logo's resting slot. The view's own layout says which shelf, which
     * column of it and which row; the tablet composition then takes the
     * shelf's real width, its left edge and the row pitch from the stylesheet,
     * which registers them as lengths so they read back as resolved px. The shelf a
     * logo flies to is therefore the shelf that was drawn, at any count and on
     * any screen, with nothing restated here. Called on build and whenever the
     * engine re-measures — never in the frame loop.
     */
    function measure() {
        const cs = art && getComputedStyle(art);
        if (cs) unit = parseFloat(cs.getPropertyValue('--u')) || unit;
        const css = (name) => parseFloat(cs.getPropertyValue(name)) / unit;
        // Set for the tablet composition, 0 on desktop: the step is what says
        // the lengths are live.
        const widened = cs && css('--ek-bs-step') > 0;
        const step = widened ? css('--ek-bs-step') : slots.step;
        const row = widened ? css('--ek-bs-row') : slots.row;

        plan.forEach((t) => {
            const sh = slots.shelves[t.shelf] || { x: 0, lane: 0, a: 0, b: 0 };
            const left = widened ? css(`--ek-bs-x${sh.lane}`) : sh.x || 0;
            t.sx = left + (t.j % slots.cols) * step;
            t.sy = slots.top + sh.b + slots.head + (sh.a + Math.floor(t.j / slots.cols)) * row;
        });
    }

    /** The choreography at scroll position `s`, in design px. */
    function draw(s) {
        const landed = totals.map(() => 0);

        tiles.forEach((tile, gi) => {
            const t = plan[gi];
            const pop = easeOut(clamp((s - p.popFrom - rank[gi] * p.rankStep) / p.popFor));
            const fly = ease(clamp((s - p.flyFrom - (t.shelf * p.flyShelf + t.j * p.flyItem)) / p.flyFor));
            if (fly > 0.5 || reduced) landed[t.shelf]++;
            let x;
            let y;
            let r = 0;
            let sc = 1;
            let op;
            if (reduced) {
                [x, y] = [t.sx, t.sy];
                op = clamp((s - p.fadeIn[0]) / p.fadeIn[1]);
            } else {
                x = lerp(t.cx, t.sx, fly);
                y = lerp(t.cy + Math.sin((s + gi * 50) / 120) * p.bob * (1 - fly), t.sy, fly) - Math.sin(Math.PI * fly) * p.arc;
                r = lerp(t.cr, 0, fly);
                sc = (0.4 + 0.5 * pop) + 0.1 * fly;
                op = pop;
            }
            const flying = !reduced && fly > 0.02 && fly < 0.98;
            tile.style.transform = `translate(${(x * unit).toFixed(1)}px, ${(y * unit).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
            tile.style.opacity = op.toFixed(3);
            tile.style.zIndex = flying ? 30 : 10;
        });

        counts.forEach((c, i) => { c.textContent = String(landed[i] ?? 0); });
        fills.forEach((f, i) => { f.style.transform = `scaleX(${((landed[i] ?? 0) / (totals[i] || 1)).toFixed(3)})`; });
    }

    measure();

    return {
        measure,
        update(state, scene) {
            unit = scene.u;
            draw(state.px);
        },
        destroy() {},
    };
}
