// Ekdanta section pack: the hand-coded scenes, registered with the motion
// engine (imported here too, so this file never runs before it).
import './motion/index.js';
import torchBeam from './sections/ekdanta/torch-beam.js';
import workIntro from './sections/ekdanta/work-intro.js';
import indexCarousel from './sections/ekdanta/index-carousel.js';
import scatterToSlots from './sections/ekdanta/scatter-to-slots.js';
import flipWall from './sections/ekdanta/flip-wall.js';
import initBriefBuilders from './sections/ekdanta/brief-builder.js';
import serviceDeepDive from './sections/ekdanta/service-deep-dive.js';
import initPageFinders from './sections/ekdanta/page-finder.js';
import aboutStory from './sections/ekdanta/about-story.js';
import initClientWalls from './sections/ekdanta/client-wall.js';
import initBlogGrids from './sections/ekdanta/blog-grid.js';
import initArticles from './sections/ekdanta/article.js';
import initFit from './motion/fit.js';

window.EkMotion.register('ekdanta-home-hero', torchBeam);
window.EkMotion.register('ekdanta-work-showcase', workIntro);
window.EkMotion.register('ekdanta-reels-carousel', indexCarousel);
// Brand Shelves draws two different things: a flip wall of logo cards on
// phones, the shelves the logos fly onto everywhere else.
window.EkMotion.register('ekdanta-brand-shelves', (el, env) => (env.device === 'mobile' ? flipWall : scatterToSlots)(el, env));
window.EkMotion.register('ekdanta-service-deep-dive', serviceDeepDive);
window.EkMotion.register('ekdanta-our-story', aboutStory);

initBriefBuilders();
initPageFinders();
initClientWalls();
initBlogGrids();
initArticles();
initFit();

// "Received today at 3:42 pm": the visitor's own clock ([data-ek-now] holds "… {time} …").
document.querySelectorAll('[data-ek-now]').forEach((el) => {
    try {
        const time = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
        el.textContent = el.dataset.ekNow.replace('{time}', time);
    } catch {
        // keep the fallback ("just now")
    }
});
