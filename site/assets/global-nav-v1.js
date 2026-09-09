(() => {
  // Layout 1.0.0: one fluid page frame; map workspaces and the home constellation stay intact.
  const layoutPath = location.pathname.replace(/\/+$/, '') || '/';
  if (!['/', '/monitor', '/nexus'].includes(layoutPath)) {
    const nestedFrame = ['/commissions/evidence-court', '/commissions/forked-basel',
      '/commissions/neural-network-lab', '/commissions/signal-observatory',
      '/machine-room/providers', '/commissions/mini-ai-observatory'].includes(layoutPath);
    document.body.dataset.pageFrame = nestedFrame ? 'nested' : 'fluid';
    const frameStyle = document.createElement('link');
    frameStyle.rel = 'stylesheet';
    frameStyle.href = '/assets/page-frame-v1.css?v=20260907-1';
    document.head.appendChild(frameStyle);
  }
  if (document.querySelector('.ss-global-nav')) return;

  const path = location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(location.search);
  const isMauritius = path.startsWith('/regions/mauritius');
  const availableLanguages = isMauritius ? ['en', 'fr'] : ['en'];
  const language = availableLanguages.includes(params.get('lang')) ? params.get('lang') : 'en';
  if (!isMauritius && params.has('lang')) {
    const cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete('lang');
    history.replaceState(history.state, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
  }
  document.documentElement.lang = language;
  document.body.dataset.language = language;
  if (!document.body.dataset.observatory) {
    const inferred = path.startsWith('/commissions') ? 'commission'
      : path.startsWith('/regions') ? 'region'
      : path.startsWith('/collections/intelligence') ? 'internet'
      : path.startsWith('/collections/systems') ? 'climate'
      : path.startsWith('/machine-room') ? 'machine'
      : '';
    if (inferred) document.body.dataset.observatory = inferred;
  }
  const labels = {
    en: { home: 'Home', intelligence: 'Intelligence', systems: 'Systems', regions: 'Regions', methods: 'Methods & Tools', work: 'Client work', notes: 'Notes', about: 'About', contact: 'Contact', menu: 'Open navigation', close: 'Close navigation', skip: 'Skip to content' },
    fr: { home: 'Accueil', intelligence: 'Intelligence', systems: 'Systèmes', regions: 'Régions', methods: 'Méthodes et outils', work: 'Mandats', notes: 'Notes', about: 'À propos', contact: 'Contact', menu: 'Ouvrir la navigation', close: 'Fermer la navigation', skip: 'Aller au contenu' }
  }[language];
  const withLanguage = href => {
    if (language !== 'fr' || href.startsWith('mailto:')) return href;
    const url = new URL(href, location.origin);
    if (!url.pathname.startsWith('/regions/mauritius')) return url.pathname + url.search + url.hash;
    url.searchParams.set('lang', 'fr');
    return url.pathname + url.search + url.hash;
  };
  const sections = [
    { label: labels.home, href: '/', match: p => p === '/' },
    { label: labels.intelligence, href: '/collections/intelligence/', match: p => p.startsWith('/collections/intelligence') || p.startsWith('/monitor') || p.startsWith('/nexus') || p.startsWith('/internet') },
    { label: labels.systems, href: '/collections/systems/', match: p => p.startsWith('/collections/systems') || p.startsWith('/hfo') || p.startsWith('/climate') || p.startsWith('/health') || p.startsWith('/machine-room') },
    { label: labels.regions, href: '/regions/', match: p => p.startsWith('/regions') },
    { label: labels.methods, href: '/collections/methods/', match: p => p.startsWith('/collections/methods') || p.startsWith('/ic-tprm') || p.startsWith('/agent-governance') },
    { label: labels.work, href: '/commissions/', match: p => p.startsWith('/commissions') },
    { label: labels.notes, href: '/notes/', match: p => p.startsWith('/notes') },
    { label: labels.about, href: '/about/', match: p => p.startsWith('/about') },
  ];

  const nav = document.createElement('header');
  nav.className = 'ss-global-nav';
  nav.setAttribute('role', 'banner');
  nav.innerHTML = `
    <a class="ss-skip-link" href="#main-content">${labels.skip}</a>
    <a class="ss-global-brand" href="${withLanguage('/')}" aria-label="Sebastien Spiess — home">SEBASTIEN SPIESS</a>
    <button class="ss-global-menu" type="button" aria-expanded="false" aria-controls="ss-global-links" aria-label="${labels.menu}">☰</button>
    <nav class="ss-global-navlinks" id="ss-global-links" aria-label="Main navigation">
      ${sections.map(item => `<a href="${withLanguage(item.href)}"${item.match(path) ? ' aria-current="page"' : ''}>${item.label}</a>`).join('')}
      ${availableLanguages.length > 1 ? `<span class="ss-global-languages" aria-label="Language">${availableLanguages.map(code => `<button type="button" data-language-code="${code}"${code === language ? ' aria-current="true"' : ''}>${code.toUpperCase()}</button>`).join('')}</span>` : ''}
      <a class="ss-global-contact" href="${withLanguage('/contact/')}"${path.startsWith('/contact') ? ' aria-current="page"' : ''}>${labels.contact}</a>
    </nav>`;

  document.body.classList.add('ss-has-global-nav');
  const mainContent = document.querySelector('main') || document.querySelector('[role="main"]');
  if (mainContent && !mainContent.id) mainContent.id = 'main-content';
  [...document.body.children].forEach(element => {
    if (element.matches('header, .ss-ribbon') && (element.querySelector('nav') || element.matches('.ss-ribbon') || element.querySelectorAll('a').length >= 2)) element.classList.add('ss-legacy-nav');
  });
  document.body.prepend(nav);
  if (mainContent) {
    nav.querySelector('.ss-skip-link').setAttribute('href', `#${mainContent.id}`);
    mainContent.setAttribute('tabindex', '-1');
    nav.querySelector('.ss-skip-link').addEventListener('click', () => {
      requestAnimationFrame(() => mainContent.focus({ preventScroll: true }));
    });
  }

  nav.querySelectorAll('[data-language-code]').forEach(button => button.addEventListener('click', () => {
    const next = new URL(location.href);
    if (button.dataset.languageCode === 'en') next.searchParams.delete('lang');
    else next.searchParams.set('lang', button.dataset.languageCode);
    location.href = next.href;
  }));

  [...document.body.children].forEach(element => {
    if (element === nav) return;
    if (getComputedStyle(element).position === 'sticky') element.classList.add('ss-local-sticky');
  });

  const menu = nav.querySelector('.ss-global-menu');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? labels.close : labels.menu);
    menu.textContent = open ? '×' : '☰';
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && nav.classList.contains('is-open')) menu.click();
  });
  document.addEventListener('keydown', event => {
    const isEscape = event.key === 'Escape' || event.key === 'Esc' || event.code === 'Escape' || event.keyCode === 27 || event.which === 27;
    let handledEscape = false;
    if (isEscape && nav.classList.contains('is-open')) {
      menu.click();
      menu.focus();
      handledEscape = true;
    }
    if (isEscape) {
      const openProjectDetails = document.querySelector('.ss-project-more');
      if (openProjectDetails?.open) {
        openProjectDetails.open = false;
        openProjectDetails.querySelector('summary')?.focus();
        handledEscape = true;
      }
    }
    if (handledEscape) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  const stories = {
    '/monitor': {
      image: 'post-06-global-command-monitor.webp', title: 'Global Command & Disaster Monitor',
      en: ['A living window on reported hazards', 'Follow earthquakes, satellite thermal detections, severe weather and other official signals without confusing detection with impact or attribution.', 'Near-real-time feeds are powerful but incomplete: every signal keeps its publisher, observation time and scientific boundary.']
    },
    '/nexus': {
      image: 'post-07-global-conflict-nexus.webp', title: 'Global Conflict Nexus',
      en: ['Read reported conflict as evidence, not spectacle', 'Explore where and when documented events concentrate, how reporting changes and which comparisons the source can support.', 'Fatalities are reported estimates. Geographic density reflects recorded events and must not be read as a complete measure of human suffering.']
    },
    '/internet': {
      image: 'post-03-fragile-internet-earth.webp', title: 'Fragile Internet Earth',
      en: ['The physical geography behind the cloud', 'Trace submarine cables, landing points, routing visibility and open network measurements to understand where digital connectivity depends on place.', 'Public topology is incomplete; visibility is not capacity, resilience or outage probability.']
    },
    '/climate': {
      image: 'post-04-climate-planetary-change.webp', title: 'Climate Extremes & Planetary Change',
      en: ['From observed change to conditional futures', 'Compare atmosphere, ocean, cryosphere and country-scale climate evidence while keeping observations separate from model projections.', 'Scenarios are not forecasts, national averages are not local reality and individual events require dedicated attribution studies.']
    },
    '/hfo': {
      image: 'post-08-humanity-futures.webp', title: 'Humanity Futures Observatory',
      en: ['How global change meets human systems', 'Explore population, heat, water, food and adaptive capacity through observed records and scenario-conditioned projections.', 'The observatory exposes dependencies and uncertainty rather than compressing societies into a single risk score.']
    },
    '/health': {
      image: 'post-09-global-health-security.webp', title: 'Global Pathogen & Health Security',
      en: ['Outbreak signals in their public-health context', 'Connect official outbreak notices with prevention coverage and health-system context while preserving incompatible units and reporting systems.', 'This is a public evidence interface, not diagnosis, personal medical advice or an epidemic forecast.']
    },
    '/machine-room': {
      image: 'post-02-machine-room.webp', title: 'The Machine Room',
      en: ['Observe the AI ecosystem from models to operations and control', 'Follow documented model releases, public provider status, security evidence, physical infrastructure and control architectures in one evidence-centred system.', 'The interface separates public observations, published incidents, derived measures and conditional teaching models; it does not claim complete coverage, provider-wide uptime or takeover probability.']
    },
    '/agent-governance': {
      image: 'post-11-agent-governance.jpg', title: 'Agent Governance Lab',
      en: ['Give an agent a job. See what can escape.', 'Turn an abstract AI-agent design into an inspectable security architecture: define authority, map safeguards, replay threats and record the strength of control evidence.', 'The lab is a deterministic architecture decision instrument. Its ordinal results are not breach probabilities, certification, regulatory advice or penetration-test findings.']
    },
    '/regions/mauritius': {
      image: 'post-05-mauritius-observatory.webp', title: 'Mauritius Island Systems Observatory',
      en: ['An island read as one connected system', 'Explore how climate, water, coasts, development, property, mobility and trade change across Mauritius and its islands.', 'The story joins evidence without turning parallel trends into causal claims. Local and national scales remain visible.'],
      fr: ['Lire une île comme un système interconnecté', 'Explorez l’évolution du climat, de l’eau, des côtes, de l’urbanisation, de l’immobilier, des mobilités et du commerce à Maurice et dans ses îles.', 'Le récit relie les observations sans transformer des tendances parallèles en causalité. Les échelles locale et nationale restent visibles.']
    },
    '/commissions/bristol-climate': {
      image: 'post-10-bristol-climate.webp', title: 'South England Climate & Ground Conditions',
      en: ['Climate evidence built for a geological question', 'Move from long monthly records to daily extremes, river response, groundwater and ground evidence around Bristol and across England.', 'Statistical association is kept separate from geological causality; reconstructed, reanalysis and station records are explicitly labelled.']
    }
  };
  const evidenceProfiles = {
    '/monitor': ['observation', 'derived'],
    '/nexus': ['observation', 'derived', 'association'],
    '/internet': ['observation', 'derived', 'association'],
    '/climate': ['observation', 'derived', 'projection'],
    '/hfo': ['observation', 'derived', 'projection'],
    '/health': ['observation', 'derived', 'association'],
    '/machine-room': ['observation', 'derived', 'hypothesis', 'projection'],
    '/agent-governance': ['derived', 'hypothesis'],
    '/regions/mauritius': ['observation', 'derived', 'association', 'projection', 'not-estimable'],
    '/commissions/bristol-climate': ['observation', 'derived', 'association', 'not-estimable']
  };
  const evidenceVocabulary = {
    en: {
      title: 'EVIDENCE CLASSES USED IN THIS SYSTEM',
      observation: ['Observation', 'A direct measurement or a documented report from the named publisher.'],
      derived: ['Derived', 'Calculated from cited inputs; the transformation must remain reproducible.'],
      association: ['Association', 'A statistical relationship that does not by itself establish causality.'],
      projection: ['Projection', 'A conditional model outcome under stated assumptions—not a prediction.'],
      hypothesis: ['Hypothesis', 'A testable proposition or scenario, not an established finding.'],
      'not-estimable': ['Not estimable', 'The available evidence lacks the coverage, denominator or comparability required.']
    },
    fr: {
      title: 'CLASSES DE PREUVES UTILISÉES DANS CE SYSTÈME',
      observation: ['Observation', 'Mesure directe ou signalement documenté par la source nommée.'],
      derived: ['Dérivé', 'Calcul issu de données citées; la transformation doit rester reproductible.'],
      association: ['Association', 'Relation statistique qui ne démontre pas à elle seule une causalité.'],
      projection: ['Projection', 'Résultat conditionnel d’un modèle sous hypothèses explicites — pas une prédiction.'],
      hypothesis: ['Hypothèse', 'Proposition ou scénario testable, pas un résultat établi.'],
      'not-estimable': ['Non estimable', 'La couverture, le dénominateur ou la comparabilité nécessaires font défaut.']
    }
  };
  const statusProfiles = {
    '/monitor': { version: '5.2.0', status: 'Operational', artifact: '2026-09-02', review: '2026-09-02', mode: 'Near-real-time source cache' },
    '/nexus': { version: '2.1.0', status: 'Operational', artifact: '2026-09-02', review: '2026-09-02', mode: 'Versioned event snapshot' },
    '/internet': { version: '1.0.0', status: 'Operational', artifact: '2026-09-02', review: '2026-09-02', mode: 'Live + versioned network evidence' },
    '/climate': { version: '2.1.0', status: 'Operational', artifact: '2026-09-03', review: '2026-09-03', mode: 'Observed records + IPCC-assessed pathways' },
    '/hfo': { version: '3.3.0', status: 'Operational', artifact: '2026-09-08', review: '2026-09-08', mode: 'Observed + scenario-conditioned evidence' },
    '/health': { version: '3.1.0', status: 'Operational', artifact: '2026-09-02', review: '2026-09-02', mode: 'Official reports + contextual indicators' },
    '/machine-room': { version: '2.4.1', status: 'Operational', artifact: '2026-09-09', review: '2026-09-09', mode: 'Models + provider operations + security evidence + electricity demand' },
    '/agent-governance': { version: '2.1.0', status: 'Interactive diagnostic', artifact: '2026-09-04', review: '2026-09-04', mode: 'Guided design review + browser-local ACS 1.0 reference simulation' },
    '/regions/mauritius': { version: '4.0.0', status: 'Operational', statusFr: 'Opérationnel', artifact: '2026-08-31', review: '2026-09-02', mode: 'Official statistics + conditional projections', modeFr: 'Statistiques officielles + projections conditionnelles' },
    '/commissions/bristol-climate': { version: '5.0.0', status: 'Public commission', artifact: '2026-08-31', review: '2026-09-02', mode: 'Stations + reanalysis + derived evidence' }
  };
  const methodProfiles = {
    '/monitor': '/monitor/methods/',
    '/nexus': '/nexus/methods/',
    '/internet': '/internet/methods/',
    '/climate': '/climate/#sources',
    '/hfo': '/hfo/#method',
    '/health': '/health/methods/',
    '/machine-room': '/machine-room/#evidence',
    '/agent-governance': '/agent-governance/#method',
    '/regions/mauritius': '/regions/mauritius/#methods',
    '/commissions/bristol-climate': '/commissions/bristol-climate/#documentation'
  };
  const readingProfiles = {
    '/monitor': ['Current signals reported by selected public feeds.', 'Use filters and source time to identify where follow-up is needed.', 'A detection is not verified impact, attribution or a complete event census.'],
    '/nexus': ['Reported conflict events, locations and documented fatality estimates.', 'Compare patterns only within the selected source, period and coverage.', 'Counts are not a complete census; location and fatality estimates carry uncertainty.'],
    '/internet': ['Published infrastructure plus selected routing and connectivity observations.', 'Read cables, BGP visibility and active measurements as separate evidence layers.', 'A mapped cable or route does not prove capacity, redundancy or operational resilience.'],
    '/climate': ['Observed indicators and assessed, scenario-conditioned future pathways.', 'Keep variable, baseline, unit and evidence class visible while comparing places.', 'A projection is not a prediction; map coverage and uncertainty differ by dataset.'],
    '/hfo': ['Population, exposure, water, food and capacity indicators from several sources.', 'Compare trajectories only after checking scenario, year and source compatibility.', 'Parallel trends do not establish causation and cross-source reference periods differ.'],
    '/health': ['Official outbreak notices and contextual health-system indicators.', 'Use publication date, reporting scope and missingness before comparing countries.', 'Outbreak notices are not exhaustive and contextual indicators do not explain causation.'],
    '/machine-room': ['Versioned model records, a mixed security corpus and conditional control scenarios.', 'Filter by evidence class and open the primary record before interpreting a count.', 'Corpus volume is not incident prevalence; the causal test is hypothetical, not a forecast.'],
    '/regions/mauritius': ['Island indicators at national and documented subnational scales.', 'Check reference year, denominator and spatial unit for every comparison.', 'Indicators with different years or boundaries must not be read as direct causal evidence.'],
    '/commissions/bristol-climate': ['Station, regional, reanalysis, river and geological evidence at different scales.', 'Select comparable periods and read units, spatial support and missing-value rules.', 'Association does not establish geological causality and records are never silently spliced.']
  };
  const statusLabels = language === 'fr'
    ? { title: 'ÉTAT DU SYSTÈME', service: 'STATUT', version: 'VERSION', review: 'DERNIÈRE REVUE', artifact: 'ARTEFACT MIS À JOUR', mode: 'MODE DE PREUVE', methods: 'MÉTHODES & PREUVES', boundary: 'La date de revue documente le dernier contrôle éditorial et méthodologique; la date de l’artefact indique le fichier local le plus récent.' }
    : { title: 'SYSTEM STATUS', service: 'STATUS', version: 'VERSION', review: 'LAST REVIEW', artifact: 'ARTIFACT UPDATED', mode: 'EVIDENCE MODE', methods: 'METHODS & EVIDENCE', boundary: 'Last review records the latest editorial and methodological check; artifact date means the newest local data file.' };
  const story = stories[path];
  if (story && path !== '/agent-governance') {
    const copy = story[language] || story.en;
    const storyLabels = language === 'fr'
        ? { eyebrow: 'CONTEXTE DU PROJET', more: 'CONTEXTE & PREUVES', caption: 'Illustration éditoriale · pas une visualisation de données', credit: 'Conçu et édité par Sebastien Spiess · professionnel de l’informatique et visualisateur de données indépendant' }
        : { eyebrow: 'PROJECT CONTEXT', more: 'CONTEXT & EVIDENCE', caption: 'Editorial artwork · not a data visualisation', credit: 'Designed and curated by Sebastien Spiess · IT professional and independent data visualiser' };
    const panel = document.createElement('section');
    panel.className = 'ss-project-story';
    const vocabulary = evidenceVocabulary[language] || evidenceVocabulary.en;
    const evidenceKey = `<section class="ss-evidence-key" aria-label="${vocabulary.title}"><b>${vocabulary.title}</b><ul>${(evidenceProfiles[path] || []).map(kind => `<li data-kind="${kind}"><strong>${vocabulary[kind][0]}</strong><span>${vocabulary[kind][1]}</span></li>`).join('')}</ul></section>`;
    const status = statusProfiles[path];
    const visibleStatus = status ? `<dl class="ss-project-meta" aria-label="${statusLabels.title}"><div><dt>${statusLabels.version}</dt><dd>${status.version}</dd></div><div><dt>${statusLabels.service}</dt><dd><i></i>${language === 'fr' && status.statusFr ? status.statusFr : status.status}</dd></div><div><dt>${statusLabels.review}</dt><dd><time datetime="${status.review}">${status.review}</time></dd></div></dl>` : '';
    const caseStudyLink = path === '/commissions/bristol-climate' ? '<a class="ss-case-study-link" href="/commissions/bristol-climate/case-study/">READ THE FULL CASE STUDY →</a>' : '';
    const reading = readingProfiles[path];
    const readingContract = reading ? `<section class="ss-reading-contract" aria-label="How to read this system"><div><b>What you see</b><span>${reading[0]}</span></div><div><b>How to read it</b><span>${reading[1]}</span></div><div><b>Do not infer</b><span>${reading[2]}</span></div></section>` : '';
    const methodsLink = methodProfiles[path] ? `<a class="ss-methods-action" href="${withLanguage(methodProfiles[path])}">${statusLabels.methods} →</a>` : '';
    const systemStatus = status ? `<section class="ss-system-status" aria-label="${statusLabels.title}"><b>${statusLabels.title}</b><dl><div><dt>${statusLabels.version}</dt><dd>${status.version}</dd></div><div><dt>${statusLabels.service}</dt><dd><i></i>${language === 'fr' && status.statusFr ? status.statusFr : status.status}</dd></div><div><dt>${statusLabels.review}</dt><dd><time datetime="${status.review}">${status.review}</time></dd></div><div><dt>${statusLabels.artifact}</dt><dd><time datetime="${status.artifact}">${status.artifact}</time></dd></div><div><dt>${statusLabels.mode}</dt><dd>${language === 'fr' && status.modeFr ? status.modeFr : status.mode}</dd></div></dl><p>${statusLabels.boundary}</p>${methodsLink}</section>` : '';
    panel.innerHTML = `<figure><img src="/assets/project-art/${story.image}" alt="Editorial artwork for ${story.title}" width="640" height="360" decoding="async"></figure><div class="ss-project-copy"><span>${storyLabels.eyebrow}</span><h2>${copy[0]}</h2><p>${copy[1]}</p>${visibleStatus}${caseStudyLink}</div><details class="ss-project-more"><summary>${storyLabels.more}</summary><div class="ss-project-details"><span class="ss-art-disclosure">${storyLabels.caption}</span><p class="ss-project-boundary">${copy[2]}</p>${readingContract}${systemStatus}${evidenceKey}<small>${storyLabels.credit}</small></div></details>`;
    nav.insertAdjacentElement('afterend', panel);

    const projectDetails = panel.querySelector('.ss-project-more');
    projectDetails.addEventListener('keydown', event => {
      if (event.key === 'Escape' && projectDetails.open) {
        projectDetails.open = false;
        projectDetails.querySelector('summary').focus();
      }
    });

    const trust = document.querySelector('.ss-trustbar');
    if (trust) panel.querySelector('.ss-project-details').append(trust);

    const syncDashboardOffset = () => {
      const bottom = Math.ceil(panel.getBoundingClientRect().bottom);
      document.documentElement.style.setProperty('--monitor-ribbon-height', `${bottom}px`);
      document.documentElement.style.setProperty('--nexus-top', `${bottom}px`);
    };
    syncDashboardOffset();
    window.addEventListener('resize', syncDashboardOffset);
    new ResizeObserver(syncDashboardOffset).observe(panel);
  }

  requestAnimationFrame(() => { document.documentElement.lang = language; document.body.dataset.language = language; });

  const canonical = document.querySelector('link[rel="canonical"]')?.href || `${location.origin}${path === '/' ? '/' : `${path}/`}`;
  const canonicalUrl = new URL(canonical);
  canonicalUrl.search = '';
  canonicalUrl.hash = '';
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove());
  const alternates = [...availableLanguages, 'x-default'];
  alternates.forEach(code => {
    const href = new URL(canonicalUrl);
    if (code !== 'en' && code !== 'x-default') href.searchParams.set('lang', code);
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = code;
    link.href = href.href;
    document.head.append(link);
  });
})();
