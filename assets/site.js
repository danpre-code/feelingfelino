/* ==========================================================================
   Feeling Felino — Script condiviso per tutte le pagine
   ========================================================================== */

const SITE_CONFIG = {
    // 1. Link Calendly reali (con pagamento Stripe integrato)
    calendly: {
        singola:           'https://calendly.com/feelingfelino-info/consulenza-singola',
        mese1:             'https://calendly.com/feelingfelino-info/percorso-1-mese',
        mesi2:             'https://calendly.com/feelingfelino-info/percorso-2-mesi',
        grandiCambiamenti: 'https://calendly.com/feelingfelino-info/percorso-grandi-cambiamenti'
    },
    calendlyThemeParams: 'background_color=ffffff&text_color=232121&primary_color=f28f4b&hide_gdpr_banner=1&locale=it',

    // 2. Stripe Payment Links per le Gift Card (se vuoti, precompila la richiesta su contatti.html)
    stripeGiftLinks: {
        singola:           'https://buy.stripe.com/28EbJ19ZB9AWbDV73FaR204',
        mese1:             'https://buy.stripe.com/aFa00j4FhfZkbDV5ZBaR202',
        mesi2:             'https://buy.stripe.com/5kQ00jfjVdRccHZ73FaR203',
        grandiCambiamenti: 'https://buy.stripe.com/eVq14ndbNcN84bt2NpaR208',
        custom:            'https://buy.stripe.com/4gM5kD1t53cyazR87JaR201'
    },

    // 2B. Link diretto pagina vendita/catalogo Guide (Payhip)
    guidesShopUrl: 'https://payhip.com/FeelingFelino',

    // 3. Video intervista (playlist YouTube no-cookie caricata solo al clic — zero peso in apertura pagina)
    videoInterviewEmbedUrl: 'https://www.youtube-nocookie.com/embed/videoseries?list=PLYisIkvNudaz82Pf_74MyXNMBY1Is50hL',
    videoInterviewPlaylistUrl: 'https://youtube.com/playlist?list=PLYisIkvNudaz82Pf_74MyXNMBY1Is50hL',
    videoInterviewMobileUrl: 'https://www.youtube.com/watch?v=CVjWHjtMBqQ&list=PLYisIkvNudaz82Pf_74MyXNMBY1Is50hL&index=1',

    // 4. Endpoint reali per i moduli (Formspree / Brevo / MailerLite)
    forms: {
        contactEndpoint: '',
        pdfGuideEndpoint: 'https://70ba095b.sibforms.com/serve/MUIFAB9cmE4tV-TfMGO--2FXzSEsqHisRYYlGz0m6uBQ1SkgDegoxSXrr71OA1SN7qdreI_d_JPRjS86BN-lZr1JIAepSI--Nv5fFkwE6BN7AaO-ZNgYwYnv0FQ9slC-34BOG_qUTPbRgDUeiHXUo4knnlFQCMUkyEZJd1pxPG4XCcOrR-SgDuJAc2-KJqrqpg8MID_50VCF1AxQ9A=='
    },

    // 5. Link ufficiali Iubenda (se vuoti, apre la modale riepilogativa GDPR)
    iubenda: {
        siteId:           '4006162',
        cookiePolicyId:   '29001147',
        privacyPolicyUrl: 'https://www.iubenda.com/privacy-policy/29001147',
        cookiePolicyUrl:  'https://www.iubenda.com/privacy-policy/29001147/cookie-policy',
        termsUrl:         ''
    },

    // 6. Contatto WhatsApp ufficiale (numero internazionale senza + o spazi)
    whatsapp: {
        phone: '393780605867',
        defaultMessage: 'Ciao Daniela, ti scrivo dal sito Feeling Felino per avere informazioni sui tuoi percorsi di consulenza.'
    },

    email: 'info@feelingfelino.it'
};

function triggerAnim(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
}

// Helper fallback immagini
function resolveAssetFallback(imgEl) {
    const base = imgEl.getAttribute('data-asset-base');
    if (!base) return;
    const candidates = [
        'assets/' + base + '.webp',
        'assets/' + base + '.jpg',
        'assets/' + base + '.jpeg',
        'assets/' + base + '.JPEG',
        'assets/' + base + '.png'
    ];
    let step = parseInt(imgEl.getAttribute('data-fallback-step') || '0', 10);
    if (step < candidates.length) {
        imgEl.setAttribute('data-fallback-step', String(step + 1));
        imgEl.src = candidates[step];
    } else {
        imgEl.onerror = null;
    }
}

// Caricamento on-demand + pre-riscaldamento intelligente di Calendly
// (0 KB al caricamento iniziale, ma istantaneo quando l'utente si avvicina o clicca "Prenota")
let calendlyLoadPromise = null;
let calendlyPreconnected = false;

function preconnectCalendly() {
    if (calendlyPreconnected) return;
    calendlyPreconnected = true;
    ['https://assets.calendly.com', 'https://calendly.com'].forEach((origin) => {
        if (!document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
            const link = document.createElement('link');
            link.rel = 'preconnect';
            link.href = origin;
            link.crossOrigin = 'anonymous';
            document.head.appendChild(link);
        }
    });
}

function loadCalendlyAssets() {
    if (window.Calendly && typeof window.Calendly.initPopupWidget === 'function' &&
        document.querySelector('link[data-calendly-css="loaded"]')) {
        return Promise.resolve(true);
    }
    if (calendlyLoadPromise) return calendlyLoadPromise;

    preconnectCalendly();

    const cssPromise = new Promise((resolve) => {
        const existingLink = document.querySelector('link[href*="assets.calendly.com/assets/external/widget.css"]');
        if (existingLink) {
            if (existingLink.dataset.calendlyCss === 'loaded' || existingLink.sheet) {
                existingLink.dataset.calendlyCss = 'loaded';
                resolve(true);
                return;
            }
            existingLink.addEventListener('load', () => { existingLink.dataset.calendlyCss = 'loaded'; resolve(true); }, { once: true });
            existingLink.addEventListener('error', () => resolve(false), { once: true });
            return;
        }
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://assets.calendly.com/assets/external/widget.css';
        const cssTimeout = setTimeout(() => resolve(true), 4000);
        link.onload = () => {
            clearTimeout(cssTimeout);
            link.dataset.calendlyCss = 'loaded';
            resolve(true);
        };
        link.onerror = () => {
            clearTimeout(cssTimeout);
            resolve(false);
        };
        document.head.appendChild(link);
    });

    const jsPromise = new Promise((resolve) => {
        if (window.Calendly && typeof window.Calendly.initPopupWidget === 'function') {
            resolve(true);
            return;
        }
        const existingScript = document.querySelector('script[src*="assets.calendly.com/assets/external/widget.js"]');
        if (existingScript) {
            existingScript.addEventListener('load', () => resolve(Boolean(window.Calendly && typeof window.Calendly.initPopupWidget === 'function')), { once: true });
            existingScript.addEventListener('error', () => resolve(false), { once: true });
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://assets.calendly.com/assets/external/widget.js';
        script.async = true;
        const timeoutId = setTimeout(() => resolve(false), 6000);
        script.onload = () => {
            clearTimeout(timeoutId);
            resolve(Boolean(window.Calendly && typeof window.Calendly.initPopupWidget === 'function'));
        };
        script.onerror = () => {
            clearTimeout(timeoutId);
            resolve(false);
        };
        document.head.appendChild(script);
    });

    calendlyLoadPromise = Promise.all([cssPromise, jsPromise]).then(([cssOk, jsOk]) => {
        const ready = Boolean(cssOk && jsOk && window.Calendly && typeof window.Calendly.initPopupWidget === 'function');
        if (!ready) calendlyLoadPromise = null;
        return ready;
    });

    return calendlyLoadPromise;
}

function initCalendlyWarmup() {
    const triggers = document.querySelectorAll('[onclick*="openCalendly"]');
    if (!triggers.length) return;

    const warmOnce = () => { loadCalendlyAssets(); };

    // 1. Pre-carica non appena l'utente passa sopra o tocca un pulsante "Prenota"
    triggers.forEach((el) => {
        el.addEventListener('pointerenter', warmOnce, { passive: true, once: true });
        el.addEventListener('touchstart', warmOnce, { passive: true, once: true });
        el.addEventListener('focus', warmOnce, { passive: true, once: true });
    });

    // 2. Su pagine con i pulsanti "Prenota", pre-carica in background appena l'utente scorre vicino alle card
    if ('IntersectionObserver' in window) {
        const calObs = new IntersectionObserver((entries, obs) => {
            if (entries.some((e) => e.isIntersecting)) {
                warmOnce();
                obs.disconnect();
            }
        }, { rootMargin: '250px 0px' });
        triggers.forEach((el) => calObs.observe(el));
    }
}

// Apertura Popup Calendly (caricato solo al clic su "Prenota")
function openCalendly(planKey) {
    const baseUrl = SITE_CONFIG.calendly[planKey];
    if (!baseUrl) return;
    const sep = baseUrl.includes('?') ? '&' : '?';
    const themedUrl = baseUrl + sep + SITE_CONFIG.calendlyThemeParams;

    if (window.Calendly && typeof window.Calendly.initPopupWidget === 'function' &&
        document.querySelector('link[data-calendly-css="loaded"]')) {
        window.Calendly.initPopupWidget({ url: themedUrl });
        return;
    }

    document.body.style.cursor = 'progress';
    loadCalendlyAssets().then((ready) => {
        document.body.style.cursor = '';
        if (ready && window.Calendly && typeof window.Calendly.initPopupWidget === 'function') {
            window.Calendly.initPopupWidget({ url: themedUrl });
        } else {
            window.open(themedUrl, '_blank', 'noopener,noreferrer');
        }
    });
}

// ==========================================================================
// QUIZ INTERATTIVO 30 SECONDI ("Quale percorso fa per te?")
// ==========================================================================

const QUIZ_PACKAGES = {
    singola: {
        key: 'singola',
        pageUrl: 'consulenza-singola.html',
        badge: 'Incontro Unico',
        title: 'Consulenza Singola',
        price: '60€',
        optionValue: 'Consulenza Singola (60€)',
        headerBg: '#F9D2A9',
        headerText: '#232121',
        headerBorder: false,
        shortSummary: 'Un incontro mirato da 60 minuti con relazione scritta per orientarti in autonomia.',
        features: [
            'Questionario pre-consulenza e visione dei video di casa e del gatto',
            'Analisi preliminare del caso',
            '<strong class="font-semibold">60 minuti</strong> di videoconsulenza online',
            '<strong class="font-semibold">Relazione scritta personalizzata</strong> con piano pratico e link ai prodotti consigliati'
        ]
    },
    mese1: {
        key: 'mese1',
        pageUrl: 'percorso-1-mese.html',
        badge: '30 Giorni',
        title: 'Percorso 1 mese',
        price: '119€',
        optionValue: 'Percorso 1 Mese (119€)',
        headerBg: '#B2B8A3',
        headerText: '#232121',
        headerBorder: false,
        shortSummary: '60 minuti di consulenza, monitoraggio settimanale per 30 giorni e videochiamata finale.',
        features: [
            'Questionario pre-consulenza e visione dei video di casa e del gatto',
            'Analisi preliminare del caso',
            '<strong class="font-semibold">60 minuti</strong> di videoconsulenza iniziale',
            'Monitoraggio settimanale per <strong class="font-semibold">30 giorni (3 messaggi totali)</strong>',
            '<strong class="font-semibold">1 videochiamata finale di 30 minuti</strong>',
            '<strong class="font-semibold">Relazione scritta personalizzata</strong> con piano pratico e link ai prodotti consigliati'
        ]
    },
    mesi2: {
        key: 'mesi2',
        pageUrl: 'percorso-2-mesi.html',
        badge: '60 Giorni',
        title: 'Percorso 2 mesi',
        price: '199€',
        optionValue: 'Percorso 2 Mesi (199€)',
        headerBg: '#A46862',
        headerText: '#FFFFFF',
        headerBorder: false,
        shortSummary: '90 minuti di consulenza approfondita e 60 giorni di affiancamento settimanale.',
        features: [
            'Questionario pre-consulenza e visione dei video di casa e del gatto',
            'Analisi preliminare del caso',
            '<strong class="font-semibold">90 minuti</strong> di videoconsulenza iniziale',
            'Monitoraggio settimanale per <strong class="font-semibold">60 giorni (7 messaggi totali)</strong>',
            '<strong class="font-semibold">1 videochiamata finale di 30 minuti</strong>',
            '<strong class="font-semibold">Relazione scritta personalizzata</strong> con piano pratico e link ai prodotti consigliati'
        ]
    },
    grandiCambiamenti: {
        key: 'grandiCambiamenti',
        pageUrl: 'percorso-grandi-cambiamenti.html',
        badge: '35 Giorni',
        title: 'Percorso Grandi Cambiamenti',
        price: '149€',
        optionValue: 'Percorso Grandi Cambiamenti (149€)',
        headerBg: '#F9F9ED',
        headerText: '#232121',
        headerBorder: true,
        shortSummary: 'Affiancamento per 35 giorni con consulenza iniziale, monitoraggio settimanale e chiusura.',
        features: [
            'Questionario pre-consulenza e visione dei video di casa e del gatto',
            'Analisi preliminare del caso',
            '<strong class="font-semibold">60 minuti</strong> di videoconsulenza iniziale',
            'Monitoraggio settimanale per <strong class="font-semibold">35 giorni (3 messaggi totali)</strong>',
            '<strong class="font-semibold">1 videochiamata finale di 30 minuti</strong>',
            '<strong class="font-semibold">Relazione scritta personalizzata</strong> con piano pratico e link ai prodotti consigliati'
        ]
    }
};

const QUIZ_QUESTIONS = [
    {
        id: 'situation',
        question: 'Qual è la situazione principale che stai vivendo?',
        options: [
            {
                id: 'prevenzione',
                icon: 'ph-duotone ph-house-line',
                label: 'Dubbi specifici, prevenzione o organizzare casa a misura di gatto',
                shortText: 'dubbi specifici, prevenzione o organizzazione degli spazi domestici',
                weights: { singola: 5, mese1: 1, mesi2: 0, grandiCambiamenti: 1 }
            },
            {
                id: 'disagio',
                icon: 'ph-duotone ph-warning-circle',
                label: 'Comportamenti che creano disagio (pipì fuori lettiera, graffi, miagolii, stress)',
                shortText: 'comportamenti di disagio (come eliminazioni fuori lettiera, graffi, miagolii o stress)',
                weights: { singola: 1, mese1: 4, mesi2: 3, grandiCambiamenti: 0 }
            },
            {
                id: 'convivenza',
                icon: 'ph-duotone ph-chats-teardrop',
                label: 'Tensioni o difficoltà di convivenza tra più gatti',
                shortText: 'tensioni o difficoltà di convivenza tra più gatti',
                weights: { singola: 0, mese1: 2, mesi2: 5, grandiCambiamenti: 1 }
            },
            {
                id: 'cambiamento',
                icon: 'ph-duotone ph-compass',
                label: 'Inserimento di un nuovo gatto o grande cambiamento (trasloco, lavori, arrivo di un bebè)',
                shortText: 'inserimento di un nuovo gatto o un grande cambiamento in casa',
                weights: { singola: 1, mese1: 1, mesi2: 1, grandiCambiamenti: 6 }
            }
        ]
    },
    {
        id: 'duration',
        question: 'Da quanto tempo si presenta la situazione?',
        options: [
            {
                id: 'prima',
                icon: 'ph-duotone ph-calendar-blank',
                label: 'Non è ancora iniziata, voglio prepararmi prima',
                shortText: 'non è ancora iniziata (fase preventiva)',
                weights: { singola: 3, mese1: 0, mesi2: 0, grandiCambiamenti: 4 }
            },
            {
                id: 'poco',
                icon: 'ph-duotone ph-clock',
                label: 'Da poco (qualche giorno o poche settimane)',
                shortText: 'è iniziata da poco (giorni o poche settimane)',
                weights: { singola: 1, mese1: 4, mesi2: 2, grandiCambiamenti: 1 }
            },
            {
                id: 'mesi',
                icon: 'ph-duotone ph-calendar-dots',
                label: 'Da diversi mesi',
                shortText: 'si presenta da diversi mesi',
                weights: { singola: 0, mese1: 2, mesi2: 4, grandiCambiamenti: 0 }
            },
            {
                id: 'molto',
                icon: 'ph-duotone ph-hourglass-medium',
                label: 'Da molto tempo oppure la situazione è particolarmente delicata',
                shortText: 'dura da molto tempo o è particolarmente delicata',
                weights: { singola: 0, mese1: 1, mesi2: 5, grandiCambiamenti: 2 }
            }
        ]
    },
    {
        id: 'cats',
        question: 'Quanti gatti vivono (o vivranno) in casa?',
        options: [
            {
                id: 'uno',
                icon: 'ph-duotone ph-cat',
                label: '1 gatto',
                shortText: '1 gatto',
                weights: { singola: 2, mese1: 2, mesi2: 0, grandiCambiamenti: 1 }
            },
            {
                id: 'due',
                icon: 'ph-duotone ph-paw-print',
                label: '2 gatti',
                shortText: '2 gatti',
                weights: { singola: 0, mese1: 2, mesi2: 3, grandiCambiamenti: 1 }
            },
            {
                id: 'tre_piu',
                icon: 'ph-duotone ph-users-three',
                label: '3 o più gatti',
                shortText: '3 o più gatti',
                weights: { singola: 0, mese1: 1, mesi2: 4, grandiCambiamenti: 1 }
            },
            {
                id: 'nuovo',
                icon: 'ph-duotone ph-sparkle',
                label: 'Sta per arrivare un nuovo gatto',
                shortText: 'sta per arrivare un nuovo gatto',
                weights: { singola: 1, mese1: 0, mesi2: 1, grandiCambiamenti: 5 }
            }
        ]
    },
    {
        id: 'support',
        question: 'Di quanto supporto senti di aver bisogno?',
        options: [
            {
                id: 'autonomia',
                icon: 'ph-duotone ph-map-trifold',
                label: 'Un quadro chiaro e indicazioni pratiche da applicare in autonomia',
                shortText: 'indicazioni chiare e pratiche da applicare in autonomia',
                weights: { singola: 6, mese1: 1, mesi2: 0, grandiCambiamenti: 0 }
            },
            {
                id: 'mese',
                icon: 'ph-duotone ph-calendar-check',
                label: 'Confronto settimanale per circa un mese per monitorare i progressi',
                shortText: 'un confronto settimanale per circa un mese',
                weights: { singola: 0, mese1: 5, mesi2: 1, grandiCambiamenti: 2 }
            },
            {
                id: 'duemesi',
                icon: 'ph-duotone ph-path',
                label: 'Un percorso più lungo di 2 mesi per consolidare cambiamenti profondi',
                shortText: 'un percorso di 2 mesi per consolidare cambiamenti profondi',
                weights: { singola: 0, mese1: 1, mesi2: 6, grandiCambiamenti: 1 }
            },
            {
                id: 'ravvicinato',
                icon: 'ph-duotone ph-hand-heart',
                label: 'Supporto ravvicinato e guidato passo passo durante le fasi più delicate',
                shortText: 'un supporto guidato passo passo nelle fasi più delicate',
                weights: { singola: 0, mese1: 2, mesi2: 2, grandiCambiamenti: 5 }
            }
        ]
    }
];

const quizState = {
    step: 0,
    answers: [null, null, null, null],
    startedAt: 0,
    elapsedSeconds: 0,
    isAdvancing: false,
    resultPrimaryKey: null,
    resultSecondaryKey: null,
    showingAlternative: false
};

function syncBodyScrollLock() {
    const quizModal = document.getElementById('quiz-modal');
    const genericModal = document.getElementById('generic-modal');
    const certLightbox = document.getElementById('cert-lightbox');
    const anyOpen = (quizModal && !quizModal.classList.contains('hidden')) ||
                    (genericModal && !genericModal.classList.contains('hidden')) ||
                    (certLightbox && !certLightbox.classList.contains('hidden'));
    document.body.classList.toggle('modal-open', Boolean(anyOpen));
}

// Modali globali (Quiz, Video Intervista, Privacy/Cookie/Termini)
function ensureSharedModals() {
    if (document.getElementById('quiz-modal')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
        <!-- MODAL QUIZ ORIENTATIVO 30 SECONDI -->
        <div id="quiz-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title" class="fixed inset-0 z-50 hidden bg-[#260C09]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5" onclick="closeQuizModal()">
            <div class="modal-card-anim bg-[#FEF7ED] rounded-[28px] max-w-xl w-full max-h-[92vh] flex flex-col border border-[#D9B6BC]/70 shadow-2xl overflow-hidden relative" onclick="event.stopPropagation()">
                <!-- Header fisso -->
                <div class="bg-white/95 px-5 sm:px-7 pt-5 pb-4 border-b border-[#D9B6BC]/45 shrink-0">
                    <div class="flex items-start justify-between gap-4">
                        <div class="min-w-0">
                            <span id="quiz-step-counter" class="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F28F4B]">
                                <i class="ph-fill ph-sparkle"></i> Domanda 1 di 4
                            </span>
                            <h3 id="quiz-modal-title" class="font-editorial text-xl sm:text-2xl font-medium text-[#232121] leading-snug mt-0.5">
                                Quale percorso fa per te?
                            </h3>
                        </div>
                        <button type="button" onclick="closeQuizModal()" aria-label="Chiudi quiz" class="shrink-0 w-9 h-9 rounded-full bg-[#FFE9ED] hover:bg-[#F28F4B] text-[#232121] hover:text-white flex items-center justify-center transition-colors">
                            <i class="ph-bold ph-x text-base"></i>
                        </button>
                    </div>
                    <!-- Barra di progresso -->
                    <div class="mt-3.5 h-2 w-full rounded-full bg-[#FFE9ED] overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="25" id="quiz-progress-track">
                        <div id="quiz-progress-bar" class="quiz-progress-fill h-full rounded-full bg-[#F28F4B]" style="width: 25%;"></div>
                    </div>
                </div>

                <!-- Corpo scrollabile -->
                <div id="quiz-body" class="quiz-scroll overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 flex-1"></div>
            </div>
        </div>

        <!-- MODAL GENERICA (VIDEO INTERVISTA & LEGALE) -->
        <div id="generic-modal" role="dialog" aria-modal="true" class="fixed inset-0 z-50 hidden bg-[#260C09]/65 backdrop-blur-sm flex items-center justify-center p-4" onclick="closeGenericModal()">
            <div class="modal-card-anim bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 border border-[#D9B6BC]/60 shadow-2xl relative" onclick="event.stopPropagation()">
                <button type="button" onclick="closeGenericModal()" aria-label="Chiudi" class="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#FFE9ED] flex items-center justify-center text-[#232121] hover:text-[#F28F4B]">
                    <i class="ph-bold ph-x"></i>
                </button>
                <div id="generic-modal-body"></div>
            </div>
        </div>

        <!-- PULSANTE DISCRETO TORNA SU -->
        <button id="back-to-top" onclick="window.scrollTo({top: 0, behavior: 'smooth'})" aria-label="Torna in cima" class="fixed bottom-5 right-5 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#260C09]/90 hover:bg-[#F28F4B] text-white shadow-lg flex items-center justify-center">
            <i class="ph-bold ph-arrow-up text-base sm:text-lg"></i>
        </button>
    `;
    document.body.appendChild(wrapper);

    if (!window.__ffModalEscBound) {
        window.__ffModalEscBound = true;
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            const quizModal = document.getElementById('quiz-modal');
            const genericModal = document.getElementById('generic-modal');
            if (quizModal && !quizModal.classList.contains('hidden')) {
                closeQuizModal();
            } else if (genericModal && !genericModal.classList.contains('hidden')) {
                closeGenericModal();
            }
        });
    }
}

// Pulsante WhatsApp ufficiale flottante (attivo solo su Home e pagine di acquisto)
function ensureWhatsAppButton() {
    if (!SITE_CONFIG.whatsapp || !SITE_CONFIG.whatsapp.phone) return;
    if (document.body.hasAttribute('data-no-whatsapp')) return;
    const rawPath = (window.location.pathname || '/').replace(/\\/g, '/');
    const cleanPath = rawPath.replace(/\/+$/, '') || '/';
    const allowedPages = [
        /^\/$/,
        /(^|\/)index\.html$/i,
        /(^|\/)percorsi(\.html)?$/i,
        /(^|\/)consulenza-singola(\.html)?$/i,
        /(^|\/)percorso-1-mese(\.html)?$/i,
        /(^|\/)percorso-2-mesi(\.html)?$/i,
        /(^|\/)percorso-grandi-cambiamenti(\.html)?$/i,
        /(^|\/)guide(\.html)?$/i,
        /(^|\/)gift-card(\.html)?$/i
    ];
    if (!allowedPages.some((re) => re.test(cleanPath))) return;
    if (document.getElementById('whatsapp-fab')) {
        document.body.classList.add('has-whatsapp-fab');
        return;
    }

    const waUrl = `https://wa.me/${SITE_CONFIG.whatsapp.phone}?text=${encodeURIComponent(SITE_CONFIG.whatsapp.defaultMessage || '')}`;
    const btn = document.createElement('a');
    btn.id = 'whatsapp-fab';
    btn.href = waUrl;
    btn.setAttribute('data-whatsapp-link', '');
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.setAttribute('aria-label', 'Scrivimi su WhatsApp');
    btn.title = 'Scrivimi su WhatsApp';
    btn.className = 'whatsapp-fab fixed z-[45] w-12 h-12 sm:w-14 sm:h-14 rounded-full text-white flex items-center justify-center group focus:outline-none focus:ring-4 focus:ring-[#25D366]/40';
    btn.innerHTML = `
        <span class="hidden sm:block pointer-events-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 absolute right-16 whitespace-nowrap bg-[#260C09] text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-lg">
            Scrivimi su WhatsApp
        </span>
        <svg viewBox="0 0 32 32" class="w-7 h-7 sm:w-8 sm:h-8 fill-current" aria-hidden="true">
            <path d="M16.004 3.2C8.94 3.2 3.2 8.94 3.2 16.004c0 2.256.59 4.458 1.712 6.398L3.09 29.04l6.81-1.786a12.75 12.75 0 0 0 6.104 1.554h.005c7.06 0 12.8-5.74 12.8-12.804 0-3.42-1.332-6.634-3.75-9.052A12.72 12.72 0 0 0 16.004 3.2Zm0 23.448h-.004a10.62 10.62 0 0 1-5.412-1.48l-.388-.23-4.042 1.06 1.08-3.94-.252-.402a10.58 10.58 0 0 1-1.626-5.652c0-5.868 4.774-10.644 10.648-10.644 2.842 0 5.514 1.108 7.522 3.12a10.575 10.575 0 0 1 3.118 7.528c0 5.868-4.776 10.64-10.644 10.64Zm5.84-7.972c-.32-.16-1.894-.934-2.188-1.042-.292-.106-.506-.16-.72.16-.214.32-.826 1.042-1.014 1.254-.186.214-.374.24-.694.08-.32-.16-1.352-.498-2.576-1.59-.952-.85-1.594-1.898-1.782-2.218-.186-.32-.02-.494.14-.654.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.106-.214.054-.4-.026-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.148 3.094 1.308 3.308c.16.214 2.258 3.448 5.47 4.834.764.33 1.36.528 1.824.676.766.244 1.464.21 2.016.126.614-.092 1.894-.774 2.16-1.522.268-.748.268-1.388.188-1.522-.08-.134-.294-.214-.614-.374Z"/>
        </svg>
    `;
    document.body.appendChild(btn);
    document.body.classList.add('has-whatsapp-fab');
}

function openQuizModal() {
    ensureSharedModals();
    restartQuiz(false);
    const modal = document.getElementById('quiz-modal');
    modal.classList.remove('hidden');
    syncBodyScrollLock();
    const body = document.getElementById('quiz-body');
    if (body) body.scrollTop = 0;
}

function closeQuizModal() {
    const m = document.getElementById('quiz-modal');
    if (m) m.classList.add('hidden');
    quizState.isAdvancing = false;
    syncBodyScrollLock();
}

function restartQuiz(scrollTop = true) {
    quizState.step = 0;
    quizState.answers = [null, null, null, null];
    quizState.startedAt = Date.now();
    quizState.elapsedSeconds = 0;
    quizState.isAdvancing = false;
    quizState.resultPrimaryKey = null;
    quizState.resultSecondaryKey = null;
    quizState.showingAlternative = false;
    renderQuizQuestion();
    if (scrollTop) {
        const body = document.getElementById('quiz-body');
        if (body) body.scrollTop = 0;
    }
}

function renderQuizQuestion() {
    const qIndex = quizState.step;
    const q = QUIZ_QUESTIONS[qIndex];
    const total = QUIZ_QUESTIONS.length;
    const progressPct = Math.round(((qIndex + 1) / total) * 100);

    const counterEl = document.getElementById('quiz-step-counter');
    const titleEl = document.getElementById('quiz-modal-title');
    const barEl = document.getElementById('quiz-progress-bar');
    const trackEl = document.getElementById('quiz-progress-track');
    const bodyEl = document.getElementById('quiz-body');

    if (counterEl) {
        counterEl.innerHTML = `<i class="ph-fill ph-sparkle"></i> Domanda ${qIndex + 1} di ${total}`;
    }
    if (titleEl) {
        titleEl.textContent = 'Quale percorso fa per te?';
    }
    if (barEl) barEl.style.width = `${progressPct}%`;
    if (trackEl) trackEl.setAttribute('aria-valuenow', String(progressPct));

    const selectedIdx = quizState.answers[qIndex];
    const optionsHtml = q.options.map((opt, idx) => {
        const isSelected = selectedIdx === idx;
        return `
            <button type="button" data-quiz-opt="${idx}" onclick="selectQuizOption(${idx})"
                class="quiz-option-btn ${isSelected ? 'is-selected' : ''} w-full text-left p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center gap-3.5 group">
                <span class="quiz-option-icon w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-xl transition-colors">
                    <i class="${opt.icon}"></i>
                </span>
                <span class="flex-1 text-sm text-[#232121] font-medium leading-snug">${opt.label}</span>
                <span class="quiz-option-check w-5 h-5 rounded-full shrink-0 flex items-center justify-center transition-all">
                    <i class="ph-bold ph-check text-[11px]"></i>
                </span>
            </button>
        `;
    }).join('');

    const backBtnHtml = qIndex > 0
        ? `<button type="button" onclick="prevQuizStep()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FFE9ED] text-[#232121] border border-[#D9B6BC]/70 text-xs font-semibold transition-colors">
               <i class="ph-bold ph-arrow-left"></i> Indietro
           </button>`
        : `<span class="text-xs text-[#232121]/55">Seleziona una risposta per proseguire</span>`;

    bodyEl.innerHTML = `
        <div class="quiz-step-anim space-y-4">
            <h4 class="font-editorial text-2xl sm:text-[26px] font-medium text-[#232121] leading-snug">
                ${q.question}
            </h4>
            <div class="space-y-2.5">
                ${optionsHtml}
            </div>
            <div class="pt-3 flex items-center justify-between gap-3">
                ${backBtnHtml}
                <span class="text-[11px] text-[#232121]/55">${qIndex + 1} / ${total}</span>
            </div>
        </div>
    `;
    bodyEl.scrollTop = 0;
}

function selectQuizOption(optionIndex) {
    if (quizState.isAdvancing) return;
    quizState.isAdvancing = true;
    quizState.answers[quizState.step] = optionIndex;

    const buttons = document.querySelectorAll('#quiz-body [data-quiz-opt]');
    buttons.forEach((btn) => {
        const idx = parseInt(btn.getAttribute('data-quiz-opt'), 10);
        btn.classList.toggle('is-selected', idx === optionIndex);
    });

    setTimeout(() => {
        quizState.isAdvancing = false;
        if (quizState.step < QUIZ_QUESTIONS.length - 1) {
            quizState.step += 1;
            renderQuizQuestion();
        } else {
            quizState.elapsedSeconds = Math.max(1, Math.round((Date.now() - quizState.startedAt) / 1000));
            computeAndRenderQuizResult();
        }
    }, 180);
}

function prevQuizStep() {
    if (quizState.isAdvancing) return;
    if (quizState.step > 0) {
        quizState.step -= 1;
        renderQuizQuestion();
    }
}

function computeQuizRanking() {
    const scores = { singola: 0, mese1: 0, mesi2: 0, grandiCambiamenti: 0 };

    QUIZ_QUESTIONS.forEach((q, qIdx) => {
        const ansIdx = quizState.answers[qIdx];
        if (ansIdx === null || !q.options[ansIdx]) return;
        const weights = q.options[ansIdx].weights;
        Object.keys(scores).forEach((planKey) => {
            scores[planKey] += weights[planKey] || 0;
        });
    });

    // Ordine di spareggio coerente con la situazione scelta alla domanda 1
    const q1 = quizState.answers[0];
    const tieBreakOrder = q1 === 3
        ? ['grandiCambiamenti', 'mese1', 'singola', 'mesi2']
        : q1 === 2
            ? ['mesi2', 'mese1', 'grandiCambiamenti', 'singola']
            : q1 === 1
                ? ['mese1', 'mesi2', 'singola', 'grandiCambiamenti']
                : ['singola', 'grandiCambiamenti', 'mese1', 'mesi2'];

    const ranked = Object.keys(scores).sort((a, b) => {
        if (scores[b] !== scores[a]) return scores[b] - scores[a];
        return tieBreakOrder.indexOf(a) - tieBreakOrder.indexOf(b);
    });

    return {
        primaryKey: ranked[0],
        secondaryKey: ranked[1],
        scores
    };
}

function buildQuizExplanation(planKey) {
    const [a0, a1, a2, a3] = quizState.answers;
    const isPreventive = a1 === 0;
    const isMultiCat = a2 === 1 || a2 === 2;
    const isNewCat = a2 === 3;

    if (planKey === 'singola') {
        if (a0 === 0 && isPreventive) {
            return 'Partire prima che compaiano difficoltà è la scelta migliore per il benessere del gatto. Un incontro mirato di 60 minuti ti permette di organizzare spazi, risorse e routine nel modo giusto, con indicazioni scritte chiare da applicare in autonomia.';
        }
        if (a0 === 3 || isNewCat) {
            return 'Per impostare bene le basi prima di una novità e lavorare poi in autonomia, la Consulenza Singola ti offre un quadro chiaro e concreto in 60 minuti, accompagnato da una relazione scritta con indicazioni pratiche e prodotti utili.';
        }
        return 'In base alle tue risposte, un singolo incontro approfondito di 60 minuti è lo strumento più adatto per fare chiarezza sui bisogni del tuo gatto e ricevere indicazioni pratiche e rispettose da mettere subito in atto in autonomia.';
    }

    if (planKey === 'mese1') {
        if (a0 === 1 && a1 === 1) {
            return 'Quando un disagio è comparso da poco, intervenire con gradualità fa una grande differenza. Il Percorso 1 Mese unisce una consulenza iniziale approfondita a 30 giorni di monitoraggio settimanale, così da osservare le risposte del tuo gatto e calibrare gli aggiustamenti passo dopo passo.';
        }
        if (isMultiCat) {
            return 'Con più gatti in casa è utile osservare come evolvono le dinamiche intorno agli spazi e alle risorse nelle prime settimane. Un mese di affiancamento settimanale ti permette di applicare le indicazioni con calma e consolidare i progressi nella videochiamata finale.';
        }
        return 'Questo percorso offre il giusto equilibrio tra ascolto iniziale e continuità: dopo i 60 minuti di videoconsulenza e la relazione scritta, il monitoraggio settimanale per 30 giorni ti aiuta a leggere i segnali del tuo gatto e consolidare il nuovo equilibrio.';
    }

    if (planKey === 'mesi2') {
        if (a0 === 2 || isMultiCat) {
            return 'Le dinamiche tra più gatti richiedono tempo, osservazione attenta e piccoli passaggi rispettosi dei loro tempi. I 90 minuti iniziali e i 60 giorni di monitoraggio settimanale consentono di lavorare sulle radici della convivenza senza forzare alcuna tappa.';
        }
        if (a1 === 2 || a1 === 3) {
            return 'Quando un disagio dura da diversi mesi o è particolarmente delicato, il gatto ha bisogno di tempi distesi per ritrovare sicurezza. Due mesi di affiancamento permettono di procedere con gradualità, adattando il piano ai suoi segnali settimana dopo settimana.';
        }
        return 'Per consolidare cambiamenti profondi e duraturi servono osservazione costante e rispetto dei tempi del gatto. Con 90 minuti di consulenza iniziale e 60 giorni di monitoraggio settimanale possiamo lavorare con metodo e continuità fino alla videochiamata finale.';
    }

    // grandiCambiamenti
    if (isNewCat || a0 === 3) {
        return isPreventive
            ? 'Preparare il gatto prima di un trasloco, di un nuovo arrivo o di una novità in casa riduce moltissimo lo stress da cambiamento. In 35 giorni lavoriamo prima sull’organizzazione degli spazi e poi sull’adattamento graduale, seguendo passo dopo passo i suoi segnali.'
            : 'I grandi cambiamenti e gli inserimenti sono fasi molto sensibili per l’equilibrio territoriale ed emotivo del gatto. Il Percorso Grandi Cambiamenti ti accompagna per 35 giorni con consulenza iniziale, monitoraggio settimanale e chiusura per stabilizzare la nuova routine.';
    }
    return 'Per attraversare una fase delicata senza affrettare i tempi del gatto, un affiancamento strutturato di 35 giorni offre una guida chiara dall’inizio alla fine: consulenza iniziale, monitoraggio settimanale e videochiamata finale per consolidare i risultati.';
}

function buildQuizContactSummary(planKey) {
    const pkg = QUIZ_PACKAGES[planKey];
    const parts = QUIZ_QUESTIONS.map((q, idx) => {
        const opt = q.options[quizState.answers[idx]];
        return opt ? opt.shortText : '';
    });

    return [
        `Ciao Daniela, ho appena completato il quiz orientativo sul sito (risultato consigliato: ${pkg.title} – ${pkg.price}) e vorrei un confronto sulla nostra situazione:`,
        `- Situazione principale: ${parts[0]}`,
        `- Da quanto tempo: ${parts[1]}`,
        `- Gatti in casa: ${parts[2]}`,
        `- Supporto cercato: ${parts[3]}`,
        '',
        'Ti racconto qualche dettaglio in più:'
    ].join('\n');
}

function computeAndRenderQuizResult() {
    loadCalendlyAssets();
    const { primaryKey, secondaryKey } = computeQuizRanking();
    quizState.resultPrimaryKey = primaryKey;
    quizState.resultSecondaryKey = secondaryKey;
    quizState.showingAlternative = false;
    renderQuizResultView();
}

function toggleQuizAlternativeView() {
    quizState.showingAlternative = !quizState.showingAlternative;
    renderQuizResultView();
}

function renderQuizResultView() {
    const activeKey = quizState.showingAlternative ? quizState.resultSecondaryKey : quizState.resultPrimaryKey;
    const otherKey = quizState.showingAlternative ? quizState.resultPrimaryKey : quizState.resultSecondaryKey;
    const pkg = QUIZ_PACKAGES[activeKey];
    const altPkg = QUIZ_PACKAGES[otherKey];
    const showVetNote = quizState.answers[0] === 1;
    const secs = quizState.elapsedSeconds || 1;
    const timeLabel = secs === 1 ? 'Completato in 1 secondo' : `Completato in ${secs} secondi`;

    const counterEl = document.getElementById('quiz-step-counter');
    const titleEl = document.getElementById('quiz-modal-title');
    const barEl = document.getElementById('quiz-progress-bar');
    const trackEl = document.getElementById('quiz-progress-track');
    const bodyEl = document.getElementById('quiz-body');

    if (counterEl) {
        counterEl.innerHTML = `<i class="ph-fill ph-check-circle"></i> ${timeLabel}`;
    }
    if (titleEl) {
        titleEl.textContent = quizState.showingAlternative ? 'Alternativa vicina per voi' : 'Il percorso più adatto a voi';
    }
    if (barEl) barEl.style.width = '100%';
    if (trackEl) trackEl.setAttribute('aria-valuenow', '100');

    const explanation = buildQuizExplanation(activeKey);
    const featuresHtml = pkg.features.map((feat) => `
        <li class="flex items-start gap-2 text-xs sm:text-sm text-[#232121]">
            <i class="ph-fill ph-check-circle text-[#28A745] text-base shrink-0 mt-0.5"></i>
            <span>${feat}</span>
        </li>
    `).join('');

    const vetNoteHtml = showVetNote ? `
        <div class="p-3.5 rounded-2xl bg-white border border-[#D9B6BC]/70 flex items-start gap-3">
            <span class="w-8 h-8 rounded-xl bg-[#FFE9ED] text-[#A46862] flex items-center justify-center shrink-0 mt-0.5">
                <i class="ph-duotone ph-stethoscope text-lg"></i>
            </span>
            <p class="text-xs text-[#232121]/80 leading-relaxed">
                <strong class="text-[#232121] font-semibold">Nota sul benessere fisico:</strong> in presenza di disagi comportamentali (come eliminazioni fuori lettiera, vocalizzi insoliti o cambiamenti improvvisi) è sempre importante confrontarsi anche con il medico veterinario di fiducia per escludere eventuali cause organiche o dolore.
            </p>
        </div>
    ` : '';

    const altSectionLabel = quizState.showingAlternative ? 'Torna al percorso principale consigliato' : 'Alternativa vicina';
    const altToggleLabel = quizState.showingAlternative ? 'Torna al principale' : 'Visualizza';

    bodyEl.innerHTML = `
        <div class="quiz-step-anim space-y-4">
            <!-- Card percorso consigliato -->
            <div class="bg-white rounded-[24px] border border-[#D9B6BC]/60 shadow-sm overflow-hidden">
                <div class="px-5 py-4 sm:px-6 sm:py-5 ${pkg.headerBorder ? 'border-b border-[#D9B6BC]/40' : ''}" style="background-color: ${pkg.headerBg}; color: ${pkg.headerText};">
                    <div class="flex items-center justify-between gap-3">
                        <span class="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F28F4B] text-white">
                            ${pkg.badge}
                        </span>
                        <span class="font-editorial text-3xl sm:text-4xl font-medium" style="color: ${pkg.headerText};">
                            ${pkg.price}
                        </span>
                    </div>
                    <h4 class="font-editorial text-2xl sm:text-[26px] font-medium mt-2 leading-tight" style="color: ${pkg.headerText};">
                        ${pkg.title}
                    </h4>
                </div>
                <div class="p-5 sm:p-6 space-y-4">
                    <p class="text-xs sm:text-sm text-[#232121]/85 leading-relaxed">
                        ${explanation}
                    </p>
                    <ul class="space-y-2 pt-1 border-t border-[#D9B6BC]/35">
                        ${featuresHtml}
                    </ul>
                    <div class="pt-2 flex flex-col sm:flex-row gap-2.5">
                        <button type="button" onclick="closeQuizModal(); openCalendly('${pkg.key}')"
                            class="flex-1 py-3.5 px-5 rounded-2xl bg-[#F28F4B] hover:bg-[#232121] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm">
                            <i class="ph-bold ph-calendar-check"></i>
                            <span>Prenota questo percorso</span>
                        </button>
                        <button type="button" onclick="sendQuizResultToContact('${pkg.key}')"
                            class="flex-1 py-3.5 px-5 rounded-2xl bg-white hover:bg-[#FFE9ED] text-[#232121] border border-[#232121]/25 hover:border-[#F28F4B] font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                            <i class="ph-bold ph-envelope-simple text-[#F28F4B]"></i>
                            <span>Scrivimi con questo risultato</span>
                        </button>
                    </div>
                    ${pkg.pageUrl ? `<div class="pt-1 text-center"><a href="${pkg.pageUrl}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#232121]/75 hover:text-[#F28F4B] underline underline-offset-2 transition-colors"><span>Leggi tutti i dettagli di ${pkg.title}</span><i class="ph-bold ph-arrow-right"></i></a></div>` : ''}
                </div>
            </div>

            ${vetNoteHtml}

            <!-- Alternativa vicina -->
            <div class="p-4 rounded-2xl bg-white/85 border border-[#D9B6BC]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="min-w-0">
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-[#232121]/60 block">${altSectionLabel}</span>
                    <div class="flex items-baseline gap-2 mt-0.5 flex-wrap">
                        <span class="inline-block w-2.5 h-2.5 rounded-full border border-[#D9B6BC]/60 shrink-0" style="background-color: ${altPkg.headerBg};"></span>
                        <span class="font-editorial text-base font-medium text-[#232121]">${altPkg.title}</span>
                        <span class="text-xs font-semibold text-[#F28F4B]">${altPkg.price}</span>
                    </div>
                    <p class="text-xs text-[#232121]/70 mt-1 leading-snug">${altPkg.shortSummary}</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="toggleQuizAlternativeView()"
                        class="px-3.5 py-2 rounded-xl bg-[#FEF7ED] hover:bg-[#FFE9ED] text-[#232121] border border-[#D9B6BC]/70 text-xs font-semibold transition-colors">
                        ${altToggleLabel}
                    </button>
                    <button type="button" onclick="closeQuizModal(); openCalendly('${altPkg.key}')"
                        class="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F28F4B] text-[#232121] hover:text-white border border-[#232121]/25 hover:border-[#F28F4B] text-xs font-semibold transition-colors">
                        Prenota
                    </button>
                </div>
            </div>

            <!-- Azioni secondarie -->
            <div class="pt-1 flex items-center justify-between gap-3">
                <button type="button" onclick="quizState.step = QUIZ_QUESTIONS.length - 1; renderQuizQuestion();"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FFE9ED] text-[#232121] border border-[#D9B6BC]/70 text-xs font-semibold transition-colors">
                    <i class="ph-bold ph-arrow-left"></i> Modifica risposte
                </button>
                <button type="button" onclick="restartQuiz()"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#232121]/75 hover:text-[#F28F4B] transition-colors">
                    <i class="ph-bold ph-arrows-clockwise"></i> Rifai il quiz
                </button>
            </div>
        </div>
    `;
    bodyEl.scrollTop = 0;
}

function sendQuizResultToContact(planKey) {
    const pkg = QUIZ_PACKAGES[planKey] || QUIZ_PACKAGES.singola;
    const summaryMessage = buildQuizContactSummary(pkg.key);
    closeQuizModal();

    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const selectEl = document.getElementById('contact-package');
        const msgEl = document.getElementById('contact-message');
        if (selectEl) {
            selectEl.value = pkg.optionValue;
        }
        if (msgEl) {
            msgEl.value = summaryMessage;
        }
        const targetSection = document.getElementById('contatti') || contactForm;
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        triggerAnim(targetSection, 'animate-swap');
        setTimeout(() => {
            if (msgEl) msgEl.focus({ preventScroll: true });
        }, 550);
        return;
    }

    try {
        sessionStorage.setItem('ff_quiz_contact_prefill', JSON.stringify({
            pacchetto: pkg.optionValue,
            messaggio: summaryMessage
        }));
    } catch {
        // Ignora se sessionStorage non è disponibile
    }

    const params = new URLSearchParams({
        tipo: 'quiz',
        pacchetto: pkg.optionValue,
        messaggio: summaryMessage
    });
    window.location.href = `contatti.html?${params.toString()}`;
}

function isMobileVideoDevice() {
    const isSmallViewport = Boolean(window.matchMedia && window.matchMedia('(max-width: 767px)').matches);
    const isTouchCoarse = Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    const isMobileUA = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
    return isSmallViewport || isTouchCoarse || isMobileUA;
}

function handleVideoInterviewClick(event) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button === 1)) {
        return true;
    }
    if (isMobileVideoDevice()) {
        // Su mobile lascia seguire il link diretto a YouTube (apre l'app YouTube e avvia subito la playlist)
        return true;
    }
    if (event) event.preventDefault();
    openVideoModal();
    return false;
}

function openVideoModal() {
    const mobileWatchUrl = SITE_CONFIG.videoInterviewMobileUrl || SITE_CONFIG.videoInterviewPlaylistUrl || 'https://www.youtube.com/@FeelingFelino-CRF';
    if (isMobileVideoDevice()) {
        window.location.href = mobileWatchUrl;
        return;
    }

    ensureSharedModals();
    const body = document.getElementById('generic-modal-body');
    const isLocalFile = window.location.protocol === 'file:';
    const playlistUrl = SITE_CONFIG.videoInterviewPlaylistUrl || 'https://www.youtube.com/@FeelingFelino-CRF';
    const embedBlock = (SITE_CONFIG.videoInterviewEmbedUrl && !isLocalFile)
        ? `<div class="space-y-4">
               <div class="aspect-video rounded-2xl overflow-hidden border border-[#D9B6BC]/60 shadow-md bg-[#260C09]">
                   <iframe src="${SITE_CONFIG.videoInterviewEmbedUrl}" title="Intervista Daniela Tartarini" class="w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
               </div>
               <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-[#232121]/75">
                   <span>Usa l'icona playlist in alto a destra nel video per scegliere gli episodi.</span>
                   <a href="${playlistUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-semibold text-[#F28F4B] hover:text-[#232121] transition-colors">
                       <i class="ph-bold ph-youtube-logo text-base"></i> Apri su YouTube <i class="ph-bold ph-arrow-up-right"></i>
                   </a>
               </div>
           </div>`
        : `<div class="rounded-2xl overflow-hidden bg-[#260C09] text-white p-8 text-center space-y-4 border border-[#F28F4B]/40">
               <div class="w-16 h-16 rounded-full bg-[#F28F4B]/20 border border-[#F28F4B] mx-auto flex items-center justify-center text-[#F28F4B]">
                   <i class="ph-duotone ph-video-camera text-3xl"></i>
               </div>
               <h4 class="font-editorial text-2xl italic font-normal">“Capire il gatto significa uscire dall'antropocentrismo ed entrare nel suo mondo sensoriale ed emotivo.”</h4>
               <p class="text-xs sm:text-sm text-white/80 max-w-lg mx-auto leading-relaxed">
                   Nell'intervista racconto come nasce Feeling Felino, il valore del percorso SIUA e perché ogni consulenza parte dall'ascolto profondo della famiglia e dall'osservazione dei video nel contesto domestico.
               </p>
               <div class="pt-2 flex flex-wrap justify-center gap-3">
                   <a href="${playlistUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 bg-[#F28F4B] hover:bg-[#E07A35] text-white px-5 py-3 rounded-xl text-xs font-bold transition-colors">
                       <i class="ph-bold ph-youtube-logo text-base"></i> Guarda la playlist su YouTube
                   </a>
                   <a href="percorsi.html" onclick="closeGenericModal()" class="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-5 py-3 rounded-xl text-xs font-semibold transition-colors">
                       Scopri i Percorsi <i class="ph-bold ph-arrow-right"></i>
                   </a>
               </div>
               ${isLocalFile ? '<p class="text-[11px] text-white/50 pt-1">Nota anteprima locale: online sul sito il video YouTube parte direttamente qui dentro.</p>' : ''}
           </div>`;

    body.innerHTML = `
        <span class="text-xs font-semibold uppercase tracking-wider text-[#F28F4B]">Conosciamoci Meglio</span>
        <h3 class="font-editorial text-3xl font-medium text-[#232121] mt-1 mb-4">Intervista a Daniela Tartarini – Feeling Felino</h3>
        ${embedBlock}
    `;
    document.getElementById('generic-modal').classList.remove('hidden');
    syncBodyScrollLock();
}

function openPrivacyPolicy() {
    if (SITE_CONFIG.iubenda.privacyPolicyUrl) {
        window.open(SITE_CONFIG.iubenda.privacyPolicyUrl, '_blank', 'noopener,noreferrer');
        return;
    }
    openLegalModal('Privacy Policy (GDPR)');
}

function openCookiePolicy() {
    if (SITE_CONFIG.iubenda.cookiePolicyUrl) {
        window.open(SITE_CONFIG.iubenda.cookiePolicyUrl, '_blank', 'noopener,noreferrer');
        return;
    }
    openLegalModal('Cookie Policy');
}

function openCookiePreferences() {
    if (window._iub && window._iub.cs && window._iub.cs.api && typeof window._iub.cs.api.openPreferences === 'function') {
        window._iub.cs.api.openPreferences();
        return;
    }
    openCookiePolicy();
}

function openTermsModal() {
    if (SITE_CONFIG.iubenda.termsUrl) {
        window.open(SITE_CONFIG.iubenda.termsUrl, '_blank', 'noopener,noreferrer');
        return;
    }
    openLegalModal('Termini e Condizioni');
}

function openLegalModal(title) {
    ensureSharedModals();
    const body = document.getElementById('generic-modal-body');
    body.innerHTML = `
        <span class="text-xs font-semibold uppercase tracking-wider text-[#F28F4B]">Informativa Ufficiale</span>
        <h3 class="font-editorial text-3xl font-medium text-[#232121] mt-1 mb-4">${title || 'Termini e Condizioni & Privacy Policy'}</h3>
        <div class="space-y-3 text-xs sm:text-sm text-[#232121]/80 leading-relaxed">
            <p><strong class="text-[#232121]">Titolare del Trattamento:</strong> Daniela Tartarini – P.Iva: 04283621201 – Email: info@feelingfelino.it</p>
            <p><strong class="text-[#232121]">Natura del Servizio:</strong> I percorsi offerti da Feeling Felino sono consulenze relazionali con approccio cognitivo-zooantropologico svolte da Consulente della Relazione Felina® diplomata SIUA. Le consulenze non sostituiscono in alcun modo la visita medica veterinaria o la diagnosi di patologie organiche.</p>
            <p><strong class="text-[#232121]">Prenotazioni e Disdette:</strong> La prenotazione della videoconsulenza avviene tramite Calendly con pagamento anticipato sicuro. L'invio del questionario pre-consulenza e dei video richiesti è necessario prima dell'incontro. È possibile spostare o annullare la prenotazione gratuitamente fino a 24 ore prima dell'appuntamento.</p>
            <p><strong class="text-[#232121]">Trattamento dei Dati:</strong> I dati personali forniti tramite il sito sono trattati esclusivamente per erogare il servizio richiesto nel pieno rispetto del Regolamento UE 2016/679 (GDPR).</p>
        </div>
    `;
    document.getElementById('generic-modal').classList.remove('hidden');
    syncBodyScrollLock();
}

function closeGenericModal() {
    const m = document.getElementById('generic-modal');
    if (m) m.classList.add('hidden');
    const body = document.getElementById('generic-modal-body');
    if (body) body.innerHTML = '';
    syncBodyScrollLock();
}

function submitBrevoFormViaIframe(endpoint, fields) {
    return new Promise((resolve) => {
        const frameName = 'ff-brevo-submit-frame';
        let iframe = document.querySelector(`iframe[name="${frameName}"]`);
        if (!iframe) {
            iframe = document.createElement('iframe');
            iframe.name = frameName;
            iframe.title = 'Invio iscrizione newsletter';
            iframe.setAttribute('aria-hidden', 'true');
            iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden;pointer-events:none;';
            document.body.appendChild(iframe);
        }

        const form = document.createElement('form');
        form.method = 'POST';
        form.action = endpoint;
        form.target = frameName;
        form.style.display = 'none';

        Object.entries(fields).forEach(([key, val]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = val;
            form.appendChild(input);
        });

        let settled = false;
        const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            iframe.removeEventListener('load', finish);
            form.remove();
            resolve(true);
        };

        const timer = setTimeout(finish, 2500);
        iframe.addEventListener('load', finish, { once: true });
        document.body.appendChild(form);
        form.submit();
    });
}

// Form Guida PDF Gratuita
async function handlePdfGuideSubmit(e) {
    e.preventDefault();
    const formEl = e.target;
    const fb = document.getElementById('pdf-feedback');
    const name = document.getElementById('pdf-name').value.trim();
    const email = document.getElementById('pdf-email').value.trim();
    const submitBtn = formEl.querySelector('button[type="submit"]');
    const endpoint = SITE_CONFIG.forms.pdfGuideEndpoint;
    let succeeded = false;

    if (endpoint) {
        const prevBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Invio in corso…</span>';
        }

        const isBrevo = /sibforms\.com\/serve\//i.test(endpoint);
        try {
            if (isBrevo) {
                const brevoFields = {
                    EMAIL: email,
                    email_address_check: '',
                    locale: 'it',
                    html_type: 'simple'
                };
                const formData = new FormData();
                Object.entries(brevoFields).forEach(([k, v]) => formData.append(k, v));
                const ajaxUrl = endpoint + (endpoint.includes('?') ? '&' : '?') + 'isAjax=1';

                try {
                    const res = await fetch(ajaxUrl, { method: 'POST', body: formData });
                    if (!res.ok) {
                        const err = new Error('BREVO_HTTP_ERROR');
                        err.code = 'BREVO_HTTP_ERROR';
                        throw err;
                    }
                    const contentType = res.headers.get('content-type') || '';
                    if (contentType.includes('application/json')) {
                        const data = await res.json();
                        if (data && (data.success === false || data.errors)) {
                            const err = new Error('BREVO_VALIDATION_ERROR');
                            err.code = 'BREVO_VALIDATION_ERROR';
                            throw err;
                        }
                    }
                } catch (fetchErr) {
                    if (fetchErr && (fetchErr.code === 'BREVO_HTTP_ERROR' || fetchErr.code === 'BREVO_VALIDATION_ERROR')) {
                        throw fetchErr;
                    }
                    if (navigator.onLine === false) {
                        throw fetchErr;
                    }
                    // Fallback cross-origin nativo: invio diretto al form Brevo tramite iframe nascosto (senza cambiare pagina)
                    await submitBrevoFormViaIframe(endpoint, brevoFields);
                }

                fb.textContent = '✨ Quasi fatto! Controlla la tua casella email (anche in Spam o Promozioni) e clicca sul link di conferma per ricevere subito la guida PDF di Feeling Felino.';
                succeeded = true;
            } else {
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ name, email, source: 'Guida Gratuita Feeling Felino' })
                });
                if (!res.ok) throw new Error('Errore invio');
                fb.textContent = '✨ Perfetto! Controlla la tua casella email per scaricare la guida PDF di Feeling Felino.';
                succeeded = true;
            }
        } catch {
            fb.textContent = 'Controlla di aver inserito un’email valida e riprova tra poco, oppure scrivimi a info@feelingfelino.it per ricevere la guida!';
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = prevBtnHtml;
            }
        }
    } else {
        const subject = encodeURIComponent('Richiesta Guida Gratuita - I 5 pilastri del benessere felino');
        const body = encodeURIComponent(`Ciao Daniela,\nsono ${name} (${email}) e vorrei ricevere la guida PDF gratuita "I 5 pilastri del benessere felino".`);
        window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
        fb.textContent = '✨ Si è aperto il tuo programma email per inviare la richiesta a info@feelingfelino.it.';
        succeeded = true;
    }

    fb.classList.remove('hidden');
    triggerAnim(fb, 'animate-swap');
    if (succeeded) {
        formEl.reset();
    }
}

// Form Contatti
async function handleContactSubmit(e) {
    e.preventDefault();
    const box = document.getElementById('contact-success-box');
    const titleEl = document.getElementById('contact-success-title');
    const descEl = document.getElementById('contact-success-desc');
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const catname = document.getElementById('contact-catname') ? document.getElementById('contact-catname').value.trim() : '';
    const pkg = document.getElementById('contact-package') ? document.getElementById('contact-package').value : 'Informazioni generali';
    const message = document.getElementById('contact-message').value.trim();

    if (SITE_CONFIG.forms.contactEndpoint) {
        const btn = document.getElementById('contact-submit-btn');
        if (btn) btn.disabled = true;
        try {
            const res = await fetch(SITE_CONFIG.forms.contactEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({ name, email, catname, package: pkg, message })
            });
            if (!res.ok) throw new Error('Errore invio');
            titleEl.textContent = 'Messaggio inviato con successo!';
            descEl.textContent = 'Grazie per avermi scritto. Ti risponderò all’indirizzo indicato il prima possibile.';
            e.target.reset();
        } catch {
            titleEl.textContent = 'Invio non riuscito momentaneamente';
            descEl.innerHTML = `Riprova tra poco oppure scrivimi direttamente a <strong>${SITE_CONFIG.email}</strong>.`;
        } finally {
            if (btn) btn.disabled = false;
        }
    } else {
        const subject = encodeURIComponent(`Richiesta dal sito Feeling Felino – ${pkg}`);
        const body = encodeURIComponent(
            `Nome: ${name}\nEmail: ${email}\nGatto/i: ${catname || '-'}\nPercorso di interesse: ${pkg}\n\nMessaggio:\n${message}`
        );
        window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
        titleEl.textContent = 'Email pronta per l’invio!';
        descEl.innerHTML = `Ho preparato il messaggio per <strong>${SITE_CONFIG.email}</strong> nel tuo client di posta. Ti risponderò il prima possibile.`;
        e.target.reset();
    }

    box.classList.remove('hidden');
    triggerAnim(box, 'animate-swap');
}

// Zampette in background (un solo gatto per volta, 2x, gradiente scuro, sempre sotto)
function initBackgroundCatPaws() {
    let pawGradCounter = 0;
    function createPawSvg(colorTop, colorBottom) {
        const gid = 'paw-g-' + (++pawGradCounter);
        return `<svg viewBox="0 0 36 36" aria-hidden="true" class="w-full h-full">
            <defs>
                <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${colorTop}"/>
                    <stop offset="100%" stop-color="${colorBottom}"/>
                </linearGradient>
            </defs>
            <g fill="url(#${gid})">
                <ellipse cx="10.2" cy="14.5" rx="3.1" ry="4.1" transform="rotate(-18 10.2 14.5)"/>
                <ellipse cx="15.4" cy="9.6"  rx="3.0" ry="4.2" transform="rotate(-6 15.4 9.6)"/>
                <ellipse cx="21.0" cy="9.6"  rx="3.0" ry="4.2" transform="rotate(6 21.0 9.6)"/>
                <ellipse cx="26.0" cy="14.5" rx="3.1" ry="4.1" transform="rotate(18 26.0 14.5)"/>
                <path d="M18 16.4 C13.2 16.4, 9.6 20.6, 10.4 24.8 C11.0 27.9, 14.2 28.6, 18 27.6 C21.8 28.6, 25.0 27.9, 25.6 24.8 C26.4 20.6, 22.8 16.4, 18 16.4 Z"/>
            </g>
        </svg>`;
    }

    const sections = Array.from(document.querySelectorAll('section'));
    if (!sections.length) return;
    const sectionMeta = new Map();

    sections.forEach((sec) => {
        const layer = document.createElement('div');
        layer.className = 'paw-bg-layer';
        layer.setAttribute('aria-hidden', 'true');

        const isGradient = sec.classList.contains('hero-feeling-bg') || sec.classList.contains('feeling-ribbon-bg');
        const isWarmPeach = sec.classList.contains('bg-[#F9D2A9]');
        const colorTop = '#3B1C16';
        const colorBottom = isWarmPeach ? '#7A3E34' : '#8C4A3B';
        const opacityVal = isGradient ? '0.26' : (isWarmPeach ? '0.26' : '0.22');
        layer.style.setProperty('--paw-opacity', opacityVal);
        layer.style.opacity = opacityVal;

        sec.insertBefore(layer, sec.firstChild);
        sectionMeta.set(sec, { layer, colorTop, colorBottom });
    });

    let activeSection = sections[0];
    let activeWalker = null;

    function getVisibleSectionBand(sec) {
        const vh = window.innerHeight || document.documentElement.clientHeight || 700;
        const rect = sec.getBoundingClientRect();
        const visiblePx = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
        const h = sec.clientHeight || Math.max(rect.height, 520);
        const visTop = Math.max(0, -rect.top);
        const visBottom = Math.min(h, vh - rect.top);
        return { visiblePx, visTop, visBottom, h };
    }

    function pickMostVisibleSection() {
        let bestSec = activeSection || sections[0];
        let bestPx = 0;
        sections.forEach((sec) => {
            const { visiblePx } = getVisibleSectionBand(sec);
            if (visiblePx > bestPx) {
                bestPx = visiblePx;
                bestSec = sec;
            }
        });
        return bestSec;
    }

    function getNoPawZones(sec) {
        const els = sec.querySelectorAll('[data-no-paws]');
        if (!els.length) return [];
        const secRect = sec.getBoundingClientRect();
        return Array.from(els).map((el) => {
            const r = el.getBoundingClientRect();
            return {
                left: r.left - secRect.left,
                top: r.top - secRect.top,
                right: r.right - secRect.left,
                bottom: r.bottom - secRect.top
            };
        });
    }

    function isInsideNoPawZone(x, y, pad, zones) {
        for (let i = 0; i < zones.length; i++) {
            const z = zones[i];
            if (x >= z.left - pad && x <= z.right + pad && y >= z.top - pad && y <= z.bottom + pad) {
                return true;
            }
        }
        return false;
    }

    function createWalker(sec) {
        const w = sec.clientWidth || window.innerWidth;
        const band = getVisibleSectionBand(sec);
        const h = band.h;
        const bandTop = band.visiblePx > 80 ? band.visTop : 0;
        const bandBottom = band.visiblePx > 80 ? band.visBottom : h;
        const bandH = Math.max(220, bandBottom - bandTop);
        const zones = getNoPawZones(sec);
        const isNarrow = w < 640;
        const edge = Math.floor(Math.random() * 4);
        let x, y;
        if (edge === 0) { x = -30; y = bandTop + bandH * (0.14 + Math.random() * 0.72); }
        else if (edge === 1) { x = w + 30; y = bandTop + bandH * (0.14 + Math.random() * 0.72); }
        else if (edge === 2) { x = w * (0.14 + Math.random() * 0.72); y = Math.max(-30, bandTop - 30); }
        else { x = w * (0.14 + Math.random() * 0.72); y = Math.min(h + 30, bandBottom + 30); }

        let targetX = w * (0.22 + Math.random() * 0.56);
        let targetY = bandTop + bandH * (0.22 + Math.random() * 0.56);
        if (zones.length) {
            for (let attempt = 0; attempt < 8; attempt++) {
                const cx = w * (0.12 + Math.random() * 0.76);
                const cy = bandTop + bandH * (0.12 + Math.random() * 0.76);
                if (!isInsideNoPawZone(cx, cy, isNarrow ? 22 : 48, zones)) {
                    targetX = cx;
                    targetY = cy;
                    break;
                }
            }
        }
        const heading = Math.atan2(targetY - y, targetX - x) + (Math.random() - 0.5) * 0.5;

        return {
            sec,
            x,
            y,
            heading,
            turnRate: (Math.random() - 0.5) * 0.24,
            stepsUntilTurn: 2 + Math.floor(Math.random() * 4),
            stepIndex: 0,
            maxSteps: 12 + Math.floor(Math.random() * 10),
            stepLength: (isNarrow ? 64 : 82) + Math.random() * 14,
            size: (isNarrow ? 38 : 46) + Math.random() * 8
        };
    }

    function runSingleCatStep() {
        const targetSec = pickMostVisibleSection();
        if (!targetSec) {
            setTimeout(runSingleCatStep, 600);
            return;
        }
        const band = getVisibleSectionBand(targetSec);
        const walkerOffViewport = activeWalker && activeWalker.sec === targetSec && band.visiblePx > 80 &&
            (activeWalker.y < band.visTop - 160 || activeWalker.y > band.visBottom + 160);
        if (!activeWalker || activeWalker.sec !== targetSec || walkerOffViewport) {
            activeSection = targetSec;
            activeWalker = createWalker(targetSec);
        }

        const meta = sectionMeta.get(activeWalker.sec);
        const w = activeWalker.sec.clientWidth || window.innerWidth;
        const h = activeWalker.sec.clientHeight || 520;
        const wk = activeWalker;
        const noPawZones = getNoPawZones(wk.sec);

        wk.stepsUntilTurn -= 1;
        if (wk.stepsUntilTurn <= 0) {
            const maxTurn = Math.random() < 0.38 ? 0.50 : 0.28;
            wk.turnRate = (Math.random() * 2 - 1) * maxTurn;
            wk.stepsUntilTurn = 2 + Math.floor(Math.random() * 4);
        } else {
            wk.turnRate += (Math.random() - 0.5) * 0.08;
            wk.turnRate = Math.max(-0.52, Math.min(0.52, wk.turnRate));
        }

        if (wk.stepIndex >= 2 && wk.stepIndex < wk.maxSteps - 3) {
            const margin = w < 640 ? 48 : 80;
            const minY = band.visiblePx > 80 ? band.visTop + margin : margin;
            const maxY = band.visiblePx > 80 ? band.visBottom - margin : h - margin;
            const centerY = band.visiblePx > 80 ? (band.visTop + band.visBottom) / 2 : h / 2;
            if (wk.x < margin || wk.x > w - margin || wk.y < minY || wk.y > maxY) {
                const toCenter = Math.atan2(centerY - wk.y, w / 2 - wk.x);
                let diff = toCenter - wk.heading;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                wk.turnRate = Math.max(-0.44, Math.min(0.44, diff * 0.46));
            }
        }

        wk.heading += wk.turnRate;
        wk.x += Math.cos(wk.heading) * wk.stepLength;
        wk.y += Math.sin(wk.heading) * wk.stepLength;

        const nx = -Math.sin(wk.heading);
        const ny = Math.cos(wk.heading);
        const side = wk.stepIndex % 2 === 0 ? 1 : -1;
        const px = wk.x + nx * (18 * side);
        const py = wk.y + ny * (18 * side);
        const angleDeg = (wk.heading * 180) / Math.PI + 90 + (side * 4);

        const safePad = w < 640 ? (wk.size * 0.35 + 4) : (wk.size * 0.65 + 14);
        if (!noPawZones.length || !isInsideNoPawZone(px, py, safePad, noPawZones)) {
            const paw = document.createElement('span');
            paw.className = 'paw-step';
            paw.style.left = px + 'px';
            paw.style.top = py + 'px';
            paw.style.width = wk.size + 'px';
            paw.style.height = wk.size + 'px';
            paw.style.transform = `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg)`;
            paw.innerHTML = `<span class="paw-step-inner">${createPawSvg(meta.colorTop, meta.colorBottom)}</span>`;

            meta.layer.appendChild(paw);
            setTimeout(() => paw.remove(), 5000);
        }

        wk.stepIndex += 1;

        const outOfBounds = wk.stepIndex > 3 && (wk.x < -60 || wk.x > w + 60 || wk.y < -60 || wk.y > h + 60);
        if (wk.stepIndex >= wk.maxSteps || outOfBounds) {
            activeWalker = null;
            setTimeout(runSingleCatStep, 450 + Math.random() * 650);
            return;
        }

        setTimeout(runSingleCatStep, 360 + Math.random() * 110);
    }

    setTimeout(runSingleCatStep, 220);
}

// Inizializzazione comune su tutte le pagine
window.addEventListener('DOMContentLoaded', () => {
    ensureSharedModals();
    ensureWhatsAppButton();

    // Menu mobile + icona apertura/chiusura
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileBtn && mobileMenu) {
        const setMobileMenuState = (open) => {
            mobileMenu.classList.toggle('hidden', !open);
            mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            mobileBtn.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
            const icon = mobileBtn.querySelector('i');
            if (icon) {
                icon.classList.toggle('ph-list', !open);
                icon.classList.toggle('ph-x', open);
            }
        };
        mobileBtn.addEventListener('click', () => {
            setMobileMenuState(mobileMenu.classList.contains('hidden'));
        });
        document.querySelectorAll('.mobile-link').forEach((link) => {
            link.addEventListener('click', () => setMobileMenuState(false));
        });
    }

    // Reveal allo scroll (affidabile anche su schermi mobile bassi e sezioni alte)
    const revealEls = Array.from(document.querySelectorAll('.reveal:not(.active)'));
    const activateReveal = (el) => {
        el.classList.add('active');
    };
    const checkVisibleReveals = () => {
        if (!revealEls.length) return;
        const vh = window.innerHeight || document.documentElement.clientHeight || 700;
        for (let i = revealEls.length - 1; i >= 0; i--) {
            const el = revealEls[i];
            const rect = el.getBoundingClientRect();
            if (rect.top < vh * 0.96 && rect.bottom > 0) {
                activateReveal(el);
                revealEls.splice(i, 1);
            }
        }
    };
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    activateReveal(entry.target);
                    obs.unobserve(entry.target);
                    const idx = revealEls.indexOf(entry.target);
                    if (idx !== -1) revealEls.splice(idx, 1);
                }
            });
        }, { threshold: 0.01, rootMargin: '0px 0px -20px 0px' });
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach(activateReveal);
        revealEls.length = 0;
    }

    // Scroll progress bar + pulsante "Torna su"
    let scrollTicking = false;
    const progressBar = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');
    const syncScrollUi = () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (progressBar) {
            progressBar.style.width = (height > 0 ? (winScroll / height) * 100 : 0) + '%';
        }
        if (backToTop) {
            backToTop.classList.toggle('visible', winScroll > 480);
        }
        checkVisibleReveals();
    };
    syncScrollUi();
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(() => {
                syncScrollUi();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    // Cursore personalizzato (solo mouse)
    const cursor = document.getElementById('cursor-ring');
    if (window.matchMedia('(pointer: fine)').matches && cursor) {
        let mouseX = -100, mouseY = -100;
        let cursorTicking = false;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!cursorTicking) {
                window.requestAnimationFrame(() => {
                    cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
                    cursorTicking = false;
                });
                cursorTicking = true;
            }
        }, { passive: true });

        document.querySelectorAll('a, button, input, select, textarea, [onclick], summary').forEach((el) => {
            el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'), { passive: true });
            el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'), { passive: true });
        });
    }

    // Link diretto pagina vendita Guide (se configurato in SITE_CONFIG.guidesShopUrl)
    if (SITE_CONFIG.guidesShopUrl) {
        document.querySelectorAll('#guides-primary-cta, [data-guides-shop]').forEach((el) => {
            el.href = SITE_CONFIG.guidesShopUrl;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
        });
    }

    // Link diretto video intervista YouTube per mobile (se configurato in SITE_CONFIG.videoInterviewMobileUrl)
    const videoMobileUrl = SITE_CONFIG.videoInterviewMobileUrl || SITE_CONFIG.videoInterviewPlaylistUrl;
    if (videoMobileUrl) {
        document.querySelectorAll('[data-video-interview-link]').forEach((el) => {
            el.href = videoMobileUrl;
        });
    }

    // Link pulsante WhatsApp ufficiale (se presente in pagina)
    if (SITE_CONFIG.whatsapp && SITE_CONFIG.whatsapp.phone) {
        const waUrl = `https://wa.me/${SITE_CONFIG.whatsapp.phone}?text=${encodeURIComponent(SITE_CONFIG.whatsapp.defaultMessage || '')}`;
        document.querySelectorAll('[data-whatsapp-link]').forEach((el) => {
            el.href = waUrl;
        });
    }

    // Zampette in background
    initBackgroundCatPaws();

    // Pre-riscaldamento intelligente Calendly (solo su pagine con pulsanti "Prenota", dopo il primo render)
    initCalendlyWarmup();
});
