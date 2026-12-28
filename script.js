// ==================== SETTINGS: EDIT THESE ====================
// Give the contact form somewhere to send messages. Use ONE of these:
//   FORM_ENDPOINT: a form service URL, e.g. 'https://formspree.io/f/your-id'
//   CONTACT_EMAIL: your address; opens the visitor's email app instead
const FORM_ENDPOINT = 'https://formspree.io/f/xoewrwrg';
const CONTACT_EMAIL = '';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

setupMenu();
setupScrollEffects();
setupReveal();
setupTimeline();
setupCursor();
setupFilters();
setupForm();
setupHeroGraph();

// ==================== 1. MOBILE MENU ====================
function setupMenu() {
    const button = document.querySelector('.menu-button');
    const label = button.querySelector('.menu-label');
    const menu = document.querySelector('.nav-links');

    function setOpen(open) {
        button.setAttribute('aria-expanded', open);
        label.textContent = open ? 'Close' : 'Menu';
        menu.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
        // Keep the keyboard inside the menu while it covers the page
        document.querySelector('main').inert = open;
        document.querySelector('.site-footer').inert = open;
    }

    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menu.classList.contains('is-open')) {
            setOpen(false);
            button.focus();
        }
    });
    // Close it if the window grows back to desktop size
    window.matchMedia('(min-width: 941px)').addEventListener('change', () => setOpen(false));
}

// ==================== 2. SCROLL: PROGRESS BAR + ACTIVE LINK ====================
function setupScrollEffects() {
    const header = document.querySelector('.site-header');
    const progress = document.querySelector('.scroll-progress');
    const links = [...document.querySelectorAll('.nav-links a')];
    const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
    let waiting = false;

    function update() {
        waiting = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
        header.classList.toggle('is-scrolled', window.scrollY > 10);

        // The current section is the last one whose top has passed 40% of the screen
        let current = 0;
        sections.forEach((section, i) => {
            if (section.getBoundingClientRect().top < window.innerHeight * 0.4) current = i;
        });
        if (max > 0 && window.scrollY >= max - 2) current = sections.length - 1;
        links.forEach((link, i) => {
            if (i === current) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }

    // Run at most once per frame, however fast scroll events arrive
    function request() {
        if (!waiting) {
            waiting = true;
            requestAnimationFrame(update);
        }
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
}

// ==================== 3. SCROLL REVEAL ====================
function setupReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // play once
            }
        });
    }, { rootMargin: '0px 0px -15% 0px' });

    document.querySelectorAll('[data-reveal]').forEach((block) => {
        block.querySelectorAll('li').forEach((item, i) => item.style.setProperty('--i', i));
        observer.observe(block);
    });
}

// ==================== EDUCATION TIMELINE ====================
// The line fills with colour as you scroll, and each dot lights up when it arrives.
function setupTimeline() {
    if (reduceMotion) return; // stays fully coloured
    const timeline = document.querySelector('.timeline');
    const items = [...timeline.children];
    let waiting = false;

    function update() {
        waiting = false;
        const dot = parseFloat(getComputedStyle(timeline).getPropertyValue('--dot'));
        const reach = window.innerHeight * 0.72; // the coloured tip sits 72% down the screen
        const dots = items.map((item) => item.getBoundingClientRect().top + dot);
        items.forEach((item, i) => {
            item.classList.toggle('is-ahead', dots[i] > reach);
            if (i < items.length - 1) {
                const fill = (reach - dots[i]) / (dots[i + 1] - dots[i]);
                item.style.setProperty('--fill', Math.min(Math.max(fill, 0), 1));
            }
        });
    }
    function request() {
        if (!waiting) {
            waiting = true;
            requestAnimationFrame(update);
        }
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
}

// ==================== 4. CURSOR GLOW + PROJECT SPOTLIGHT ====================
function setupCursor() {
    if (!hasMouse) return;

    document.querySelectorAll('.project, .card, .about-panel').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const box = card.getBoundingClientRect();
            card.style.setProperty('--x', `${event.clientX - box.left}px`);
            card.style.setProperty('--y', `${event.clientY - box.top}px`);
        });
    });

    if (reduceMotion) return;
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.append(glow);

    let x = 0, y = 0, targetX = 0, targetY = 0, moving = false;
    function follow() {
        // Move 12% of the remaining distance each frame, so it glides behind the mouse
        x += (targetX - x) * 0.12;
        y += (targetY - y) * 0.12;
        glow.style.transform = `translate(${x}px, ${y}px)`;
        moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5;
        if (moving) requestAnimationFrame(follow);
    }
    window.addEventListener('pointermove', (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        if (!moving) {
            moving = true;
            requestAnimationFrame(follow);
        }
    }, { passive: true });
}

// ==================== 5. PROJECT FILTERS ====================
function setupFilters() {
    const holder = document.querySelector('.filters');
    const status = document.querySelector('#filter-status');
    const projects = [...document.querySelectorAll('.project')];
    const categories = ['All', ...new Set(projects.map((p) => p.dataset.category))];
    if (categories.length < 3) return; // nothing worth filtering yet

    categories.forEach((category) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = category;
        button.setAttribute('aria-pressed', category === 'All');
        button.addEventListener('click', () => {
            holder.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
            const apply = () => projects.forEach((p) => {
                p.hidden = category !== 'All' && p.dataset.category !== category;
            });
            // Cross-fades the layout change in browsers that support it
            if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
            else apply();
            const count = projects.filter((p) => category === 'All' || p.dataset.category === category).length;
            status.textContent = `Showing ${count} ${count === 1 ? 'project' : 'projects'}`;
        });
        holder.append(button);
    });
}

// ==================== 6. CONTACT FORM ====================
function setupForm() {
    const form = document.querySelector('#contact-form');
    const button = form.querySelector('button');
    const status = form.querySelector('.form-status');
    const counter = document.querySelector('#message-counter');
    form.noValidate = true; // use our messages instead of the browser's pop-ups

    // Each rule returns an error message, or '' when the value is fine
    const rules = {
        name: (v) => (v.length >= 2 ? '' : 'Enter your name.'),
        email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email like name@example.com.'),
        message: (v) => (v.length >= 10 ? '' : 'Write at least 10 characters.'),
    };
    const inputs = Object.keys(rules).map((id) => document.getElementById(id));

    function check(input) {
        const error = rules[input.id](input.value.trim());
        document.getElementById(`${input.id}-error`).textContent = error;
        input.setAttribute('aria-invalid', Boolean(error));
        input.parentElement.classList.toggle('is-valid', !error);
        return !error;
    }

    const updateCounter = () => { counter.textContent = `${form.message.value.length} / 1000`; };

    inputs.forEach((input) => {
        // First check happens when you leave a field, not while you are still typing
        input.addEventListener('blur', () => { if (input.value) check(input); });
        // After that, errors clear as soon as they are fixed
        input.addEventListener('input', () => {
            if (input.hasAttribute('aria-invalid')) check(input);
            updateCounter();
        });
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const wrong = inputs.filter((input) => !check(input));
        if (wrong.length) {
            status.textContent = '';
            wrong[0].focus();
            return;
        }

        if (!FORM_ENDPOINT) {
            if (CONTACT_EMAIL) {
                const subject = encodeURIComponent(`Portfolio message from ${form.elements.name.value.trim()}`);
                const body = encodeURIComponent(`${form.message.value.trim()}\n\nReply to: ${form.email.value.trim()}`);
                window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
                status.textContent = 'Your email app should open with the message ready to send.';
            } else {
                status.textContent = "This form isn't connected to an inbox yet. Please reach me on GitHub.";
            }
            return;
        }

        button.disabled = true;
        button.textContent = 'Sending…';
        status.textContent = '';
        try {
            const response = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) throw new Error(`Status ${response.status}`);
            form.reset();
            updateCounter();
            inputs.forEach((input) => {
                input.removeAttribute('aria-invalid');
                input.parentElement.classList.remove('is-valid');
            });
            status.textContent = 'Message sent. Thank you, I will reply by email.';
        } catch {
            status.textContent = 'Message not sent. Check your connection and try again.';
        }
        button.disabled = false;
        button.textContent = 'Send message';
    });
}

// ==================== 7. HERO BACKGROUND ANIMATION ====================
// The dots are nodes and the lines are roads. We run Dijkstra up front, starting from
// the photo, so every node learns its distance and which neighbour leads home.
// Moving the mouse then only has to follow those neighbours, which is instant.
function setupHeroGraph() {
    const hero = document.querySelector('.hero');
    const canvas = hero.querySelector('canvas');
    const text = hero.querySelector('.hero-content');
    const photo = hero.querySelector('.hero-image img');
    const ctx = canvas.getContext('2d');
    const WAVE_MS = 1500;

    let width, height, nodes = [], edges = [], furthest = 0;
    let path = [], pointer = null, glow = 0, startTime = null, running = false, onScreen = true;

    // Same "random" layout every visit, so the graph doesn't change on resize
    function makeRandom(seed) {
        return () => {
            seed = (seed * 16807) % 2147483647;
            return seed / 2147483647;
        };
    }

    function build() {
        const box = hero.getBoundingClientRect();
        width = box.width;
        height = box.height;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        const relative = (el, pad) => {
            const r = el.getBoundingClientRect();
            return { left: r.left - box.left - pad, right: r.right - box.left + pad, top: r.top - box.top - pad, bottom: r.bottom - box.top + pad };
        };
        const wall = relative(text, 22); // no nodes here, so paths go around the words
        const p = relative(photo, 0);
        const cx = (p.left + p.right) / 2, cy = (p.top + p.bottom) / 2;
        const radius = (p.right - p.left) / 2 + 22;

        const random = makeRandom(2207);
        const gap = width < 700 ? 52 : 78;
        const cols = Math.ceil(width / gap) + 1, rows = Math.ceil(height / gap) + 1;
        const grid = {};
        nodes = [{ x: cx, y: cy, links: [], dist: Infinity, next: null }]; // node 0 = the photo
        edges = [];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = (c + (random() - 0.5) * 0.7) * gap, y = (r + (random() - 0.5) * 0.7) * gap;
                const inText = x > wall.left && x < wall.right && y > wall.top && y < wall.bottom;
                const inPhoto = Math.hypot(x - cx, y - cy) < radius;
                const outside = x < 8 || y < 8 || x > width - 8 || y > height - 8;
                if (inText || inPhoto || outside) continue;
                grid[`${c},${r}`] = nodes.push({ x, y, links: [], dist: Infinity, next: null }) - 1;
            }
        }

        const connect = (a, b) => {
            if (a === undefined || b === undefined) return;
            const length = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
            nodes[a].links.push([b, length]);
            nodes[b].links.push([a, length]);
            edges.push([a, b]);
        };
        const missing = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const here = grid[`${c},${r}`];
                // Some roads are missing on purpose, so the shortest path isn't obvious
                const right = grid[`${c + 1},${r}`], below = grid[`${c},${r + 1}`];
                random() > 0.2 ? connect(here, right) : missing.push([here, right]);
                random() > 0.2 ? connect(here, below) : missing.push([here, below]);
                if (random() > 0.65) connect(here, grid[`${c + 1},${r + 1}`]);
            }
        }
        // Join the photo to the ring of nodes around it
        for (let i = 1; i < nodes.length; i++) {
            if (Math.hypot(nodes[i].x - cx, nodes[i].y - cy) < radius + gap * 0.55) connect(0, i);
        }

        dijkstra();
        // Put a missing road back if it is the only way to reach an isolated area
        let bridge;
        const reachable = (i) => nodes[i].dist < Infinity;
        while ((bridge = missing.find(([a, b]) => a !== undefined && b !== undefined && reachable(a) !== reachable(b)))) {
            connect(...bridge);
            dijkstra();
        }
        choosePath();
        wake();
    }

    function dijkstra() {
        nodes.forEach((node) => { node.dist = Infinity; node.next = null; });
        nodes[0].dist = 0;
        const unvisited = new Set(nodes.keys());
        while (unvisited.size) {
            let nearest = -1;
            for (const i of unvisited) {
                if (nearest < 0 || nodes[i].dist < nodes[nearest].dist) nearest = i;
            }
            if (nodes[nearest].dist === Infinity) break; // the rest can't be reached
            unvisited.delete(nearest);
            furthest = nodes[nearest].dist;
            for (const [other, length] of nodes[nearest].links) {
                const distance = nodes[nearest].dist + length;
                if (distance < nodes[other].dist) {
                    nodes[other].dist = distance;
                    nodes[other].next = nearest;
                }
            }
        }
    }

    function choosePath() {
        if (!pointer) return; // keep the old path so the line can fade out
        const from = pointer;
        let best = 0, bestGap = Infinity;
        nodes.forEach((node, i) => {
            const gap = Math.hypot(node.x - from.x, node.y - from.y);
            if (node.dist < Infinity && gap < bestGap) { best = i; bestGap = gap; }
        });
        path = [];
        for (let i = best; i !== null; i = nodes[i].next) path.push(nodes[i]);
    }

    function draw(now) {
        startTime ??= now;
        const wave = reduceMotion ? 1 : Math.min((now - startTime) / WAVE_MS, 1);
        const reached = wave * furthest; // how far the search has spread from the photo
        ctx.clearRect(0, 0, width, height);

        ctx.lineWidth = 1;
        for (const [a, b] of edges) {
            const d = Math.max(nodes[a].dist, nodes[b].dist);
            if (d > reached) continue;
            // Lines are bright at the edge of the search, then settle
            const fresh = wave < 1 ? Math.max(0, 1 - (reached - d) / 260) : 0;
            ctx.strokeStyle = `rgba(157, 176, 255, ${0.16 + fresh * 0.6})`;
            ctx.beginPath();
            ctx.moveTo(nodes[a].x, nodes[a].y);
            ctx.lineTo(nodes[b].x, nodes[b].y);
            ctx.stroke();
        }
        ctx.fillStyle = 'rgba(157, 176, 255, 0.5)';
        for (const node of nodes) {
            if (node.dist > reached) continue;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // The golden line fades in while the cursor is here and fades out when it leaves
        const target = pointer ? 1 : 0;
        glow = reduceMotion ? target : glow + (target - glow) * 0.14;
        if (Math.abs(target - glow) < 0.01) glow = target;
        if (wave === 1 && glow > 0 && path.length > 1) drawPath();

        // Only keep drawing while something is still changing, to save battery
        running = onScreen && (wave < 1 || glow !== target);
        if (running) requestAnimationFrame(draw);
    }

    function drawPath() {
        ctx.globalAlpha = glow;
        ctx.strokeStyle = ctx.fillStyle = '#FFB454';
        ctx.lineWidth = 2;
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.beginPath();
        path.forEach((node, i) => (i ? ctx.lineTo(node.x, node.y) : ctx.moveTo(node.x, node.y)));
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(path[0].x, path[0].y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    function wake() {
        if (!running) {
            running = true;
            requestAnimationFrame(draw);
        }
    }

    // Show the line only when the cursor is really over the hero (not over the navbar)
    const header = document.querySelector('.site-header');
    let cursor = null; // last known position on the screen
    function updatePointer() {
        const box = hero.getBoundingClientRect();
        const top = Math.max(box.top, header.getBoundingClientRect().bottom);
        const inside = cursor && cursor.x >= box.left && cursor.x <= box.right && cursor.y >= top && cursor.y <= box.bottom;
        if (!inside && !pointer) return;
        pointer = inside ? { x: cursor.x - box.left, y: cursor.y - box.top } : null;
        choosePath();
        wake();
    }
    function hidePath() {
        cursor = null;
        updatePointer();
    }
    window.addEventListener(hasMouse ? 'pointermove' : 'pointerdown', (event) => {
        cursor = { x: event.clientX, y: event.clientY };
        updatePointer();
    }, { passive: true });
    // Scrolling moves the page under a still cursor, so check again.
    // On touch screens there is no cursor, so scrolling simply hides the line.
    window.addEventListener('scroll', hasMouse ? updatePointer : hidePath, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { if (hasMouse) hidePath(); });

    // Stop drawing when the hero is off screen, to save battery
    new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) wake();
    }).observe(hero);

    // Rebuild when the hero or its text changes size (this also runs it the first time)
    let timer;
    const resizer = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            pointer = null;
            path = [];
            build();
            updatePointer();
        }, nodes.length ? 120 : 0);
    });
    document.fonts.ready.then(() => {
        resizer.observe(hero);
        resizer.observe(photo);
    });
}
