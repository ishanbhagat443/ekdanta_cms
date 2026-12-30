/**
 * Scatter to slots: tiles pop up around a scatter area (in a seeded random
 * order), then fly in an arc onto their shelf, shelf by shelf. Each shelf's
 * count and fill bar follow the tiles that have landed. Under reduced
 * motion the tiles fade in already on their shelves.
 * Used by Brand Shelves (Home).
 * Markup: [data-m="tiles"] > tile (data-shelf="<index>", data-col="<0|1>"),
 * [data-m="shelf-count"] and [data-m="shelf-fill"] per shelf, in shelf order.
 *
 * Desktop and tablets scrub the whole choreography with the scroll, as drawn.
 *
 * Phones (params settleFor/scatterFor/enterAt/exitAt, mobile only) run it on
 * a clock instead: scrolling only says whether the shelves are in view, and
 * the logos settle on their own. Tying it to the scroll meant a visitor who
 * stopped part-way left logos hanging across the shelves, over the labels,
 * with every count at 0 — and it needed a long pinned scroll to play at all.
 * The clock feeds the same `s` the scroll used to, so the pop, the arc, the
 * landing, the stagger and the bob are the same motion, just self-driven.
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

export default function scatterToSlots(el, { device, reduced, u, config, root }) {
    const p = {
        seed: 21, area: [200, 905, 300, 400], turn: 56, rankStep: 12, popFrom: -500, popFor: 200,
        flyFrom: 300, flyShelf: 70, flyItem: 28, flyFor: 450, arc: 80, bob: 6,
        shelves: [[96, 300], [418, 300], [740, 300], [1062, 300]], slot: [147, 58], scale: 1, fadeIn: [-300, 400],
        settleFor: 0, scatterFor: 700, enterAt: -420, exitAt: -640,
        ...(config.scene?.params || {}),
    };
    const tiles = [...(root.querySelector('[data-m="tiles"]')?.children || [])];
    const counts = [...root.querySelectorAll('[data-m="shelf-count"]')];
    const fills = [...root.querySelectorAll('[data-m="shelf-fill"]')];

    const phone = device === 'mobile';
    const clocked = phone && !reduced && p.settleFor > 0;
    const art = phone ? root.querySelector('.ek-art') : null;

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
        const [sx0, sy0] = p.shelves[shelf % p.shelves.length];
        return {
            shelf, j, col: Number(tile.dataset.col || 0),
            cx: p.area[0] + rnd() * p.area[1], cy: p.area[2] + rnd() * p.area[3], cr: (rnd() - 0.5) * p.turn,
            sx: sx0 + (j % 2) * p.slot[0], sy: sy0 + Math.floor(j / 2) * p.slot[1],
        };
    });
    const totals = perShelf.map((n) => n + 1);

    // One design px in screen px. Kept here so the clock's frames never read
    // layout: measure() is the only place that looks at the page.
    let unit = u;

    /**
     * Phones: where the widened shelves ended up. ekdanta/_brand-shelves.scss
     * owns that geometry and registers these as lengths, so they read back as
     * resolved px — the shelf a logo flies to is the shelf the stylesheet drew,
     * on every screen, with nothing restated here. Called on build and
     * whenever the engine re-measures, never in the frame loop.
     */
    function measure() {
        if (!art) return;
        const cs = getComputedStyle(art);
        unit = parseFloat(cs.getPropertyValue('--u')) || unit;
        const column = [
            parseFloat(cs.getPropertyValue('--ek-bs-x0')) || 0,
            parseFloat(cs.getPropertyValue('--ek-bs-x1')) || 0,
        ];
        const slot = parseFloat(cs.getPropertyValue('--ek-bs-slot')) || 0;
        if (!column[1]) return; // no widened geometry: keep the drawn slots
        plan.forEach((t) => { t.sx = (column[t.col] + (t.j % 2) * slot) / unit; });
    }

    /** The choreography at scroll position (or clock position) `s`, in design px. */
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
            let sc = p.scale;
            let op;
            if (reduced) {
                [x, y] = [t.sx, t.sy];
                // Phones: the settled shelves and the final counts show at
                // once, with nothing fading in on the way down.
                op = phone ? 1 : clamp((s - p.fadeIn[0]) / p.fadeIn[1]);
            } else {
                x = lerp(t.cx, t.sx, fly);
                y = lerp(t.cy + Math.sin((s + gi * 50) / 120) * p.bob * (1 - fly), t.sy, fly) - Math.sin(Math.PI * fly) * p.arc;
                r = lerp(t.cr, 0, fly);
                sc = ((0.4 + 0.5 * pop) + 0.1 * fly) * p.scale;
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

    // The clock, as a 0 → 1 position in the very same choreography: 0 is
    // scattered and unseen, 1 is every logo on its shelf with its count full.
    const from = p.popFrom;
    const to = plan.length
        ? p.flyFrom + Math.max(...plan.map((t) => t.shelf * p.flyShelf + t.j * p.flyItem)) + p.flyFor
        : p.flyFrom + p.flyFor;
    let at = 0;
    let going = 0; // where the clock is headed: 1 settle, 0 scatter
    let frame = 0;
    let last = 0;

    function step(now) {
        const span = going ? p.settleFor : p.scatterFor;
        const d = (now - last) / Math.max(1, span);
        last = now;
        at = going ? Math.min(1, at + d) : Math.max(0, at - d);
        draw(from + (to - from) * at);
        frame = (going ? at < 1 : at > 0) ? requestAnimationFrame(step) : 0;
    }

    function aim(there) {
        if (there === going) return;
        going = there;
        last = performance.now();
        if (!frame) frame = requestAnimationFrame(step);
    }

    measure();
    // Phones: the scattered state, painted once. The view draws every logo on
    // its shelf (that is the no-JS layout), so without this they would sit
    // there until the clock started and then pop.
    if (clocked) draw(from);

    return {
        measure,
        update(state, scene) {
            if (clocked) {
                // Half the stage on screen settles them; scrolling back up
                // past its start scatters them again. Between the two the
                // clock keeps whatever it was doing, so a nudge either way
                // never flips it.
                if (state.px >= p.enterAt) aim(1);
                else if (state.px < p.exitAt) aim(0);
                return;
            }
            unit = scene.u;
            draw(state.px);
        },
        destroy() {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
        },
    };
}
