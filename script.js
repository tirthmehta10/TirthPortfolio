/*!
 * Tirth Mehta Portfolio — script.js (3D Edition 2026)
 */

'use strict';

// ── Always land on About/Hero on page load (no scroll restore) ─
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('load', () => {
  if (!window.location.hash) window.scrollTo(0, 0);
});

// ── Custom cursor ─────────────────────────────────────────────
(function () {
  const ring = document.getElementById('cursor-ring');
  const dot  = document.getElementById('cursor-dot');
  if (!ring || !dot) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  function animateCursor() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .pill, .beyond-card, .stat-chip, .card-3d').forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.style.width  = '52px';
      ring.style.height = '52px';
      ring.style.borderColor = 'var(--accent-2)';
    });
    el.addEventListener('mouseleave', () => {
      ring.style.width  = '36px';
      ring.style.height = '36px';
      ring.style.borderColor = 'var(--accent)';
    });
  });
})();


// ── Hero particle canvas ──────────────────────────────────────
(function () {
  const canvas = document.getElementById('hero-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    const hero = document.querySelector('.hero-section');
    canvas.width  = hero ? hero.offsetWidth  : window.innerWidth;
    canvas.height = hero ? hero.offsetHeight : window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const count = 70;
  const dots = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.3 + 0.3,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    alpha: Math.random() * 0.35 + 0.08,
  }));

  let mouseX = -999, mouseY = -999;
  const hero = document.querySelector('.hero-section');
  if (hero) {
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
    });
    hero.addEventListener('mouseleave', () => { mouseX = -999; mouseY = -999; });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    dots.forEach(d => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0) d.x = canvas.width;
      if (d.x > canvas.width) d.x = 0;
      if (d.y < 0) d.y = canvas.height;
      if (d.y > canvas.height) d.y = 0;

      const dx = d.x - mouseX, dy = d.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const alpha = dist < 160 ? d.alpha + (1 - dist / 160) * 0.35 : d.alpha;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(108,92,231,${alpha})`;
      ctx.fill();
    });

    // Connection lines
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = `rgba(108,92,231,${(1 - dist / 110) * 0.14})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }
  draw();
})();


// ── 3D card mouse-tracking tilt ───────────────────────────────
(function () {
  const scene = document.getElementById('cards3dScene');
  if (!scene) return;

  const cards = scene.querySelectorAll('.card-3d');
  const baseTransforms = [
    { ry: -22, rx: 9,  tz: 30 },
    { ry: -14, rx: 5,  tz: 70 },
    { ry: -25, rx: 11, tz: 10 },
    { ry: -16, rx: 6,  tz: 55 },
    { ry: -19, rx: 8,  tz: 35 },
  ];
  const depths = [1.0, 1.6, 0.8, 1.4, 1.1];

  scene.addEventListener('mousemove', e => {
    const r = scene.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width  - 0.5;
    const ny = (e.clientY - r.top)  / r.height - 0.5;

    cards.forEach((c, i) => {
      const b = baseTransforms[i] || baseTransforms[0];
      const d = depths[i] || 1;
      const newRy = b.ry + nx * 14;
      const newRx = b.rx - ny * 10;
      const tx = nx * 10 * d;
      const ty = ny * 6  * d;
      c.style.transform = `rotateY(${newRy}deg) rotateX(${newRx}deg) translateZ(${b.tz}px) translate(${tx}px,${ty}px)`;
    });
  });

  scene.addEventListener('mouseleave', () => {
    cards.forEach((c, i) => {
      const b = baseTransforms[i] || baseTransforms[0];
      c.style.transform = `rotateY(${b.ry}deg) rotateX(${b.rx}deg) translateZ(${b.tz}px)`;
      c.style.animationPlayState = 'running';
    });
  });
})();


// ── Scroll progress bar ───────────────────────────────────────
(function () {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop;
    const scrollH   = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    bar.style.width = (scrollTop / scrollH * 100) + '%';
  }, { passive: true });
})();


// ── Nav: active link on scroll + hamburger ────────────────────
(function () {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('#navLinks a');
  const hamburger = document.getElementById('navToggle');
  const navLinksEl= document.getElementById('navLinks');

  function updateActive() {
    const scrollY = window.scrollY;
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const bot = top + sec.offsetHeight;
      if (scrollY >= top && scrollY < bot) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`#navLinks a[href="#${sec.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  if (hamburger && navLinksEl) {
    hamburger.addEventListener('click', () => navLinksEl.classList.toggle('open'));
    navLinks.forEach(l => l.addEventListener('click', () => navLinksEl.classList.remove('open')));
  }
})();


// ── Smooth scroll ─────────────────────────────────────────────
document.querySelectorAll('.js-scroll-trigger').forEach(link => {
  link.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  });
});


// ── Reveal animations ─────────────────────────────────────────
(function () {
  const els = document.querySelectorAll('.reveal-up, .reveal-right');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
  els.forEach(el => obs.observe(el));
})();


// ── Live clock — Boise MST ────────────────────────────────────
(function () {
  const timeEl = document.getElementById('live-time');
  const dateEl = document.getElementById('live-date');
  if (!timeEl || !dateEl) return;

  function updateClock() {
    const now = new Date();
    const opts     = { timeZone: 'America/Boise', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' };
    const dateOpts = { timeZone: 'America/Boise', weekday: 'short', month: 'short', day: 'numeric' };
    timeEl.textContent = now.toLocaleTimeString('en-US', opts);
    dateEl.textContent = now.toLocaleDateString('en-US', dateOpts);
  }
  updateClock();
  setInterval(updateClock, 1000);
})();


// ── Terminal typewriter ───────────────────────────────────────
(function () {
  const cmdEl = document.getElementById('terminal-cmd');
  const outEl = document.getElementById('terminal-output');
  if (!cmdEl || !outEl) return;

  const sequences = [
    {
      cmd: 'node sync_engine.js --redis',
      output: '✓ 120K+ SKUs synced hourly\n✓ Lightspeed · WPS · Parts Unlimited\n✓ Redis cache: 95% fewer Shopify API calls\n✓ RAG descriptions: grounded'
    },
    {
      cmd: 'git log --oneline -4',
      output: 'a3f9c2e feat: RAG retrieval with Voyage AI\n7b1d04a fix: GraphQL pagination edge\n2c8e71a perf: Redis TTL optimization\n94fa30c feat: split-order dropship routing'
    },
    {
      cmd: 'npm run fulfill:wps',
      output: '▶ Orders pulled: 14\n▶ Submitted to WPS API: 14\n▶ Tracking pushed to Shopify: 14\n✓ No manual order routing'
    },
    {
      cmd: 'cat stack.txt',
      output: 'Java · Python · JavaScript · SQL\nNode.js · FastAPI · Spring Boot · Redis\nClaude · OpenAI · Voyage AI · RAG\nBuilt @ Dillon Automotive · Boise, ID'
    }
  ];

  let seqIdx = 0;

  function typeCmd(text, cb) {
    cmdEl.textContent = ''; outEl.textContent = '';
    let i = 0;
    function step() {
      if (i < text.length) { cmdEl.textContent += text[i++]; setTimeout(step, 55 + Math.random() * 25); }
      else cb();
    }
    step();
  }

  function typeOutput(text, cb) {
    const lines = text.split('\n');
    let lineIdx = 0;
    function nextLine() {
      if (lineIdx < lines.length) {
        outEl.textContent += (lineIdx > 0 ? '\n' : '') + lines[lineIdx++];
        setTimeout(nextLine, 110);
      } else {
        setTimeout(cb, 2600);
      }
    }
    setTimeout(nextLine, 350);
  }

  function runSequence() {
    const seq = sequences[seqIdx % sequences.length];
    seqIdx++;
    typeCmd(seq.cmd, () => typeOutput(seq.output, runSequence));
  }
  setTimeout(runSequence, 600);
})();


// ── Hero typing effect ────────────────────────────────────────
(function () {
  const el = document.getElementById('hero-typing');
  if (!el) return;

  const phrases = [
    'Software Developer',
    'Backend & Integrations Developer',
    'AI Integration Specialist',
    'Full Stack Developer',
    'LLM / RAG Builder',
    'Data Pipeline Engineer',
  ];

  let pIdx = 0, cIdx = 0, deleting = false;

  function type() {
    const current = phrases[pIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++cIdx);
      if (cIdx === current.length) { setTimeout(() => { deleting = true; type(); }, 2000); return; }
    } else {
      el.textContent = current.slice(0, --cIdx);
      if (cIdx === 0) { deleting = false; pIdx = (pIdx + 1) % phrases.length; }
    }
    setTimeout(type, deleting ? 35 : 65);
  }
  type();
})();


// ── Footer year ───────────────────────────────────────────────
(function () {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();


// ── Stat counters ─────────────────────────────────────────────
(function () {
  const chips = document.querySelectorAll('.stat-chip');
  if (!chips.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target.querySelector('.stat-n');
      if (!el) return;
      const target = parseInt(el.dataset.target, 10);
      const start  = performance.now();
      function step(now) {
        const t = Math.min((now - start) / 1400, 1);
        el.textContent = Math.floor((1 - Math.pow(1 - t, 3)) * target);
        if (t < 1) requestAnimationFrame(step); else el.textContent = target;
      }
      requestAnimationFrame(step);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  chips.forEach(c => obs.observe(c));
})();


// ── Skill bars ────────────────────────────────────────────────
(function () {
  const bars = document.querySelectorAll('.bar-fill');
  if (!bars.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const pct = entry.target.dataset.pct || 0;
        const idx = Array.from(bars).indexOf(entry.target);
        setTimeout(() => { entry.target.style.width = pct + '%'; }, idx * 80);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => obs.observe(b));
})();


// ── Pill hover lift ───────────────────────────────────────────
document.querySelectorAll('.pill, .tag, .sp3').forEach(pill => {
  pill.addEventListener('mouseenter', function () {
    this.style.transform  = 'translateY(-2px) scale(1.04)';
    this.style.transition = 'transform 0.18s ease';
  });
  pill.addEventListener('mouseleave', function () {
    this.style.transform = '';
  });
});


// ── Subsystem tabs ────────────────────────────────────────────
(function () {
  const tabs   = document.querySelectorAll('.sys-tab');
  const panels = document.querySelectorAll('.sys-panel');
  if (!tabs.length) return;
  tabs.forEach(tab => {
    tab.addEventListener('click', function () {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      this.classList.add('active');
      const target = document.getElementById('tab-' + this.dataset.tab);
      if (target) target.classList.add('active');
    });
  });
})();

// ── Quick view modal ──────────────────────────────────────────
(function () {
  const modal = document.getElementById('quickView');
  if (!modal) return;
  const closeBtn = modal.querySelector('.qv-close');
  let lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-quick-open]').forEach(b => b.addEventListener('click', open));
  modal.querySelectorAll('[data-quick-close]').forEach(b => b.addEventListener('click', close));
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = modal.querySelectorAll('a[href], button');
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();


// ── Clickable flagship metrics ────────────────────────────────
(function () {
  const story = document.getElementById('metricStory');
  const boxes = document.querySelectorAll('button.metric-box[data-story]');
  if (!story || !boxes.length) return;
  const text = story.querySelector('.ms-text');
  boxes.forEach(box => {
    box.addEventListener('click', () => {
      boxes.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      box.classList.add('active');
      box.setAttribute('aria-pressed', 'true');
      text.textContent = box.dataset.story;
      story.classList.remove('swap');
      void story.offsetWidth;
      story.classList.add('swap');
    });
  });
})();


// ── Fit check: answers come only from the resume facts below ──
(function () {
  const askOut = document.getElementById('fitAskOut');
  const jdOut  = document.getElementById('fitJdOut');
  if (!askOut || !jdOut) return;

  const DILLON = 'Dillon Automotive', MARLABS = 'Marlabs', UTD = 'UT Dallas', SOFTVAN = 'Softvan';

  // Every line here is taken from the resume. k = terms to look for.
  const FACTS = [
    { label: 'Java', k: ['java', 'jvm'], ev: [
      [MARLABS, "built the booking service for Hilton's hotel reservation platform with Spring Boot and Spring Cloud"],
      [SOFTVAN, 'engineered Java/Spring Boot microservices with Spring Data JPA, Hibernate and MySQL'] ] },
    { label: 'Spring Boot / Spring ecosystem', k: ['spring boot', 'spring cloud', 'spring security', 'spring data', 'spring framework', 'spring', 'hibernate', 'jpa'], ev: [
      [MARLABS, 'Spring Boot + Spring Cloud booking service, secured with Spring Security and OAuth 2.0'],
      [SOFTVAN, 'Spring Boot microservices using Spring Data JPA and Hibernate'] ] },
    { label: 'Python', k: ['python'], ev: [
      [DILLON, 'Python ETL workflow ingesting ~40 VinSolutions CRM exports, reconciled against source totals'],
      [DILLON, 'FastAPI / Azure Functions REST API with role-based access'],
      ['QuantMind Lab', 'GPT-style transformer and BPE tokenizer written from scratch in PyTorch'] ] },
    { label: 'JavaScript', k: ['javascript', 'es6', 'ecmascript'], ev: [
      [DILLON, 'Node.js + Redis service syncing 120K+ SKUs hourly'],
      [UTD, 'refactored JavaScript to cut page load time by 60% and code duplication by 20%'] ] },
    { label: 'Node.js', k: ['node.js', 'nodejs', 'node js', 'node'], ev: [
      [DILLON, 'Node.js + Redis service syncing 120K+ SKUs hourly from Lightspeed, WPS and Parts Unlimited'],
      ['ModusMove', 'Node.js on Vercel Serverless'] ] },
    { label: 'React', k: ['react', 'reactjs', 'react.js'], ev: [
      [UTD, 'led 3 developers building React applications with 6 professors, raising user engagement by 30%'],
      ['ModusMove', 'live React app'] ] },
    { label: 'FastAPI', k: ['fastapi'], ev: [
      [DILLON, 'FastAPI / Azure Functions REST API with role-based access, 0.13% failure rate over 52K+ operations'] ] },
    { label: 'REST APIs', k: ['restful', 'rest api', 'rest apis', 'api design', 'apis', 'api'], raw: /\bREST(ful)?\b/, ev: [
      [DILLON, 'FastAPI / Azure Functions REST API with role-based access'],
      [MARLABS, "designed the REST APIs and MySQL schema for Hilton's booking service"],
      [DILLON, 'catalog onboarding from supplier CSV, XML and REST feeds'] ] },
    { label: 'GraphQL', k: ['graphql'], ev: [ ['Technical skills', 'listed under Backend & APIs'] ] },
    { label: 'Microservices', k: ['microservices', 'microservice', 'distributed systems'], ev: [
      [SOFTVAN, 'Java/Spring Boot microservices with Spring Data JPA, Hibernate, MySQL and REST APIs'],
      [MARLABS, 'booking service on Spring Boot and Spring Cloud'] ] },
    { label: 'SQL & relational databases', k: ['sql', 'mysql', 'postgresql', 'postgres', 'relational database', 'relational databases', 'rdbms', 'database design', 'schema design'], ev: [
      [DILLON, 'nightly SFTP-to-Azure SQL pipeline behind the pace dashboard'],
      [MARLABS, "designed the MySQL schema for Hilton's booking service"],
      ['Technical skills', 'Azure SQL, PostgreSQL, MySQL'] ] },
    { label: 'Redis / caching', k: ['redis', 'caching', 'cache'], ev: [
      [DILLON, 'Node.js + Redis service with 95% fewer Shopify API calls'] ] },
    { label: 'Azure', k: ['azure', 'azure sql', 'azure functions'], ev: [
      [DILLON, 'nightly SFTP-to-Azure SQL pipeline and a FastAPI / Azure Functions REST API'] ] },
    { label: 'AWS (Amazon S3)', k: ['aws', 'amazon web services', 's3', 'amazon s3'], ev: [
      [SOFTVAN, 'integrated CNN-based ML models with AWS S3-backed data pipelines'] ] },
    { label: 'Serverless', k: ['serverless', 'cloud functions', 'vercel'], ev: [
      [DILLON, 'Azure Functions REST API'], ['ModusMove', 'Node.js on Vercel Serverless'] ] },
    { label: 'Data pipelines / ETL', k: ['etl', 'data pipeline', 'data pipelines', 'pipelines', 'pipeline', 'data engineering', 'batch processing', 'batch'], ev: [
      [DILLON, 'nightly SFTP-to-Azure SQL pipeline automating KPI reporting for 8 businesses'],
      [DILLON, 'Python ETL workflow over ~40 VinSolutions CRM exports, publishing funnel metrics and salesperson rankings'] ] },
    { label: 'Third-party integrations', k: ['integration', 'integrations', 'third-party', 'third party', 'shopify', 'e-commerce', 'ecommerce'], ev: [
      [DILLON, 'syncs 120K+ SKUs hourly from Lightspeed, WPS and Parts Unlimited into Shopify'],
      [DILLON, 'automated dropship fulfillment across 12 warehouses: availability, split orders, POs, tracking'] ] },
    { label: 'LLMs / Generative AI', k: ['llm', 'llms', 'large language model', 'large language models', 'generative ai', 'genai', 'gen ai', 'claude', 'anthropic', 'openai', 'gpt', 'ai integration', 'ai'], ev: [
      [DILLON, 'production LLM/RAG system (Claude, Voyage AI) grounding product descriptions in 3,000+ approved examples'],
      ['ModusMove', 'GPT-4o-mini plan generation with an 870+ exercise fallback when the model fails'],
      ['QuantMind Lab', 'GPT-style transformer implemented from scratch'] ] },
    { label: 'RAG / embeddings', k: ['rag', 'retrieval augmented', 'retrieval-augmented', 'embeddings', 'embedding', 'vector search', 'voyage', 'semantic search'], ev: [
      [DILLON, 'embeddings, cosine-similarity retrieval and scoring that cuts repeat LLM calls, over 3,000+ approved examples'] ] },
    { label: 'LLM evaluation', k: ['llm evaluation', 'model evaluation', 'evals'], ev: [
      ['QuantMind Lab', 'transformer benchmarked against Kneser-Ney n-gram baselines on 100 MB of SEC 10-K text'],
      ['Technical skills', 'LLM Evaluation listed under AI/ML'] ] },
    { label: 'Machine learning / deep learning', k: ['machine learning', 'ml', 'deep learning', 'pytorch', 'neural network', 'neural networks', 'transformer', 'transformers', 'cnn', 'cnns', 'computer vision'], ev: [
      ['QuantMind Lab', 'GPT-style transformer and byte-level BPE tokenizer from scratch in PyTorch'],
      [SOFTVAN, 'CNN-based ML models delivering a 25% performance improvement in computer-vision processing'] ] },
    { label: 'Docker / CI-CD', k: ['docker', 'jenkins', 'ci/cd', 'cicd', 'ci cd', 'continuous integration', 'containers', 'containerization'], ev: [
      [MARLABS, 'containerized the app with Docker for the Jenkins CI/CD pipeline'] ] },
    { label: 'Testing', k: ['testing', 'unit testing', 'unit tests', 'junit', 'automated tests', 'test automation', 'tdd'], ev: [
      [MARLABS, 'covered reservation services with JUnit 5 tests'],
      ['QuantMind Lab', '430 automated tests'] ] },
    { label: 'Security / auth', k: ['oauth', 'oauth 2.0', 'oauth2', 'authentication', 'authorization', 'rbac', 'role-based access', 'security'], ev: [
      [MARLABS, 'secured reservation services with Spring Security and OAuth 2.0'],
      [DILLON, 'REST API with role-based access'] ] },
    { label: 'Git / GitHub', k: ['git', 'github', 'version control'], ev: [ ['Technical skills', 'Git and GitHub'] ] },
    { label: 'C#', k: ['c#', '.net', 'dotnet'], ev: [ ['Technical skills', 'C# listed under Languages'] ] },
    { label: 'DuckDB / knowledge graphs', k: ['duckdb', 'networkx', 'knowledge graph', 'knowledge graphs'], ev: [
      ['QuantMind Lab', 'point-in-time DuckDB platform over 129K SEC filings for 664 companies, with a 124K-edge knowledge graph'] ] },
    { label: 'Dashboards / reporting', k: ['dashboard', 'dashboards', 'reporting', 'kpi', 'kpis', 'analytics', 'business intelligence'], ev: [
      [DILLON, 'pace dashboard automating KPI reporting for 8 businesses'],
      [DILLON, 'daily sales visibility across 7 stores: funnel metrics and salesperson rankings'] ] },
    { label: 'Leadership & ownership', k: ['lead', 'led', 'leadership', 'team lead', 'mentor', 'mentoring', 'ownership', 'owner', 'end-to-end', 'end to end', 'sole developer', 'independently', 'self-starter'], ev: [
      [DILLON, 'sole developer of three production systems'],
      [UTD, 'led 3 developers building React applications with 6 professors'] ] },
    { label: 'Performance & reliability', ask: true, k: ['performance', 'optimization', 'optimisation', 'reliability', 'scalability', 'scalable', 'latency'], ev: [
      [DILLON, '95% fewer Shopify API calls; 0.13% failure rate over 52K+ operations'],
      [UTD, 'cut page load time by 60%'] ] },
    { label: 'Experience', k: ['years', 'experience', 'background', 'career', 'worked'], ask: true, ev: [
      ['Summary', '3+ years as a software developer in Java, Python and JavaScript'],
      ['Roles', 'Dillon Automotive (Dec 2024 – Present), Marlabs, UT Dallas, Softvan'] ] },
    { label: 'Education', k: ['education', 'degree', 'masters', "master's", 'master', 'bachelor', 'gpa', 'university', 'school'], ask: true, ev: [
      ['M.S. Computer Science', 'University of Texas at Dallas, May 2023, GPA 3.6/4'],
      ['B.E. Computer Engineering', 'Gujarat Technological University, Jul 2021, CGPA 9.09/10'] ] },
    { label: 'Location', k: ['location', 'located', 'based', 'where', 'city'], ask: true, ev: [
      ['Current role', 'Dillon Automotive, Boise, ID'] ] },
    { label: 'Contact', k: ['contact', 'email', 'reach', 'phone', 'call', 'hire', 'interview'], ask: true, ev: [
      ['Email', 'tirthmehta1099@gmail.com'], ['LinkedIn', 'linkedin.com/in/tirthmehta10'] ] }
  ];

  // Common posting terms that are NOT on the resume. Shown honestly, never claimed.
  const NOT_ON_RESUME = ['Kubernetes', 'Terraform', 'Kafka', 'TypeScript', 'Angular', 'Vue', 'Next.js', 'Django', 'Flask', 'Golang', 'Rust', 'C++', 'Ruby', 'Rails', 'PHP', 'Swift', 'Kotlin', 'Scala', 'MongoDB', 'DynamoDB', 'Cassandra', 'Elasticsearch', 'Snowflake', 'Databricks', 'Spark', 'Airflow', 'dbt', 'GCP', 'Google Cloud', 'Lambda', 'EC2', 'RabbitMQ', 'gRPC', 'Tableau', 'Power BI', 'Salesforce', 'LangChain', 'TensorFlow', 'Hadoop', 'Linux', 'Ansible', 'Datadog', 'Splunk', 'Oracle', 'SAP'];

  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // match a term as a whole token, without lookbehind (older Safari)
  const has = (text, term) => new RegExp('(^|[^a-z0-9+#])' + esc(term.toLowerCase()) + '(?![a-z0-9+#])').test(text);

  function findFacts(raw, forAsk) {
    let text = ' ' + raw.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const hits = [];
    // "javascript" must not count as "java"
    const noJs = text.replace(/javascript/g, ' js-lang ');
    FACTS.forEach(f => {
      if (f.ask && !forAsk) return;
      const src = f.label === 'Java' ? noJs : text;
      if (f.k.some(term => has(src, term)) || (f.raw && f.raw.test(raw))) hits.push(f);
    });
    return hits;
  }
  // words that are also plain English only count when capitalised as a product name
  const CASED = ['Swift', 'Spark', 'SAP', 'Rust', 'Lambda', 'Oracle', 'Rails', 'Flask', 'Scala', 'Vue'];
  const findMissing = raw => {
    const text = ' ' + raw.toLowerCase().replace(/\s+/g, ' ') + ' ';
    return NOT_ON_RESUME.filter(t => CASED.includes(t)
      ? new RegExp('(^|[^A-Za-z0-9+#])' + esc(t) + '(?![A-Za-z0-9+#])').test(raw)
      : has(text, t));
  };

  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };

  function factNode(f, max) {
    const item = el('div', 'fit-item');
    item.appendChild(el('div', 'fit-item-label', f.label));
    const ul = el('ul');
    f.ev.slice(0, max).forEach(([where, what]) => {
      const li = el('li');
      li.appendChild(el('b', null, where));
      li.appendChild(document.createTextNode(' — ' + what));
      ul.appendChild(li);
    });
    item.appendChild(ul);
    return item;
  }
  function note(label, body) {
    const item = el('div', 'fit-item fit-miss');
    item.appendChild(el('div', 'fit-item-label', label));
    const ul = el('ul'); ul.appendChild(el('li', null, body)); item.appendChild(ul);
    return item;
  }

  // Ask
  const input = document.getElementById('fitAskInput');
  const chips = document.querySelectorAll('.fit-chip');
  function answer(q) {
    askOut.textContent = '';
    if (!q.trim()) return;
    const hits = findFacts(q, true);
    const missing = findMissing(q);
    // prefer specific topics over the broad ones when both match
    const broad = ['REST APIs', 'LLMs / Generative AI', 'Experience', 'Performance & reliability', 'Leadership & ownership'];
    const specific = hits.filter(h => !broad.includes(h.label));
    const show = (specific.length ? specific.concat(hits.filter(h => broad.includes(h.label))) : hits).slice(0, 3);
    show.forEach(f => askOut.appendChild(factNode(f, 3)));
    if (missing.length) askOut.appendChild(note(missing.join(', '), "Not on my resume, so I won't claim it here."));
    if (!show.length && !missing.length) askOut.appendChild(note('No match', "That isn't something my resume covers in those words. Try a technology or topic, or email me and I'll answer directly."));
  }
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.classList.remove('active'));
    c.classList.add('active');
    input.value = c.dataset.q;
    answer(c.dataset.q);
  }));
  const askForm = document.getElementById('fitAskForm');
  if (askForm) askForm.addEventListener('submit', e => { e.preventDefault(); chips.forEach(x => x.classList.remove('active')); answer(input.value); });

  // Job description
  const jd = document.getElementById('fitJd');
  const jdBtn = document.getElementById('fitJdBtn');
  const jdClear = document.getElementById('fitJdClear');
  function check() {
    jdOut.textContent = '';
    const raw = jd.value;
    if (raw.trim().length < 20) { jdOut.appendChild(note('Paste a posting', 'Paste the requirements section of a job description and I will line it up against my resume.')); return; }
    const hits = findFacts(raw, false);
    const missing = findMissing(raw);
    const total = hits.length + missing.length;
    if (!total) { jdOut.appendChild(note('Nothing recognised', "I couldn't pick out specific technologies in that text. Try pasting the requirements or qualifications section.")); return; }
    const score = el('div', 'fit-score');
    score.appendChild(el('b', null, hits.length + ' / ' + total));
    score.appendChild(el('span', null, 'skills named in this posting are backed by my resume'));
    jdOut.appendChild(score);
    const meter = el('div', 'fit-meter'); const bar = el('i'); meter.appendChild(bar); jdOut.appendChild(meter);
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = Math.round(hits.length / total * 100) + '%'; }));
    hits.forEach(f => jdOut.appendChild(factNode(f, 2)));
    if (missing.length) jdOut.appendChild(note('Not on my resume: ' + missing.join(', '), "I haven't listed these, so I'm not claiming them."));
  }
  if (jdBtn) jdBtn.addEventListener('click', check);
  if (jdClear) jdClear.addEventListener('click', () => { jd.value = ''; jdOut.textContent = ''; jd.focus(); });
})();


// ── Copy email ────────────────────────────────────────────────
(function () {
  const btn = document.getElementById('copyEmail');
  if (!btn || !navigator.clipboard) { if (btn) btn.style.display = 'none'; return; }
  const label = btn.querySelector('span');
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText('tirthmehta1099@gmail.com').then(() => {
      btn.classList.add('copied'); label.textContent = 'Copied to clipboard';
      setTimeout(() => { btn.classList.remove('copied'); label.textContent = 'Copy email address'; }, 2000);
    });
  });
})();
