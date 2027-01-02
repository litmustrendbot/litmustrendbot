
// =============================================================
// TAILWIND THEME CONFIGURATION (Externalized from HTML)
// =============================================================
if (typeof tailwind !== 'undefined') {
    tailwind.config = {
        darkMode: 'class',
        theme: {
            extend: {
                fontFamily: {
                    sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', 'Segoe UI', 'Roboto', 'sans-serif'],
                    mono: ['"JetBrains Mono"', 'monospace']
                },
                colors: {
                    apple: {
                        bg: '#FBFBFD',
                        card: '#FFFFFF',
                        border: 'rgba(0, 0, 0, 0.08)',
                        text: '#1D1D1F',
                        muted: '#6E6E73',
                        blue: '#16A34A',
                        green: '#34C759',
                        red: '#FF3B30',
                        gold: '#FF9500'
                    }
                }
            }
        }
    };
}

// =============================================================
// ANTIGRAVITY WORKSPACE & FLOATING CHAT PILL CONTROLLER
// =============================================================
let currentStudioView = 'tradingview';
let isChatThreadVisible = false;

function toggleStudioSidebar() {
    const sidebar = document.getElementById('studio-sidebar');
    const floatBtn = document.getElementById('btn-floating-sidebar-toggle');
    if (!sidebar) return;
    const isHidden = sidebar.classList.toggle('hidden');
    if (floatBtn) {
        if (isHidden) floatBtn.classList.remove('hidden');
        else floatBtn.classList.add('hidden');
    }
}

function toggleFloatingChatThread() {
    isChatThreadVisible = !isChatThreadVisible;
    const thread = document.getElementById('floating-chat-thread');
    const blur = document.getElementById('chat-blur-overlay');
    const text = document.getElementById('chat-thread-toggle-text');

    if (!thread) return;

    if (isChatThreadVisible) {
        thread.classList.remove('hidden');
        if (blur) blur.classList.remove('hidden');
        if (text) text.textContent = 'Hide Chat';
    } else {
        thread.classList.add('hidden');
        if (blur) blur.classList.add('hidden');
        if (text) text.textContent = 'Discussion';
    }
    if (window.lucide) lucide.createIcons();
}

function hideChatForView() {
    const blur = document.getElementById('chat-blur-overlay');
    const thread = document.getElementById('floating-chat-thread');
    const text = document.getElementById('chat-thread-toggle-text');
    if (blur) blur.classList.add('hidden');
    if (thread) thread.classList.add('hidden');
    isChatThreadVisible = false;
    if (text) text.textContent = 'Discussion';
    if (window.lucide) lucide.createIcons();
}

function showChatFromInput() {
    const msgContainer = document.getElementById('chat-messages-container');
    if (!msgContainer || msgContainer.children.length === 0) return;
    const blur = document.getElementById('chat-blur-overlay');
    const thread = document.getElementById('floating-chat-thread');
    const text = document.getElementById('chat-thread-toggle-text');
    if (blur) blur.classList.remove('hidden');
    if (thread) thread.classList.remove('hidden');
    isChatThreadVisible = true;
    if (text) text.textContent = 'Hide Chat';
    if (window.lucide) lucide.createIcons();
}

function updatePillPairText() {
    const pill = document.getElementById('pill-pair-indicator');
    if (pill) {
        pill.textContent = `${currentPair} ${currentTimeframe}m`;
    }
}

function startNewStrategyConversation() {
    const container = document.getElementById('chat-messages-container');
    if (container) {
        container.innerHTML = `
            <div class="flex items-start space-x-2.5">
                <div class="w-7 h-7 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <i data-lucide="sparkles" class="w-4 h-4"></i>
                </div>
                <div class="bg-[#101420]/90 border border-white/[0.12] rounded-2xl p-3.5 text-slate-200 leading-relaxed max-w-[90%] text-xs shadow-2xl backdrop-blur-xl">
                    New strategy session initialized. I am ready to codify your trading logic. Explain your strategy in plain words, draw on TradingView above, or drop chart screenshots!
                </div>
            </div>
        `;
    }
    const input = document.getElementById('chat-user-input');
    if (input) {
        input.value = '';
        input.focus();
    }
    const thread = document.getElementById('floating-chat-thread');
    const blur = document.getElementById('chat-blur-overlay');
    const toggleBtn = document.getElementById('btn-toggle-chat-thread');
    const text = document.getElementById('chat-thread-toggle-text');
    if (thread) thread.classList.remove('hidden');
    if (blur) blur.classList.remove('hidden');
    isChatThreadVisible = true;
    if (text) text.textContent = 'Hide Chat';
    if (toggleBtn) toggleBtn.classList.remove('hidden');

    showToast('New Strategy Session ready!');
    if (window.lucide) lucide.createIcons();
}

function loadProjectStrategy(strategyKey) {
    if (typeof selectStrategyAvatar === 'function' && typeof strategyAvatars !== 'undefined') {
        const av = strategyAvatars.find(a => a.key === strategyKey);
        if (av) {
            activeStrategyAvatarKey = av.key;
            localStorage.setItem('lt_active_avatar_key', av.key);
            if (typeof renderHeaderActiveAvatar === 'function') renderHeaderActiveAvatar();
            if (typeof renderStudioAvatarsList === 'function') renderStudioAvatarsList();

            window.activeTraderAvatar = { name: av.strategy, avatar: av.name, initials: av.initials, role: av.role, pair: av.pair, tf: av.tf };
            currentPair = av.pair;
            currentTimeframe = av.tf;

            const pillStrat = document.getElementById('pill-strategy-name');
            if (pillStrat) pillStrat.textContent = `${av.name} (${av.strategy})`;

            const chatInput = document.getElementById('chat-user-input');
            if (chatInput) {
                chatInput.placeholder = `Message ${av.name} about ${av.pair}, entry rules, or risk...`;
            }

            updateTradingViewSymbol();
            loadCandles();
            appendChatMessage('ai', `Hey — I'm **${av.name}** (*${av.role}*, Level ${av.level}), trading **${av.strategy}** (${av.pair} ${av.tf}m) on **${av.account}**. What would you like me to adjust?`);
            showToast(`Chatting with ${av.name}`);
            return;
        }
    }

    document.querySelectorAll('.project-item').forEach(el => {
        el.className = 'project-item p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.03] flex items-center justify-between cursor-pointer group transition-colors';
    });

    const activeEl = document.getElementById(`proj-${strategyKey}`);
    if (activeEl) {
        activeEl.className = 'project-item active p-2 rounded-lg bg-white/[0.06] border border-white/10 text-white flex items-center justify-between cursor-pointer group';
    }

    const stratNameMap = {
        'london_sweep': { name: 'London Liquidity Sweep', avatar: 'Marcus Vance', initials: 'MV', role: 'London Session Specialist', pair: 'EURUSD', tf: '15' },
        'asian_sweep': { name: 'Asian Range Breakout', avatar: 'Kenji Sato', initials: 'KS', role: 'Tokyo Volatility Trader', pair: 'GBPUSD', tf: '5' },
        'ema_scalp': { name: '50 EMA Trend Retest', avatar: 'Elena Rostova', initials: 'ER', role: 'Trend Continuation Quant', pair: 'USDJPY', tf: '60' },
        'gold_break': { name: 'Gold XAU/USD Breakout', avatar: 'Viktor Kael', initials: 'VK', role: 'Precious Metals Specialist', pair: 'XAUUSD', tf: '15' }
    };

    const strat = stratNameMap[strategyKey] || stratNameMap['london_sweep'];
    window.activeTraderAvatar = strat;
    currentPair = strat.pair;
    currentTimeframe = strat.tf;

    const pillStrat = document.getElementById('pill-strategy-name');
    if (pillStrat) pillStrat.textContent = `${strat.avatar} (${strat.name})`;

    const chatInput = document.getElementById('chat-user-input');
    if (chatInput) {
        chatInput.placeholder = `Message ${strat.avatar} about ${strat.pair}, entry rules, or risk...`;
    }

    updateTradingViewSymbol();
    loadCandles();
    appendChatMessage('ai', `Hey — I'm **${strat.avatar}** (*${strat.role}*), trading **${strat.name}** (${strat.pair} ${strat.tf}m) for you. What would you like me to adjust?`);
    showToast(`Chatting with ${strat.avatar}`);
}

function chatWithTrader(strategyKey) {
    closeTraderNotifications();
    switchTab('studio');
    loadProjectStrategy(strategyKey);
    if (typeof showChatFromInput === 'function') showChatFromInput();
}

function toggleTraderNotifications(event) {
    if (event) event.stopPropagation();
    closeUserDropdown();
    const dd = document.getElementById('trader-notifications-dropdown');
    if (dd) dd.classList.toggle('hidden');
    if (window.lucide) lucide.createIcons();
}

function closeTraderNotifications() {
    const dd = document.getElementById('trader-notifications-dropdown');
    if (dd) dd.classList.add('hidden');
}

function markAllNotificationsRead() {
    const dot = document.getElementById('notif-unread-dot');
    if (dot) dot.classList.add('hidden');
    showToast('All trader alerts marked read');
}

function pushTraderNotification(avatarName, initials, message, strategyKey = 'london_sweep') {
    const list = document.getElementById('trader-notifications-list');
    const dot = document.getElementById('notif-unread-dot');
    if (dot) dot.classList.remove('hidden');
    if (list) {
        const item = document.createElement('div');
        item.onclick = () => chatWithTrader(strategyKey);
        item.className = 'p-3 hover:bg-white/[0.05] cursor-pointer transition-colors';
        item.innerHTML = `
            <div class="flex items-center justify-between mb-1">
                <div class="flex items-center space-x-2">
                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-[9px] font-bold">${initials}</span>
                    <span class="font-semibold text-white">${avatarName}</span>
                </div>
                <span class="text-[10px] text-emerald-400 font-mono">Just now</span>
            </div>
            <p class="text-[11px] text-slate-300 leading-snug">${message}</p>
        `;
        list.prepend(item);
    }
    showToast(`${avatarName}: ${message}`);
}

document.addEventListener('click', (e) => {
    const notifWrapper = document.getElementById('trader-notif-wrapper');
    if (notifWrapper && !notifWrapper.contains(e.target)) {
        closeTraderNotifications();
    }
});

const TV_SYMBOL_MAP = {
    // Forex Majors
    'EURUSD': 'FX:EURUSD',
    'GBPUSD': 'FX:GBPUSD',
    'USDJPY': 'FX:USDJPY',
    'USDCHF': 'FX:USDCHF',
    'AUDUSD': 'FX:AUDUSD',
    'USDCAD': 'FX:USDCAD',
    'NZDUSD': 'FX:NZDUSD',

    // Forex Crosses
    'EURGBP': 'FX:EURGBP',
    'EURJPY': 'FX:EURJPY',
    'GBPJPY': 'FX:GBPJPY',
    'AUDJPY': 'FX:AUDJPY',
    'CADJPY': 'FX:CADJPY',
    'EURAUD': 'FX:EURAUD',
    'GBPAUD': 'FX:GBPAUD',

    // Precious Metals
    'XAUUSD': 'OANDA:XAUUSD',
    'XAGUSD': 'OANDA:XAGUSD',
    'XPTUSD': 'OANDA:XPTUSD',
    'XPDUSD': 'OANDA:XPDUSD',

    // Cryptocurrency
    'BTCUSD': 'BINANCE:BTCUSDT',
    'ETHUSD': 'BINANCE:ETHUSDT',
    'SOLUSD': 'BINANCE:SOLUSDT',
    'XRPUSD': 'BINANCE:XRPUSDT',
    'BNBUSD': 'BINANCE:BNBUSDT',
    'DOGEUSD': 'BINANCE:DOGEUSDT',
    'ADAUSD': 'BINANCE:ADAUSDT',

    // Indices
    'US30': 'CAPITALCOM:US30',
    'NAS100': 'FOREXCOM:NAS100USD',
    'SPX500': 'FOREXCOM:SPXUSD',
    'GER40': 'FOREXCOM:GER40EUR',
    'UK100': 'FOREXCOM:UK100GBP',

    // Commodities & Energies
    'USOIL': 'TVC:USOIL',
    'UKOIL': 'TVC:UKOIL',
    'NGAS': 'TVC:NATURALGAS'
};

const TF_MAP_TV = {
    '1': '1',
    '3': '3',
    '5': '5',
    '15': '15',
    '30': '30',
    '60': '60',
    '240': '240',
    'D': 'D',
    'W': 'W',
    'M': 'M'
};

const TF_LABEL_MAP = {
    '1': '1m',
    '3': '3m',
    '5': '5m',
    '15': '15m',
    '30': '30m',
    '60': '1h',
    '240': '4h',
    'D': '1D',
    'W': '1W',
    'M': '1M'
};

function updateTradingViewSymbol() {
    const iframe = document.getElementById('tradingview-iframe');
    if (!iframe) return;

    const cleanPair = (currentPair || 'EURUSD').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const tvSymbol = TV_SYMBOL_MAP[cleanPair] || `FX:${cleanPair}`;
    
    // Interval handling: 1, 3, 5, 15, 30, 60, 240, D, W
    const interval = TF_MAP_TV[String(currentTimeframe)] || '15';
    
    const tvConfig = {
        "autosize": true,
        "symbol": tvSymbol,
        "interval": interval,
        "timezone": "Etc/UTC",
        "theme": "dark",
        "style": "1",
        "locale": "en",
        "enable_publishing": false,
        "allow_symbol_change": true,
        "hide_side_toolbar": false,
        "hide_top_toolbar": false,
        "save_image": true,
        "withdateranges": true,
        "show_popup_button": true,
        "popup_width": "1000",
        "popup_height": "650",
        "support_host": "https://www.tradingview.com"
    };

    const encoded = encodeURIComponent(JSON.stringify(tvConfig));
    iframe.src = `https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=en#${encoded}`;
}

function sendTradingViewStrategyToAI() {
    const pairName = currentPair || 'EURUSD';
    const tfLabel = TF_LABEL_MAP[String(currentTimeframe)] || `${currentTimeframe || 15}m`;
    const promptMsg = `I have marked my trading setup and key levels on the live TradingView chart (${pairName} ${tfLabel}). Analyze my drawn levels, order blocks, and structure, and codify them into verified quantitative execution rules.`;
    
    const input = document.getElementById('chat-user-input');
    if (input) {
        input.value = promptMsg;
        input.focus();
    }
    sendStrategyRefinement();
}

// ============================================================
// VOICE CHAT INTERACTION ENGINE (Developer Interview Mode)
// ============================================================
let isVoiceListening = false;
let voiceRecognition = null;
let voiceSilenceTimer = null;

function initVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isVoiceListening = true;
        updateVoiceButtonUI(true);
        const input = document.getElementById('chat-user-input');
        if (input) {
            input.placeholder = "Listening... Speak your forex strategy in plain words (LTi will wait for you to finish)...";
            input.focus();
        }
        showToast("LTi Developer Voice active   Speak your strategy naturally");
    };

    recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        const input = document.getElementById('chat-user-input');
        if (input) {
            const currentVal = finalTranscript || interimTranscript;
            if (currentVal) input.value = currentVal;
        }

        // Smart Pause Protection: Wait 2.0s of silence before answering
        if (voiceSilenceTimer) clearTimeout(voiceSilenceTimer);
        voiceSilenceTimer = setTimeout(() => {
            if (isVoiceListening && input && input.value.trim().length > 3) {
                stopVoiceChat();
                sendStrategyRefinement();
            }
        }, 2000);
    };

    recognition.onerror = (event) => {
        console.warn("Speech recognition notice:", event.error);
        if (event.error !== 'no-speech') {
            stopVoiceChat();
            if (event.error === 'not-allowed') {
                showToast("Microphone access denied. Please allow microphone permissions.", "error");
            }
        }
    };

    recognition.onend = () => {
        if (isVoiceListening) {
            try { recognition.start(); } catch(e) { stopVoiceChat(); }
        } else {
            updateVoiceButtonUI(false);
        }
    };

    return recognition;
}

function toggleVoiceChat() {
    if (isVoiceListening) {
        stopVoiceChat();
        const input = document.getElementById('chat-user-input');
        if (input && input.value.trim().length > 3) {
            sendStrategyRefinement();
        }
    } else {
        startVoiceChat();
    }
}

function startVoiceChat() {
    if (!voiceRecognition) {
        voiceRecognition = initVoiceRecognition();
    }

    if (!voiceRecognition) {
        showToast("Voice recognition not supported in this browser. Please use Chrome or Edge.", "error");
        return;
    }

    try {
        voiceRecognition.start();
    } catch(e) {
        console.log("Recognition start catch:", e);
    }
}

function stopVoiceChat() {
    isVoiceListening = false;
    if (voiceSilenceTimer) clearTimeout(voiceSilenceTimer);
    if (voiceRecognition) {
        try { voiceRecognition.stop(); } catch(e) {}
    }
    updateVoiceButtonUI(false);
    const input = document.getElementById('chat-user-input');
    if (input) {
        input.placeholder = "Ask anything about this chart, describe entry triggers, / for actions...";
    }
}

function updateVoiceButtonUI(active) {
    const btn = document.getElementById('btn-voice-chat');
    const icon = document.getElementById('voice-chat-icon');
    const ring = document.getElementById('voice-pulse-ring');

    if (!btn) return;

    if (active) {
        btn.className = 'w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center transition-all cursor-pointer relative shadow-sm shadow-emerald-500/20';
        if (icon) icon.className = 'w-3.5 h-3.5 text-emerald-400 animate-pulse';
        if (ring) ring.classList.remove('hidden');
    } else {
        btn.className = 'w-7 h-7 rounded-full text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all cursor-pointer relative';
        if (icon) icon.className = 'w-3.5 h-3.5 text-slate-300';
        if (ring) ring.classList.add('hidden');
    }
}

function speakLTiDeveloperResponse(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const cleanSpeech = text
        .replace(/[*#`_]/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/\n+/g, '. ')
        .replace(/EURUSD/g, 'Euro Dollar')
        .replace(/GBPUSD/g, 'Pound Dollar')
        .replace(/USDJPY/g, 'Dollar Yen')
        .replace(/XAUUSD/g, 'Gold')
        .replace(/BTCUSD/g, 'Bitcoin');

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = 1.02;
    utterance.pitch = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const developerVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('David') || v.name.includes('Male')));
    if (developerVoice) utterance.voice = developerVoice;

    window.speechSynthesis.speak(utterance);
}


/**
 * AURA FX - Client Application Engine
 * Conversational AI Strategy Refinement (Gemini) + MetaApi MT5 Execution + Visual Trade Plotting
 */

// Global State
let currentTab = 'studio';
let currentPair = 'EURUSD';
let currentTimeframe = 15;
let currentCandles = [];
let tradeMarkers = [];
let showVisualTrades = true; // TradingView / MT5 Trade Recording on Chart
let showEMA = true;
let currentTool = 'select';
let isDrawing = false;
let drawStart = { x: 0, y: 0 };
let savedDrawings = [];
let attachedScreenshot = null;
let activeBacktestData = null;

// User & API Keys
let currentUser = {
    name: 'Alex Trader',
    email: 'demo@aurafx.com',
    geminiKey: localStorage.getItem('aura_gemini_key') || '',
    metaapiToken: localStorage.getItem('aura_metaapi_token') || '',
    aiKeys: {
        gemini: localStorage.getItem('aura_gemini_key') || '',
        anthropic: localStorage.getItem('lt_anthropic_key') || '',
        openai: localStorage.getItem('lt_openai_key') || '',
        xai: localStorage.getItem('lt_xai_key') || '',
        deepseek: localStorage.getItem('lt_deepseek_key') || '',
        mistral: localStorage.getItem('lt_mistral_key') || '',
        groq: localStorage.getItem('lt_groq_key') || '',
        openrouter: localStorage.getItem('lt_openrouter_key') || ''
    }
};

let selectedAiProvider = localStorage.getItem('lt_ai_provider') || 'gemini';
let selectedAiModel = localStorage.getItem('lt_ai_model') || 'gemini-2.5-pro';
let selectedAiLabel = localStorage.getItem('lt_ai_label') || 'Gemini 2.5 Pro';

function toggleAiModelDropdown(event) {
    if (event) event.stopPropagation();
    const dd = document.getElementById('ai-model-dropdown');
    if (dd) dd.classList.toggle('hidden');
    if (window.lucide) lucide.createIcons();
}

function closeAiModelDropdown() {
    const dd = document.getElementById('ai-model-dropdown');
    if (dd) dd.classList.add('hidden');
}

function selectAiModel(provider, modelId, label) {
    selectedAiProvider = provider;
    selectedAiModel = modelId;
    selectedAiLabel = label;
    localStorage.setItem('lt_ai_provider', provider);
    localStorage.setItem('lt_ai_model', modelId);
    localStorage.setItem('lt_ai_label', label);
    const lbl = document.getElementById('active-ai-model-label');
    if (lbl) lbl.textContent = label;
    closeAiModelDropdown();
    showToast(`Switched AI engine to ${label}`);
}

document.addEventListener('click', (e) => {
    const aiWrapper = document.getElementById('ai-model-selector-wrapper');
    if (aiWrapper && !aiWrapper.contains(e.target)) {
        closeAiModelDropdown();
    }
});

// Current Strategy Rules State (Conversational AST)
let currentStrategy = {
    title: 'Aura London Liquidity Sweep',
    rules: [
        {
            id: 'rule-1',
            category: 'Condition (Market Structure)',
            icon: 'eye',
            title: 'Asian Liquidity Sweep Filter',
            logic: 'Price pierces Asian session high/low (00:00 - 07:00 GMT) and re-enters range during London Open (08:00 - 10:00 GMT).'
        },
        {
            id: 'rule-2',
            category: 'Trigger (Execution)',
            icon: 'zap',
            title: '50 EMA Confluence Retest',
            logic: '15m candle closes with rejection wick touching 50 EMA in direction of sweep.'
        },
        {
            id: 'rule-3',
            category: 'Risk Control & Exits',
            icon: 'shield-check',
            title: 'Asymmetric Exit Bracket',
            logic: 'Stop Loss: 15 pips   Take Profit: 2.5R ratio   Max 1.0% account risk.'
        }
    ]
};

// Initialize on Load
document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    loadCandles();
    loadMarketplace();
    renderRules();
    updateApiStatusPill();
    executeBacktest();
    fetchLiveTrades();

    window.addEventListener('resize', () => {
        resizeCanvas();
        renderCandleChart();
        if (activeBacktestData) renderEquityCurve(activeBacktestData.equity_curve);
    });

    // Simulated live tick updates for Live Trades tab
    setInterval(simulateLiveTicks, 3500);

    // Start 7-step homepage cinema carousel (3s per step)
    startCinemaCarousel();

    // Restore persisted AI model label in floating chat pill
    const modelLbl = document.getElementById('active-ai-model-label');
    if (modelLbl && selectedAiLabel) modelLbl.textContent = selectedAiLabel;

    // Initialize Institutional-grade Journal analytics
    if (typeof initJournalAnalytics === 'function') initJournalAnalytics();

    // Initialize Living 3D Strategy Manager Avatars
    if (typeof initStrategyAvatars === 'function') initStrategyAvatars();

    // Start 5-second 10-image Auth showcase carousel
    if (typeof startAuthCarousel === 'function') startAuthCarousel();

    // Start 5-second alternating text in overview middle card
    if (typeof startOverviewMiddleRotator === 'function') startOverviewMiddleRotator();

    // Start 5-second Apple storytelling carousel (double-tap advances immediately)
    if (typeof initStorytellingCarousel === 'function') initStorytellingCarousel();

    // Render all Lucide icons on initial load
    if (window.lucide) lucide.createIcons();
});

// -------------------------------------------------------------
// 0. Homepage 7-Step Cinema Carousel
// -------------------------------------------------------------
let currentScene = 1;
const TOTAL_SCENES = 7;
let sceneAutoTimer = null;

function jumpToScene(sceneNum) {
    if (sceneNum < 1 || sceneNum > TOTAL_SCENES) sceneNum = 1;
    currentScene = sceneNum;

    // 1. Update background slides
    document.querySelectorAll('.cinema-bg-slide').forEach(el => el.classList.remove('active'));
    const activeBg = document.getElementById(`cinema-bg-slide-${sceneNum}`);
    if (activeBg) activeBg.classList.add('active');

    // 2. Update text slides
    document.querySelectorAll('.step-text-slide').forEach(el => {
        el.classList.remove('active');
        el.classList.add('hidden');
    });
    const activeText = document.getElementById(`step-text-slide-${sceneNum}`);
    if (activeText) {
        activeText.classList.remove('hidden');
        activeText.classList.add('active');
    }

    // 3. Update scene selector pills
    document.querySelectorAll('.apple-scene-pill').forEach(el => el.classList.remove('active'));
    const activePill = document.getElementById(`scene-pill-${sceneNum}`);
    if (activePill) activePill.classList.add('active');

    // 4. Restart 3-second progress bar animation
    const timerBar = document.getElementById('step-timer-bar');
    if (timerBar) {
        timerBar.classList.remove('running');
        void timerBar.offsetWidth; // trigger reflow
        timerBar.classList.add('running');
    }

    // 5. Reset auto-advance timer so manual clicks get a full 3s
    resetSceneTimer();
}

function resetSceneTimer() {
    if (sceneAutoTimer) clearInterval(sceneAutoTimer);
    sceneAutoTimer = setInterval(() => {
        const nextScene = currentScene >= TOTAL_SCENES ? 1 : currentScene + 1;
        jumpToScene(nextScene);
    }, 3000);
}

function startCinemaCarousel() {
    jumpToScene(1);
}

// -------------------------------------------------------------
// 1. Navigation & Tabs
// -------------------------------------------------------------
function switchTab(tabId) {
    if (tabId === 'journal') {
        switchTab('creator');
        switchCreatorTab('journal');
        return;
    }
    currentTab = tabId;
    document.querySelectorAll('.tab-section').forEach(sec => {
        sec.classList.add('hidden');
        sec.classList.remove('block', 'flex');
    });

    const target = document.getElementById(`section-${tabId}`);
    if (target) {
        target.classList.remove('hidden');
        if (tabId === 'studio' || tabId === 'auth') {
            target.classList.add('flex');
        } else {
            target.classList.add('block');
        }
    }

    if (tabId === 'broker') {
        fetchLiveTrades();
    }
    if (tabId === 'marketplace') {
        loadMarketplace();
    }
    if (tabId === 'performance') {
        setTimeout(() => {
            if (typeof initStrategyPerformance === 'function') initStrategyPerformance();
        }, 40);
    }
    if (tabId === 'playbook') {
        if (typeof loadStrategyPlaybook === 'function') {
            loadStrategyPlaybook(document.getElementById('sj-strategy-select')?.value || 'london_sweep');
        }
    }
    if (tabId === 'avatars') {
        if (typeof renderAvatarHub === 'function') renderAvatarHub();
    }
    if (tabId === 'reactions') {
        if (typeof renderAvatarReactions === 'function') renderAvatarReactions();
    }
    if (tabId === 'profile') {
        const nameInput = document.getElementById('profile-name-input');
        const emailInput = document.getElementById('profile-email-input');
        if (nameInput) nameInput.value = currentUser.name || 'Alex Trader';
        if (emailInput) emailInput.value = currentUser.email || 'alex@trader.com';
    }

    // Manage Header Visibility: No header on homepage (Overview) or Auth page
    const header = document.getElementById('main-header');
    if (header) {
        if (tabId === 'overview' || tabId === 'auth') {
            header.classList.add('hidden');
        } else {
            header.classList.remove('hidden');
        }
    }

    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
        btn.classList.remove('active', 'text-white', 'font-semibold');
        btn.classList.add('text-slate-400');
    });
    const activeBtn = document.getElementById(`tab-btn-${tabId}`);
    if (activeBtn) {
        activeBtn.classList.remove('text-slate-400');
        activeBtn.classList.add('active', 'text-white', 'font-semibold');
    }

    if (tabId === 'studio') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
            const chatInput = document.getElementById('chat-user-input');
            if (chatInput) chatInput.focus();
            if (typeof updateTradingViewSymbol === 'function') updateTradingViewSymbol();
            if (typeof updatePillPairText === 'function') updatePillPairText();
        }, 150);
        setTimeout(() => {
            if (typeof resizeCanvas === 'function') resizeCanvas();
            if (typeof renderCandleChart === 'function') renderCandleChart();
            if (typeof redrawCanvas === 'function') redrawCanvas();
        }, 50);
    } else if (tabId === 'backtest' && typeof activeBacktestData !== 'undefined' && activeBacktestData) {
        setTimeout(() => {
            if (typeof renderEquityCurve === 'function') renderEquityCurve(activeBacktestData.equity_curve);
        }, 50);
    }

    if (window.lucide) lucide.createIcons();
}

// -------------------------------------------------------------
// 2. Candlestick Chart & Visual Trade Recording (TradingView / MT5)
// -------------------------------------------------------------
async function loadCandles() {
    const pairSelect = document.getElementById('studio-pair-select');
    if (pairSelect) currentPair = pairSelect.value;

    try {
        const res = await fetch(`/api/candles?pair=${currentPair}&timeframe=${currentTimeframe}&count=50`);
        const data = await res.json();
        if (data.status === 'success') {
            currentCandles = data.candles;
            tradeMarkers = data.trade_markers || [];
            renderCandleChart();
            redrawCanvas();

            const lastCandle = currentCandles[currentCandles.length - 1];
            const pricePill = document.getElementById('live-price-pill');
            if (pricePill && lastCandle) {
                pricePill.textContent = `BID ${lastCandle.close}`;
            }
        }
    } catch (err) {
        console.error('Failed to load candles:', err);
    }
}

function setTimeframe(tf) {
    currentTimeframe = tf;
    document.querySelectorAll('.tf-btn').forEach(b => {
        b.classList.remove('active', 'bg-white/20', 'text-white', 'font-semibold');
        b.classList.add('text-slate-400');
        if (parseInt(b.getAttribute('data-tf')) === tf) {
            b.classList.add('active', 'bg-white/20', 'text-white', 'font-semibold');
            b.classList.remove('text-slate-400');
        }
    });
    loadCandles();
}

function toggleVisualTradeMarkers() {
    showVisualTrades = !showVisualTrades;
    const btn = document.getElementById('btn-toggle-markers');
    if (btn) {
        btn.classList.toggle('bg-emerald-500/15', showVisualTrades);
        btn.classList.toggle('text-emerald-400', showVisualTrades);
        btn.classList.toggle('bg-white/5', !showVisualTrades);
        btn.classList.toggle('text-slate-400', !showVisualTrades);
    }
    renderCandleChart();
    showToast(showVisualTrades ? 'Visual trade recording markers enabled on chart' : 'Trade markers hidden');
}

function renderCandleChart() {
    const svg = document.getElementById('chart-svg');
    if (!svg || !currentCandles.length) return;

    const width = svg.clientWidth || 600;
    const height = svg.clientHeight || 400;
    const padding = { top: 25, right: 65, bottom: 30, left: 20 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    let minPrice = Math.min(...currentCandles.map(c => c.low));
    let maxPrice = Math.max(...currentCandles.map(c => c.high));
    const priceRange = (maxPrice - minPrice) || 0.001;
    minPrice -= priceRange * 0.08;
    maxPrice += priceRange * 0.08;

    function priceToY(p) {
        return padding.top + chartH - ((p - minPrice) / (maxPrice - minPrice)) * chartH;
    }

    let svgHtml = '';

    // Horizontal Grid Lines & Labels
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
        const p = minPrice + (i / gridLines) * (maxPrice - minPrice);
        const y = priceToY(p);
        svgHtml += `
            <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" class="chart-grid-line" />
            <text x="${width - padding.right + 8}" y="${y + 3}" class="chart-axis-text font-mono">${p.toFixed(p > 100 ? 2 : 4)}</text>
        `;
    }

    const candleCount = currentCandles.length;
    const candleSlotW = chartW / candleCount;
    const candleBodyW = Math.max(candleSlotW * 0.65, 4);

    // Candlesticks
    currentCandles.forEach((c, idx) => {
        const xCenter = padding.left + idx * candleSlotW + candleSlotW / 2;
        const isBullish = c.close >= c.open;
        const color = isBullish ? '#30D158' : '#FF453A';
        const yOpen = priceToY(c.open);
        const yClose = priceToY(c.close);
        const yHigh = priceToY(c.high);
        const yLow = priceToY(c.low);

        const bodyY = Math.min(yOpen, yClose);
        const bodyH = Math.max(Math.abs(yClose - yOpen), 1.5);

        // Wick
        svgHtml += `<line x1="${xCenter}" y1="${yHigh}" x2="${xCenter}" y2="${yLow}" stroke="${color}" stroke-width="1.2" stroke-opacity="0.85" />`;
        // Body
        svgHtml += `<rect x="${xCenter - candleBodyW / 2}" y="${bodyY}" width="${candleBodyW}" height="${bodyH}" rx="1.5" fill="${color}" fill-opacity="0.9" class="candle-bar" />`;
    });

    // 50 EMA Line
    if (showEMA && candleCount > 5) {
        const emaPoints = [];
        let k = 2 / (15 + 1);
        let ema = currentCandles[0].close;

        currentCandles.forEach((c, idx) => {
            ema = c.close * k + ema * (1 - k);
            const x = padding.left + idx * candleSlotW + candleSlotW / 2;
            const y = priceToY(ema);
            emaPoints.push(`${x},${y}`);
        });

        svgHtml += `
            <polyline points="${emaPoints.join(' ')}" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3,2" stroke-opacity="0.9" />
            <text x="${width - padding.right - 60}" y="${padding.top + 15}" fill="#38BDF8" font-size="10" font-family="JetBrains Mono" font-weight="600">50 EMA</text>
        `;
    }

    // -------------------------------------------------------------
    // Visual Trade Recording (TradingView / MT5 Trade Markers)
    // -------------------------------------------------------------
    if (showVisualTrades && tradeMarkers.length) {
        tradeMarkers.forEach(t => {
            const entryIdx = t.candle_index;
            const exitIdx = t.exit_candle_index;
            if (entryIdx >= candleCount) return;

            const xEntry = padding.left + entryIdx * candleSlotW + candleSlotW / 2;
            const yEntry = priceToY(t.entry_price);
            const xExit = exitIdx < candleCount ? (padding.left + exitIdx * candleSlotW + candleSlotW / 2) : (padding.left + (candleCount - 1) * candleSlotW);
            const yExit = priceToY(t.exit_price);
            const ySL = priceToY(t.sl_price);
            const yTP = priceToY(t.tp_price);

            const isBuy = t.type === 'BUY';
            const arrowColor = isBuy ? '#30D158' : '#FF453A';

            // Dotted Stop Loss line (Red)
            svgHtml += `<line x1="${xEntry}" y1="${ySL}" x2="${xExit}" y2="${ySL}" stroke="#FF453A" stroke-width="1.2" stroke-dasharray="3,3" stroke-opacity="0.75" />`;
            // Dotted Take Profit line (Green)
            svgHtml += `<line x1="${xEntry}" y1="${yTP}" x2="${xExit}" y2="${yTP}" stroke="#30D158" stroke-width="1.2" stroke-dasharray="3,3" stroke-opacity="0.75" />`;

            // Trade Entry Marker Arrow
            if (isBuy) {
                // Upward triangle arrow below low
                const arrowY = yEntry + 16;
                svgHtml += `
                    <polygon points="${xEntry},${yEntry + 6} ${xEntry - 5},${arrowY} ${xEntry + 5},${arrowY}" fill="#30D158" class="cursor-pointer" onclick="showTradeTooltip('${t.id}')" />
                    <text x="${xEntry}" y="${arrowY + 11}" text-anchor="middle" fill="#30D158" font-size="9" font-family="JetBrains Mono" font-weight="bold">BUY</text>
                `;
            } else {
                // Downward triangle arrow above high
                const arrowY = yEntry - 16;
                svgHtml += `
                    <polygon points="${xEntry},${yEntry - 6} ${xEntry - 5},${arrowY} ${xEntry + 5},${arrowY}" fill="#FF453A" class="cursor-pointer" onclick="showTradeTooltip('${t.id}')" />
                    <text x="${xEntry}" y="${arrowY - 4}" text-anchor="middle" fill="#FF453A" font-size="9" font-family="JetBrains Mono" font-weight="bold">SELL</text>
                `;
            }

            // Trade Exit Flag / Badge
            const isWin = t.outcome === 'WIN';
            const badgeBg = isWin ? '#30D158' : '#FF453A';
            svgHtml += `
                <circle cx="${xExit}" cy="${yExit}" r="3.5" fill="${badgeBg}" stroke="#FFFFFF" stroke-width="1" />
                <rect x="${xExit - 22}" y="${yExit - 20}" width="44" height="14" rx="3" fill="#0D111A" stroke="${badgeBg}" stroke-width="0.8" />
                <text x="${xExit}" y="${yExit - 10}" text-anchor="middle" fill="${badgeBg}" font-size="8" font-family="JetBrains Mono" font-weight="bold">${t.pnl_ratio}</text>
            `;
        });
    }

    svg.innerHTML = svgHtml;
}

function showTradeTooltip(tradeId) {
    const t = tradeMarkers.find(m => m.id === tradeId);
    if (!t) return;

    const tooltip = document.getElementById('chart-trade-tooltip');
    if (!tooltip) return;

    document.getElementById('tooltip-trade-type').textContent = `${t.type} ENTRY (${t.reason})`;
    document.getElementById('tooltip-trade-type').className = `font-bold ${t.type === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`;
    document.getElementById('tooltip-price').textContent = t.entry_price;
    document.getElementById('tooltip-sl').textContent = t.sl_price;
    document.getElementById('tooltip-tp').textContent = t.tp_price;
    document.getElementById('tooltip-pnl').textContent = `Net PnL: ${t.pnl > 0 ? '+' : ''}$${t.pnl.toFixed(2)} (${t.pnl_ratio})`;
    document.getElementById('tooltip-pnl').className = `text-[11px] font-bold mt-0.5 ${t.outcome === 'WIN' ? 'text-emerald-400' : 'text-rose-400'}`;

    tooltip.style.left = '30px';
    tooltip.style.top = '40px';
    tooltip.classList.remove('hidden');

    setTimeout(() => tooltip.classList.add('hidden'), 5000);
}

// -------------------------------------------------------------
// 3. Conversational AI Strategy Refinement (Gemini API)
// -------------------------------------------------------------
async function sendStrategyRefinement() {
    const input = document.getElementById('chat-user-input');
    const msg = input.value.trim();
    if (!msg) return;

    input.value = '';
    appendChatMessage('user', msg);

    const btn = document.getElementById('btn-send-chat');
    btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin text-white"></i>`;
    if (window.lucide) lucide.createIcons();

    try {
        const payload = {
            message: msg,
            pair: currentPair,
            timeframe: `${currentTimeframe}m`,
            drawings: savedDrawings,
            current_rules: currentStrategy.rules,
            trader_name: (window.activeTraderAvatar && window.activeTraderAvatar.avatar) || 'Marcus Vance',
            provider: selectedAiProvider,
            model: selectedAiModel,
            gemini_api_key: currentUser.aiKeys.gemini || currentUser.geminiKey,
            api_keys: currentUser.aiKeys
        };

        const res = await fetch('/api/ai/chat-refine', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (data.status === 'success') {
            appendChatMessage('ai', data.ai_reply);
            currentStrategy.title = data.strategy_name;
            currentStrategy.rules = data.rules;
            renderRules();
            document.getElementById('synthesized-strat-title').textContent = data.strategy_name;
            showToast(data.provider_live ? `${selectedAiLabel} processed your strategy` : `${selectedAiLabel} (Built-in Quant Engine) updated strategy`);
        }
    } catch (err) {
        console.error('Chat error:', err);
        appendChatMessage('ai', "I encountered an issue compiling that update. Could you rephrase your instruction?");
    } finally {
        btn.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i>`;
        if (window.lucide) lucide.createIcons();
    }
}

function appendChatMessage(sender, text) {
    const container = document.getElementById('chat-messages-container');
    if (!container) return;

    const isUser = sender === 'user';
    const msgHtml = isUser ? `
        <div class="flex items-start justify-end space-x-2">
            <div class="bg-neutral-800 border border-neutral-700/60 text-white rounded-xl p-2.5 leading-relaxed max-w-[85%] text-xs shadow-md">
                ${text}
            </div>
            <div class="w-6 h-6 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold">
                YOU
            </div>
        </div>
    ` : `
        <div class="flex items-start space-x-2.5">
            <div class="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            </div>
            <div class="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5 text-slate-200 leading-relaxed max-w-[88%] text-xs">
                ${text}
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', msgHtml);
    container.scrollTop = container.scrollHeight;
    
    const thread = document.getElementById('floating-chat-thread');
    const blur = document.getElementById('chat-blur-overlay');
    const toggleBtn = document.getElementById('btn-toggle-chat-thread');
    const toggleText = document.getElementById('chat-thread-toggle-text');
    if (thread) {
        thread.classList.remove('hidden');
        isChatThreadVisible = true;
    }
    if (blur) {
        blur.classList.remove('hidden');
    }
    if (toggleText) {
        toggleText.textContent = 'Hide Chat';
    }
    if (toggleBtn) {
        toggleBtn.classList.remove('hidden');
    }
    if (window.lucide) lucide.createIcons();
}

function renderRules() {
    const container = document.getElementById('rules-container');
    if (!container) return;

    container.innerHTML = currentStrategy.rules.map((r, i) => `
        <div class="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-emerald-500/30 transition-all group">
            <div class="flex items-center justify-between mb-1">
                <span class="text-[11px] font-bold text-slate-300">${r.title}</span>
                <span class="text-[10px] text-emerald-400 font-mono">${r.category}</span>
            </div>
            <p contenteditable="true" onblur="updateRuleLogic(${i}, this.innerText)" class="text-xs text-slate-400 focus:outline-none focus:text-white focus:bg-white/[0.05] p-1 rounded transition-colors" title="Click to edit rule logic directly">
                ${r.logic}
            </p>
        </div>
    `).join('');
}

function updateRuleLogic(index, newLogic) {
    if (currentStrategy.rules[index]) {
        currentStrategy.rules[index].logic = newLogic.trim();
        showToast('Rule updated directly');
    }
}

// -------------------------------------------------------------
// 4. Save Strategy & Deploy to MetaTrader 5 (MetaApi)
// -------------------------------------------------------------
async function saveStrategyToAccount() {
    try {
        const res = await fetch('/api/strategies/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: currentStrategy.title,
                pair: currentPair,
                timeframe: `${currentTimeframe}m`,
                rules: currentStrategy.rules
            })
        });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message);
            if (typeof openCreateAvatarModal === 'function') {
                openCreateAvatarModal({
                    strategyName: currentStrategy.title || 'Custom Strategy',
                    pair: currentPair || 'EURUSD',
                    tf: String(currentTimeframe || '15'),
                    rules: Array.isArray(currentStrategy.rules) ? currentStrategy.rules.join('\n') : ''
                });
            }
        }
    } catch (err) {
        console.error('Save error:', err);
    }
}

function openDeployModal() {
    document.getElementById('deploy-strat-title-label').textContent = `Deploying: ${currentStrategy.title}`;
    document.getElementById('modal-deploy').classList.remove('hidden');
}

function closeDeployModal() {
    document.getElementById('modal-deploy').classList.add('hidden');
}

async function confirmDeployToBroker() {
    const bridge = document.getElementById('deploy-bridge-select').value;
    const accountId = document.getElementById('deploy-account-id').value;
    const risk = document.getElementById('deploy-risk-select').value;

    try {
        const res = await fetch('/api/broker/deploy-strategy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                strategy_title: currentStrategy.title,
                broker_type: bridge,
                account_id: accountId,
                risk_pct: risk
            })
        });

        const data = await res.json();
        if (data.status === 'success') {
            closeDeployModal();
            showToast(data.message);
            switchTab('broker');
        }
    } catch (err) {
        console.error('Deploy error:', err);
    }
}

let activeTpMode = 'rr';

function selectTpMode(mode) {
    activeTpMode = mode;
    ['rr', 'trailing', 'market'].forEach(m => {
        const btn = document.getElementById(`tp-mode-btn-${m}`);
        const panel = document.getElementById(`tp-panel-${m}`);
        if (btn) {
            if (m === mode) {
                btn.classList.add('active', 'border-[#1D1D1F]', 'text-[#1D1D1F]', 'font-semibold');
                btn.classList.remove('border-transparent', 'text-[#86868B]');
            } else {
                btn.classList.remove('active', 'border-[#1D1D1F]', 'text-[#1D1D1F]', 'font-semibold');
                btn.classList.add('border-transparent', 'text-[#86868B]');
            }
        }
        if (panel) {
            if (m === mode) panel.classList.remove('hidden');
            else panel.classList.add('hidden');
        }
    });
}

function addTrailingRuleRow(triggerVal = '', slVal = '') {
    const container = document.getElementById('tp-trailing-rows');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'tp-trailing-row grid grid-cols-11 gap-3 items-end';
    row.innerHTML = `
        <div class="col-span-5">
            <span class="text-[10px] text-[#86868B] block">When Price Reaches</span>
            <div class="relative">
                <span class="absolute left-0 top-1/2 -translate-y-1/2 text-[#86868B] font-mono text-xs">1:</span>
                <input type="number" step="0.5" min="0.1" value="${triggerVal}" placeholder="5" class="tp-trail-trigger w-full bg-transparent border-b border-black/[0.12] py-1.5 pl-5 text-xs font-mono font-bold text-[#1D1D1F] focus:outline-none focus:border-emerald-600">
            </div>
        </div>
        <div class="col-span-5">
            <span class="text-[10px] text-[#86868B] block">Move SL To</span>
            <div class="relative">
                <span class="absolute left-0 top-1/2 -translate-y-1/2 text-[#86868B] font-mono text-xs">1:</span>
                <input type="number" step="0.5" min="-1" value="${slVal}" placeholder="3" class="tp-trail-sl w-full bg-transparent border-b border-black/[0.12] py-1.5 pl-5 text-xs font-mono font-bold text-emerald-600 focus:outline-none focus:border-emerald-600">
            </div>
        </div>
        <div class="col-span-1 text-right pb-1">
            <button type="button" onclick="removeTrailingRuleRow(this)" class="text-[#86868B] hover:text-rose-500 text-sm cursor-pointer" title="Remove">&times;</button>
        </div>
    `;
    container.appendChild(row);
}

function removeTrailingRuleRow(btn) {
    const container = document.getElementById('tp-trailing-rows');
    if (!container) return;
    const rows = container.querySelectorAll('.tp-trailing-row');
    if (rows.length <= 1) {
        showToast('At least one trailing point is required.');
        return;
    }
    btn.closest('.tp-trailing-row').remove();
}

function setTpAiPreset(text) {
    const input = document.getElementById('tp-ai-prompt');
    if (input) input.value = text;
}

async function interpretTpWithAi() {
    const promptText = (document.getElementById('tp-ai-prompt')?.value || '').trim();
    const statusEl = document.getElementById('tp-ai-status');
    const btn = document.getElementById('btn-tp-ai-verify');
    if (!promptText) {
        showToast('Please describe your market take profit rule first.');
        return;
    }
    if (btn) btn.textContent = 'Analyzing...';
    try {
        const res = await fetch('/api/ai/chat-refine', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: `Take Profit Exit Rule: ${promptText}`,
                pair: currentPair || 'EURUSD',
                timeframe: `${currentTimeframe || 15}m`,
                provider: selectedAiProvider,
                model: selectedAiModel,
                api_keys: currentUser.aiKeys
            })
        });
        const data = await res.json();
        if (statusEl) {
            statusEl.className = 'text-[11px] text-emerald-600 font-semibold';
            statusEl.textContent = data.status === 'success'
                ? `AI Confirmed (${selectedAiLabel}): Market exit rule compiled.`
                : 'AI exit rule compiled.';
        }
        showToast(`Take profit rule understood by ${selectedAiLabel}`);
    } catch (e) {
        if (statusEl) statusEl.textContent = 'Exit rule saved.';
    } finally {
        if (btn) btn.textContent = 'Verify with AI';
    }
}

async function submitConnectAccountPage() {
    const server = (document.getElementById('connect-mt5-server')?.value || '').trim();
    const login = (document.getElementById('connect-mt5-login')?.value || '').trim();
    const password = (document.getElementById('connect-mt5-password')?.value || '').trim();
    const strategy = (document.getElementById('connect-strategy')?.value || 'London Liquidity Sweep (15m)').trim();
    const riskPct = parseFloat(document.getElementById('connect-risk-pct')?.value || '1.0') || 1.0;

    let tpStrategy = 'Fixed R:R 1:3';
    if (activeTpMode === 'rr') {
        const rrVal = (document.getElementById('tp-rr-input')?.value || '3').trim();
        tpStrategy = `R:R 1:${rrVal}`;
    } else if (activeTpMode === 'trailing') {
        const rows = Array.from(document.querySelectorAll('#tp-trailing-rows .tp-trailing-row'));
        const rules = rows.map(r => {
            const trig = r.querySelector('.tp-trail-trigger')?.value?.trim();
            const sl = r.querySelector('.tp-trail-sl')?.value?.trim();
            return trig && sl !== '' ? `1:${trig}→1:${sl}` : null;
        }).filter(Boolean);
        tpStrategy = rules.length ? `Trailing (${rules.join(', ')})` : 'Trailing Stop';
    } else if (activeTpMode === 'market') {
        const aiPrompt = (document.getElementById('tp-ai-prompt')?.value || '').trim();
        tpStrategy = aiPrompt ? `AI Exit: ${aiPrompt.slice(0, 42)}${aiPrompt.length > 42 ? '...' : ''}` : 'AI Market Structure Target';
    }

    if (!server || !login) {
        showToast('Please enter both an MT5 broker server and account login ID.');
        return;
    }

    const btn = document.getElementById('btn-connect-mt5-submit');
    const origText = btn ? btn.textContent : 'Connect & Activate';
    if (btn) btn.textContent = 'Connecting...';

    try {
        const res = await fetch('/api/broker/deploy-strategy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                server,
                account_id: login,
                password,
                strategy_title: strategy,
                risk_pct: riskPct,
                tp_strategy: tpStrategy
            })
        });
        const data = await res.json();

        const grid = document.getElementById('accounts-cards-grid');
        if (grid) {
            const card = document.createElement('div');
            card.className = 'bg-white border border-black/[0.06] rounded-[22px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between';
            card.innerHTML = `
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <h3 class="text-lg font-bold text-[#1D1D1F]">${server} #${login}</h3>
                        <span class="text-xs text-[#86868B] font-mono">${strategy}   Risk ${riskPct}%   ${tpStrategy}</span>
                    </div>
                    <span class="text-xs font-semibold text-emerald-600">Connected</span>
                </div>
                <div class="flex items-baseline justify-between pt-4 border-t border-black/[0.06]">
                    <div>
                        <span class="text-[11px] text-[#86868B] block">Status</span>
                        <span class="text-base font-bold font-mono text-[#1D1D1F]">Active MT5 Bridge</span>
                    </div>
                    <div class="flex items-center space-x-3 text-xs">
                        <button onclick="switchTab('broker')" class="text-[#1D1D1F] hover:text-emerald-600 font-semibold cursor-pointer">Live Trades &rarr;</button>
                        <button onclick="switchTab('connect-account')" class="text-[#86868B] hover:text-[#1D1D1F] font-semibold cursor-pointer">Manage</button>
                    </div>
                </div>
            `;
            grid.prepend(card);
        }

        if (typeof addConnectedTradingAccount === 'function') {
            addConnectedTradingAccount({
                id: login,
                server,
                label: `${server} #${login}`,
                balance: 10000.00,
                strategy,
                trader: 'LitmusTrend Bot',
                riskPct,
                type: 'MT5 Live Bridge'
            });
        }

        const countEl = document.getElementById('accounts-bridge-count');
        if (countEl) {
            countEl.textContent = String((parseInt(countEl.textContent, 10) || 2) + 1);
        }
        const primaryEl = document.getElementById('accounts-primary-broker');
        if (primaryEl) {
            primaryEl.textContent = server;
        }

        showToast(data.message || `Connected ${server} #${login} with ${strategy} (${riskPct}% risk)`);
        switchTab('accounts');
    } catch (err) {
        console.error('Connect account error:', err);
        showToast('Failed to connect MT5 account. Please try again.');
    } finally {
        if (btn) btn.textContent = origText;
    }
}

// -------------------------------------------------------------
// 5. API Keys Configuration (Gemini Free Key & MetaApi)
// -------------------------------------------------------------
function openApiKeysModal() {
    document.getElementById('input-gemini-key').value = currentUser.aiKeys.gemini || currentUser.geminiKey || '';
    const fieldMap = {
        'input-anthropic-key': 'anthropic',
        'input-openai-key': 'openai',
        'input-grok-key': 'xai',
        'input-deepseek-key': 'deepseek',
        'input-mistral-key': 'mistral',
        'input-groq-key': 'groq',
        'input-openrouter-key': 'openrouter'
    };
    Object.entries(fieldMap).forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (el) el.value = currentUser.aiKeys[key] || '';
    });
    document.getElementById('input-metaapi-token').value = currentUser.metaapiToken || '';
    document.getElementById('modal-api-keys').classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
}

function closeApiKeysModal() {
    document.getElementById('modal-api-keys').classList.add('hidden');
}

async function saveApiKeys() {
    const geminiKey = document.getElementById('input-gemini-key').value.trim();
    const metaapiToken = document.getElementById('input-metaapi-token').value.trim();

    currentUser.geminiKey = geminiKey;
    currentUser.metaapiToken = metaapiToken;
    currentUser.aiKeys.gemini = geminiKey;
    currentUser.aiKeys.anthropic = (document.getElementById('input-anthropic-key')?.value || '').trim();
    currentUser.aiKeys.openai = (document.getElementById('input-openai-key')?.value || '').trim();
    currentUser.aiKeys.xai = (document.getElementById('input-grok-key')?.value || '').trim();
    currentUser.aiKeys.deepseek = (document.getElementById('input-deepseek-key')?.value || '').trim();
    currentUser.aiKeys.mistral = (document.getElementById('input-mistral-key')?.value || '').trim();
    currentUser.aiKeys.groq = (document.getElementById('input-groq-key')?.value || '').trim();
    currentUser.aiKeys.openrouter = (document.getElementById('input-openrouter-key')?.value || '').trim();

    localStorage.setItem('aura_gemini_key', geminiKey);
    localStorage.setItem('aura_metaapi_token', metaapiToken);
    localStorage.setItem('lt_anthropic_key', currentUser.aiKeys.anthropic);
    localStorage.setItem('lt_openai_key', currentUser.aiKeys.openai);
    localStorage.setItem('lt_xai_key', currentUser.aiKeys.xai);
    localStorage.setItem('lt_deepseek_key', currentUser.aiKeys.deepseek);
    localStorage.setItem('lt_mistral_key', currentUser.aiKeys.mistral);
    localStorage.setItem('lt_groq_key', currentUser.aiKeys.groq);
    localStorage.setItem('lt_openrouter_key', currentUser.aiKeys.openrouter);

    try {
        await fetch('/api/settings/keys', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                gemini_api_key: geminiKey,
                metaapi_token: metaapiToken
            })
        });
    } catch (e) {
        console.warn(e);
    }

    closeApiKeysModal();
    updateApiStatusPill();
    showToast('AI Provider & Broker API Keys saved!');
}

function updateApiStatusPill() {
    const dot = document.getElementById('gemini-status-dot');
    if (dot) {
        dot.className = currentUser.geminiKey
            ? 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse'
            : 'w-2 h-2 rounded-full bg-white/40';
    }
}

// -------------------------------------------------------------
// 6. User Account Auth & Profile Dropdown
// -------------------------------------------------------------
function toggleUserDropdown(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById('user-profile-dropdown');
    if (!dropdown) return;
    dropdown.classList.toggle('hidden');
    if (window.lucide) lucide.createIcons();
}

function closeUserDropdown() {
    const dropdown = document.getElementById('user-profile-dropdown');
    if (dropdown) dropdown.classList.add('hidden');
}

document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('user-dropdown-wrapper');
    if (wrapper && !wrapper.contains(e.target)) {
        closeUserDropdown();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeUserDropdown();
});

function handleUserMenuAction(action) {
    closeUserDropdown();
    switch (action) {
        case 'profile':
            switchTab('profile');
            break;
        case 'accounts':
            switchTab('accounts');
            break;
        case 'journal':
            switchTab('journal');
            break;
        case 'playbook':
            switchTab('playbook');
            break;
        case 'shelf':
            switchTab('library');
            break;
        case 'avatars':
            switchTab('avatars');
            break;
        case 'logout':
            logoutUser();
            break;
    }
}

function saveProfilePage() {
    const nameInput = document.getElementById('profile-name-input');
    const emailInput = document.getElementById('profile-email-input');
    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';

    currentUser.name = name || 'Alex Trader';
    currentUser.email = email || 'alex@trader.com';

    const navName = document.getElementById('nav-user-name');
    if (navName) navName.textContent = currentUser.name;
    showToast(`Profile updated for ${currentUser.name}`);
}

function openAccountsModal() {
    const modal = document.getElementById('modal-accounts');
    if (modal) modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
}

function closeAccountsModal() {
    const modal = document.getElementById('modal-accounts');
    if (modal) modal.classList.add('hidden');
}

function openShelfModal() {
    const modal = document.getElementById('modal-shelf');
    if (modal) modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
}

function closeShelfModal() {
    const modal = document.getElementById('modal-shelf');
    if (modal) modal.classList.add('hidden');
}

function logoutUser() {
    currentUser.name = 'Sign In';
    currentUser.email = '';
    const navName = document.getElementById('nav-user-name');
    if (navName) navName.textContent = 'Sign In';
    showToast('Signed out of LitmusTrend');
    switchTab('overview');
}

function openAuthModal() {
    document.getElementById('modal-auth').classList.remove('hidden');
}

function closeAuthModal() {
    document.getElementById('modal-auth').classList.add('hidden');
}

let authPageMode = 'signin';
let authCarouselTimer = null;
let authSlideIdx = 0;

const AUTH_OFFER_SLIDES = [
    { img: '/static/img/auth_slides/offer_1.jpg', title: 'AI Studio, Backtesting & MT5 Automation', desc: 'Turn ideas into live automated strategies with zero code.' },
    { img: '/static/img/auth_slides/offer_2.jpg', title: 'Your Time Machine Backtester', desc: 'Stress-test your edge across years of historical market data.' },
    { img: '/static/img/auth_slides/offer_3.jpg', title: 'Alpha Desk Portfolio Managers', desc: 'Living managers executing your rules across every MT5 account.' },
    { img: '/static/img/auth_slides/offer_4.jpg', title: 'Institutional-Grade Account Journal', desc: 'Daily P&L heatmaps, MAE/MFE analytics, and multi-account tracking.' },
    { img: '/static/img/auth_slides/offer_5.jpg', title: 'Verified 9:16 & 16:9 Signature Cards', desc: 'Anti-scam QR-verified trade cards ready for social media.' }
];

const AUTH_CUST_SLIDES = [
    { img: '/static/img/auth_slides/cust_1.jpg', quote: '"My Portfolio Manager runs my London sweep while I sleep."', author: 'Elena R. • Funded Trader' },
    { img: '/static/img/auth_slides/cust_2.jpg', quote: '"Passed my $100k prop challenge in 11 days with zero manual stress."', author: 'Marcus V. • Prop Desk Trader' },
    { img: '/static/img/auth_slides/cust_3.jpg', quote: '"Your Time Machine saved me from trading a broken breakout rule."', author: 'Kenji S. • Algorithmic Trader' },
    { img: '/static/img/auth_slides/cust_4.jpg', quote: '"The Account Journal and QR Signature Cards are unmatched."', author: 'Viktor K. • Gold Specialist' },
    { img: '/static/img/auth_slides/cust_5.jpg', quote: '"Finally feels like having a real institutional desk in my pocket."', author: 'Aria C. • FX Swing Trader' }
];

const OVERVIEW_MIDDLE_TEXTS = [
    'Describe your strategy. Let AI trade it live.',
    'Simulate ten years of tick data in 850ms.'
];
const OVERVIEW_ROW2_TEXTS = [
    'Connect MT5 in seconds. Encrypted vault sync.',
    'Zero emotion, zero delay. 24/5 live execution.'
];
let overviewMiddleTimer = null;

let storyCarouselTimer = null;

function initStorytellingCarousel() {
    const container = document.getElementById('apple-storytelling-flow');
    if (!container) return;
    const slides = Array.from(container.querySelectorAll(':scope > section'));
    if (slides.length < 2) return;

    let idx = 0;
    const showSlide = (nextIdx) => {
        slides.forEach((s, i) => s.classList.toggle('is-active', i === nextIdx));
        idx = nextIdx;
    };

    const startTimer = () => {
        if (storyCarouselTimer) clearInterval(storyCarouselTimer);
        storyCarouselTimer = setInterval(() => {
            showSlide((idx + 1) % slides.length);
        }, 5000);
    };

    const advanceImmediately = () => {
        showSlide((idx + 1) % slides.length);
        startTimer();
    };

    showSlide(0);
    startTimer();

    let clickTimer = null;
    container.addEventListener('click', () => {
        if (clickTimer) clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
            container.classList.toggle('story-drawer-open');
            clickTimer = null;
        }, 220);
    });

    container.addEventListener('dblclick', (e) => {
        e.preventDefault();
        if (clickTimer) {
            clearTimeout(clickTimer);
            clickTimer = null;
        }
        advanceImmediately();
    });

    let lastTap = 0;
    container.addEventListener('touchend', () => {
        const now = Date.now();
        if (now - lastTap < 350) {
            if (clickTimer) {
                clearTimeout(clickTimer);
                clickTimer = null;
            }
            advanceImmediately();
            lastTap = 0;
        } else {
            lastTap = now;
        }
    }, { passive: true });
}

function startOverviewMiddleRotator() {
    const el1 = document.getElementById('overview-middle-rotator-text');
    const el2 = document.getElementById('overview-row2-rotator-text');
    if (!el1 && !el2) return;
    if (overviewMiddleTimer) clearInterval(overviewMiddleTimer);
    let idx = 0;
    overviewMiddleTimer = setInterval(() => {
        idx = (idx + 1) % OVERVIEW_MIDDLE_TEXTS.length;
        if (el1) {
            el1.style.opacity = '0';
            setTimeout(() => {
                el1.textContent = OVERVIEW_MIDDLE_TEXTS[idx];
                el1.style.opacity = '1';
            }, 250);
        }
        if (el2) {
            el2.style.opacity = '0';
            setTimeout(() => {
                el2.textContent = OVERVIEW_ROW2_TEXTS[idx % OVERVIEW_ROW2_TEXTS.length];
                el2.style.opacity = '1';
            }, 250);
        }
    }, 5000);
}

function startAuthCarousel() {
    if (authCarouselTimer) clearInterval(authCarouselTimer);
    authCarouselTimer = setInterval(() => {
        authSlideIdx = (authSlideIdx + 1) % AUTH_OFFER_SLIDES.length;
        const off = AUTH_OFFER_SLIDES[authSlideIdx];
        const cust = AUTH_CUST_SLIDES[authSlideIdx];
        const oImg = document.getElementById('auth-offer-img');
        const cImg = document.getElementById('auth-cust-img');
        if (oImg) {
            oImg.style.opacity = '0.25';
            setTimeout(() => {
                oImg.src = off.img;
                const ot = document.getElementById('auth-offer-title');
                const od = document.getElementById('auth-offer-desc');
                if (ot) ot.textContent = off.title;
                if (od) od.textContent = off.desc;
                oImg.style.opacity = '1';
            }, 220);
        }
        if (cImg) {
            cImg.style.opacity = '0.25';
            setTimeout(() => {
                cImg.src = cust.img;
                const cq = document.getElementById('auth-cust-quote');
                const ca = document.getElementById('auth-cust-author');
                if (cq) cq.textContent = cust.quote;
                if (ca) ca.textContent = cust.author;
                cImg.style.opacity = '1';
            }, 220);
        }
    }, 5000);
}

function openAuthPage(mode = 'signin') {
    setAuthPageMode(mode);
    switchTab('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setAuthPageMode(mode) {
    authPageMode = mode === 'signup' ? 'signup' : 'signin';
    const tabIn = document.getElementById('auth-tab-signin');
    const tabUp = document.getElementById('auth-tab-signup');
    const nameWrap = document.getElementById('auth-page-name-wrap');
    const nameInput = document.getElementById('auth-page-name');
    const titleEl = document.getElementById('auth-page-title');
    const subEl = document.getElementById('auth-page-subtitle');
    const submitBtn = document.getElementById('auth-page-submit');
    const forgotBtn = document.getElementById('auth-forgot-btn');

    if (authPageMode === 'signup') {
        if (tabUp) tabUp.className = 'py-2 rounded-lg text-xs font-bold bg-white text-black shadow-sm transition-all cursor-pointer';
        if (tabIn) tabIn.className = 'py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all cursor-pointer';
        if (nameWrap) nameWrap.classList.remove('hidden');
        if (nameInput) nameInput.setAttribute('required', 'true');
        if (forgotBtn) forgotBtn.classList.add('hidden');
        if (titleEl) titleEl.textContent = 'Create your account';
        if (subEl) subEl.textContent = 'Start building, backtesting, and automating strategies on LitmusTrend.';
        if (submitBtn) submitBtn.textContent = 'Create Account';
    } else {
        if (tabIn) tabIn.className = 'py-2 rounded-lg text-xs font-bold bg-white text-black shadow-sm transition-all cursor-pointer';
        if (tabUp) tabUp.className = 'py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all cursor-pointer';
        if (nameWrap) nameWrap.classList.add('hidden');
        if (nameInput) nameInput.removeAttribute('required');
        if (forgotBtn) forgotBtn.classList.remove('hidden');
        if (titleEl) titleEl.textContent = 'Welcome back';
        if (subEl) subEl.textContent = 'Sign in to access AI Studio, Your Time Machine, and live MT5 execution bridges.';
        if (submitBtn) submitBtn.textContent = 'Sign In';
    }
    if (window.lucide) lucide.createIcons();
}

function toggleAuthPasswordVisibility() {
    const input = document.getElementById('auth-page-password');
    const icon = document.getElementById('auth-eye-icon');
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    if (icon) {
        icon.setAttribute('data-lucide', show ? 'eye-off' : 'eye');
        if (window.lucide) lucide.createIcons();
    }
}

function completeUserAuth(name, email, welcomeMsg) {
    currentUser.name = name || 'Alex Trader';
    currentUser.email = email || 'alex@trader.com';
    localStorage.setItem('lt_user_name', currentUser.name);
    localStorage.setItem('lt_user_email', currentUser.email);
    const navName = document.getElementById('nav-user-name');
    if (navName) navName.textContent = currentUser.name;
    showToast(welcomeMsg || `Signed in as ${currentUser.name}`);
    switchTab('studio');
}

function submitAuthPage(event) {
    if (event) event.preventDefault();
    const email = (document.getElementById('auth-page-email')?.value || '').trim();
    const nameRaw = (document.getElementById('auth-page-name')?.value || '').trim();
    if (!email) {
        showToast('Please enter your email address.');
        return;
    }
    const derivedName = nameRaw || email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Alex Trader';
    const msg = authPageMode === 'signup'
        ? `Account created! Welcome to LitmusTrend, ${derivedName}.`
        : `Welcome back, ${derivedName}!`;
    completeUserAuth(derivedName, email, msg);
}

function quickSocialAuth(provider) {
    completeUserAuth('Alex Trader', 'alex@trader.com', `Signed in with ${provider}`);
}

async function loginUser() {
    const name = document.getElementById('auth-name').value.trim();
    const email = document.getElementById('auth-email').value.trim();

    currentUser.name = name || 'Alex Trader';
    currentUser.email = email || 'alex@trader.com';

    document.getElementById('nav-user-name').textContent = currentUser.name;
    closeAuthModal();
    showToast(`Logged in as ${currentUser.name}`);
}

// -------------------------------------------------------------
// 7. Interactive Canvas Drawing
// -------------------------------------------------------------
let canvas, ctx;

function initCanvas() {
    canvas = document.getElementById('drawing-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resizeCanvas();

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
}

function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}

function setDrawTool(tool) {
    currentTool = tool;
    document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
    const target = document.getElementById(`tool-${tool}`);
    if (target) target.classList.add('active');
    canvas.style.cursor = tool === 'select' ? 'default' : 'crosshair';
}

function onMouseDown(e) {
    if (currentTool === 'select') return;
    const rect = canvas.getBoundingClientRect();
    drawStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    isDrawing = true;

    if (currentTool === 'level') {
        savedDrawings.push({
            type: 'level',
            y: drawStart.y,
            price: 1.0850,
            color: '#0A84FF'
        });
        isDrawing = false;
        redrawCanvas();
        showToast('Support/Resistance Level placed on chart');
    }
}

function onMouseMove(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const currentPos = { x: e.clientX - rect.left, y: e.clientY - rect.top };

    redrawCanvas();
    if (currentTool === 'box') {
        ctx.fillStyle = 'rgba(99, 102, 241, 0.2)';
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 1.5;
        const w = currentPos.x - drawStart.x;
        const h = currentPos.y - drawStart.y;
        ctx.fillRect(drawStart.x, drawStart.y, w, h);
        ctx.strokeRect(drawStart.x, drawStart.y, w, h);
    }
}

function onMouseUp(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const endPos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    isDrawing = false;

    if (currentTool === 'box') {
        savedDrawings.push({
            type: 'box',
            x: Math.min(drawStart.x, endPos.x),
            y: Math.min(drawStart.y, endPos.y),
            w: Math.abs(endPos.x - drawStart.x),
            h: Math.abs(endPos.y - drawStart.y),
            color: '#6366F1'
        });
        showToast('Order Block zone captured');
    }
    redrawCanvas();
}

function redrawCanvas() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    savedDrawings.forEach(d => {
        ctx.save();
        if (d.type === 'level') {
            ctx.strokeStyle = d.color || '#0A84FF';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, d.y);
            ctx.lineTo(canvas.width, d.y);
            ctx.stroke();
        } else if (d.type === 'box') {
            ctx.fillStyle = 'rgba(99, 102, 241, 0.22)';
            ctx.strokeStyle = '#6366F1';
            ctx.lineWidth = 1.5;
            ctx.fillRect(d.x, d.y, d.w, d.h);
            ctx.strokeRect(d.x, d.y, d.w, d.h);
        }
        ctx.restore();
    });
}

function clearDrawings() {
    savedDrawings = [];
    redrawCanvas();
    showToast('Drawings cleared');
}

function toggleIndicator(type) {
    if (type === 'ema') {
        showEMA = !showEMA;
        renderCandleChart();
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('screenshot-status-pill').textContent = file.name;
        showToast('Chart screenshot attached for Gemini Vision');
    }
}

// -------------------------------------------------------------
// 8. Backtester Execution & Equity Curve
// -------------------------------------------------------------
function onBacktestStrategyChange() {
    const stratSelect = document.getElementById('bt-strategy');
    const pairSelect = document.getElementById('bt-pair');
    if (stratSelect && pairSelect) {
        const opt = stratSelect.options[stratSelect.selectedIndex];
        const defaultPair = opt.getAttribute('data-pair');
        if (defaultPair) {
            pairSelect.value = defaultPair;
        }
    }
    executeBacktest();
}

async function executeBacktest() {
    const pair = document.getElementById('bt-pair') ? document.getElementById('bt-pair').value : 'EURUSD';
    const stratSelect = document.getElementById('bt-strategy');
    const strategy = stratSelect ? stratSelect.value : 'london_sweep';
    const strategyTitle = stratSelect ? stratSelect.options[stratSelect.selectedIndex].text : 'London Liquidity Sweep';
    
    const accountInput = document.getElementById('bt-account-size');
    const rawAccount = accountInput ? parseFloat(accountInput.value) : 10000;
    const accountSize = isNaN(rawAccount) || rawAccount <= 0 ? 10000 : rawAccount;

    const riskInput = document.getElementById('bt-risk-pct');
    const rawRisk = riskInput ? parseFloat(riskInput.value) : 1.0;
    const riskPct = isNaN(rawRisk) || rawRisk <= 0 ? 1.0 : rawRisk;

    const spinner = document.getElementById('bt-spinner');
    const playIcon = document.getElementById('bt-play-icon');
    if (spinner) spinner.classList.remove('hidden');
    if (playIcon) playIcon.classList.add('hidden');

    try {
        const res = await fetch('/api/backtest/run', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                pair, 
                strategy,
                strategy_title: strategyTitle,
                period_months: 12, 
                initial_balance: accountSize,
                risk_per_trade: riskPct 
            })
        });
        const data = await res.json();
        if (data.status === 'success') {
            activeBacktestData = data;
            const m = data.metrics;
            document.getElementById('m-net-roi').textContent = m.net_profit_pct;
            document.getElementById('m-win-rate').textContent = m.win_rate;
            document.getElementById('m-profit-factor').textContent = m.profit_factor;
            document.getElementById('m-drawdown').textContent = m.max_drawdown_pct;
            document.getElementById('m-sharpe').textContent = m.sharpe_ratio;
            document.getElementById('m-trades-count').textContent = m.total_trades;
            
            const startLabel = document.getElementById('starting-equity-label');
            if (startLabel) startLabel.textContent = `$${accountSize.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
            const finalLabel = document.getElementById('final-equity-label');
            if (finalLabel) finalLabel.textContent = `$${m.final_balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

            renderEquityCurve(data.equity_curve);
            renderTradeLog(data.recent_trades);
        }
    } catch (err) {
        console.error('Backtest error:', err);
    } finally {
        if (spinner) spinner.classList.add('hidden');
        if (playIcon) playIcon.classList.remove('hidden');
    }
}

function renderEquityCurve(curveData) {
    const svg = document.getElementById('equity-svg');
    if (!svg || !curveData || !curveData.length) return;

    const width = svg.clientWidth || 800;
    const height = svg.clientHeight || 280;
    const padding = { top: 20, right: 65, bottom: 30, left: 20 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const equities = curveData.map(d => d.equity);
    let minE = Math.min(...equities) * 0.98;
    let maxE = Math.max(...equities) * 1.02;

    function toY(val) {
        return padding.top + chartH - ((val - minE) / (maxE - minE)) * chartH;
    }

    const n = curveData.length;
    const points = curveData.map((d, i) => {
        const x = padding.left + (i / (n - 1)) * chartW;
        const y = toY(d.equity);
        return `${x},${y}`;
    });

    const firstX = padding.left;
    const lastX = padding.left + chartW;
    const baselineY = padding.top + chartH;

    let svgHtml = `
        <defs>
            <linearGradient id="equityGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#22C55E" stop-opacity="0.30"/>
                <stop offset="100%" stop-color="#22C55E" stop-opacity="0.0"/>
            </linearGradient>
        </defs>
    `;

    for (let i = 0; i <= 4; i++) {
        const val = minE + (i / 4) * (maxE - minE);
        const y = toY(val);
        svgHtml += `
            <line x1="${padding.left}" y1="${y}" x2="${lastX}" y2="${y}" class="chart-grid-line"/>
            <text x="${lastX + 8}" y="${y + 3}" class="chart-axis-text font-mono">$${Math.round(val).toLocaleString()}</text>
        `;
    }

    svgHtml += `<polygon points="${firstX},${baselineY} ${points.join(' ')} ${lastX},${baselineY}" fill="url(#equityGrad)"/>`;
    svgHtml += `<polyline points="${points.join(' ')}" fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round"/>`;

    svg.innerHTML = svgHtml;
}

function renderTradeLog(trades) {
    const tbody = document.getElementById('trade-log-body');
    if (!tbody || !trades) return;

    tbody.innerHTML = trades.map(t => `
        <tr class="hover:bg-white/[0.02]">
            <td class="py-2.5 text-slate-400">${t.id}</td>
            <td class="py-2.5 text-slate-300">${t.date}</td>
            <td class="py-2.5 text-white font-bold">${t.symbol}</td>
            <td class="py-2.5 font-bold ${t.type === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}">${t.type}</td>
            <td class="py-2.5 text-slate-300">${t.lot}</td>
            <td class="py-2.5 text-slate-300">${t.entry}</td>
            <td class="py-2.5 font-bold ${t.pnl > 0 ? 'text-emerald-400' : 'text-rose-400'}">${t.pnl > 0 ? '+' : ''}$${t.pnl.toFixed(2)}</td>
            <td class="py-2.5"><span class="px-2 py-0.5 rounded-full ${t.outcome === 'WIN' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'} text-[10px] font-bold">${t.outcome}</span></td>
        </tr>
    `).join('');
}

// -------------------------------------------------------------
// 9. Live Trades & Real-Time Portfolio Management
// -------------------------------------------------------------
let liveTradesData = [];

async function fetchLiveTrades() {
    const refreshIcon = document.getElementById('live-refresh-icon');
    if (refreshIcon) refreshIcon.classList.add('animate-spin');

    try {
        const res = await fetch('/api/broker/trades');
        const data = await res.json();
        if (data.status === 'success') {
            liveTradesData = data.trades || [];
            renderLiveTrades(data);
        }
    } catch (err) {
        console.error('Fetch live trades error:', err);
    } finally {
        if (refreshIcon) refreshIcon.classList.remove('animate-spin');
    }
}

function renderLiveTrades(data) {
    const trades = data.trades || liveTradesData || [];
    const summary = data.summary || {};
    
    // Total Floating P&L
    const totalPnlEl = document.getElementById('live-total-pnl');
    const totalRoiEl = document.getElementById('live-total-roi');
    const winLossSplitEl = document.getElementById('live-win-loss-split');
    const positionCountEl = document.getElementById('live-position-count');
    
    const totalPnl = summary.total_pnl !== undefined ? summary.total_pnl : trades.reduce((acc, t) => acc + (t.pnl || 0), 0);
    const isProfitable = totalPnl >= 0;

    if (totalPnlEl) {
        totalPnlEl.textContent = `${isProfitable ? '+' : ''}$${totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        totalPnlEl.className = `text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${isProfitable ? 'text-emerald-600' : 'text-rose-600'}`;
    }

    if (totalRoiEl) {
        totalRoiEl.textContent = summary.roi_pct || `${isProfitable ? '+' : ''}${((totalPnl / 25420.50) * 100).toFixed(2)}%`;
        totalRoiEl.className = `px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono ${isProfitable ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`;
    }

    const winning = trades.filter(t => (t.pnl || 0) >= 0).length;
    const losing = trades.filter(t => (t.pnl || 0) < 0).length;

    if (winLossSplitEl) {
        winLossSplitEl.textContent = `${winning} Winning, ${losing} Losing`;
    }

    if (positionCountEl) {
        positionCountEl.textContent = `${trades.length} Open`;
    }

    // Capital metrics
    const balEl = document.getElementById('live-balance');
    const eqEl = document.getElementById('live-equity');
    const lotsEl = document.getElementById('live-total-lots');
    if (balEl && summary.balance) balEl.textContent = `$${summary.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    if (eqEl && summary.equity) eqEl.textContent = `$${summary.equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    if (lotsEl) {
        const totalLots = trades.reduce((acc, t) => acc + (t.lots || 0), 0);
        lotsEl.textContent = `${totalLots.toFixed(2)} Lots`;
    }

    filterLiveTradesTable();
}

function filterLiveTradesTable() {
    const filterSelect = document.getElementById('filter-strategy');
    const selectedStrat = filterSelect ? filterSelect.value : 'ALL';
    const openBody = document.getElementById('open-positions-body');
    if (!openBody) return;

    const filtered = (selectedStrat === 'ALL')
        ? liveTradesData
        : liveTradesData.filter(t => t.strategy === selectedStrat);

    if (filtered.length === 0) {
        openBody.innerHTML = `<tr><td colspan="11" class="py-8 text-center text-slate-400 font-sans">No live active trades for strategy "${selectedStrat}".</td></tr>`;
        return;
    }

    openBody.innerHTML = filtered.map(t => {
        const isWin = (t.pnl || 0) >= 0;
        const pnlFormatted = `${isWin ? '+' : ''}$${t.pnl.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
        const pipsFormatted = t.pips ? `${t.pips > 0 ? '+' : ''}${t.pips.toFixed(1)} pips` : '';
        const isBuy = t.type === 'BUY';

        return `
            <tr class="hover:bg-slate-50/80 transition-colors">
                <td class="py-3.5 text-slate-500 font-semibold">#${t.ticket}</td>
                <td class="py-3.5">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md font-bold text-xs bg-slate-100 text-slate-900 border border-slate-200">${t.symbol}</span>
                </td>
                <td class="py-3.5 font-sans">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                        ${t.strategy}
                    </span>
                </td>
                <td class="py-3.5">
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${isBuy ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}">
                        ${t.type}
                    </span>
                </td>
                <td class="py-3.5 font-bold text-slate-800">${(t.lots || 0).toFixed(2)}</td>
                <td class="py-3.5 text-slate-600">${t.open_price}</td>
                <td class="py-3.5 font-bold text-slate-900">
                    <span class="inline-flex items-center space-x-1">
                        <span class="w-1.5 h-1.5 rounded-full ${isWin ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse"></span>
                        <span>${t.current_price}</span>
                    </span>
                </td>
                <td class="py-3.5 text-rose-600">${t.sl || '-'}</td>
                <td class="py-3.5 text-emerald-600">${t.tp || '-'}</td>
                <td class="py-3.5">
                    <div class="flex flex-col">
                        <span class="font-bold text-xs ${isWin ? 'text-emerald-600' : 'text-rose-600'}">${pnlFormatted}</span>
                        ${pipsFormatted ? `<span class="text-[10px] text-slate-400 font-mono">${pipsFormatted}</span>` : ''}
                    </div>
                </td>
                <td class="py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button type="button" onclick="openSignatureCardForLive('${t.ticket}')" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition-all cursor-pointer align-middle" title="Create 9:16 / 16:9 Signature Social Card">
                        <i data-lucide="share-2" class="w-3 h-3"></i>
                    </button>
                    <button onclick="closeLiveTrade(${t.ticket})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-[10px] font-bold transition-all cursor-pointer shadow-2xs active:scale-95 align-middle" title="Close position immediately at market">
                        Close
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

async function closeLiveTrade(ticket) {
    try {
        const res = await fetch('/api/broker/close-trade', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ticket })
        });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message, 'success');
            await fetchLiveTrades();
        } else {
            showToast(data.message || 'Error closing trade', 'error');
        }
    } catch (err) {
        console.error('Close trade error:', err);
    }
}

function simulateLiveTicks() {
    if (currentTab !== 'broker' || !liveTradesData || liveTradesData.length === 0) return;
    
    // Gently nudge 1-2 open trades by micro ticks
    const idx = Math.floor(Math.random() * liveTradesData.length);
    const trade = liveTradesData[idx];
    if (!trade) return;

    const deltaPips = (Math.random() * 0.6 - 0.28);
    const pnlDelta = deltaPips * (trade.lots * 10);
    trade.pnl = Math.round((trade.pnl + pnlDelta) * 100) / 100;
    if (trade.pips !== undefined) {
        trade.pips = Math.round((trade.pips + deltaPips) * 10) / 10;
    }
    
    const summary = {
        total_pnl: Math.round(liveTradesData.reduce((acc, t) => acc + (t.pnl || 0), 0) * 100) / 100,
        balance: 25420.50,
        equity: Math.round((25420.50 + liveTradesData.reduce((acc, t) => acc + (t.pnl || 0), 0)) * 100) / 100
    };
    renderLiveTrades({ trades: liveTradesData, summary });
}

// -------------------------------------------------------------
// 10. Emergency Kill Switch & Marketplace
// -------------------------------------------------------------
async function triggerEmergencyKill() {
    try {
        const res = await fetch('/api/broker/kill-switch', { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') {
            const isKillActive = data.kill_active;
            const killBtn = document.getElementById('big-kill-btn');
            const killBtnText = document.getElementById('kill-btn-text');

            if (isKillActive) {
                if (killBtnText) killBtnText.textContent = 'CIRCUIT BREAKER ENGAGED (CLICK TO RE-ARM)';
                if (killBtn) killBtn.className = 'w-full bg-rose-700 hover:bg-rose-800 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all';
                const openBody = document.getElementById('open-positions-body');
                if (openBody) openBody.innerHTML = `<tr><td colspan="11" class="py-6 text-center text-rose-500 font-sans font-medium">All live positions liquidated via Emergency Circuit Breaker.</td></tr>`;
                showToast(data.message, 'warning');
            } else {
                if (killBtnText) killBtnText.textContent = 'Close All Positions';
                if (killBtn) killBtn.className = 'bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer active:scale-95';
                showToast(data.message);
                await fetchLiveTrades();
            }
        }
    } catch (err) {
        console.error('Kill switch error:', err);
    }
}

let allMarketplaceStrategies = [];

async function loadMarketplace() {
    try {
        const res = await fetch('/api/marketplace/strategies');
        const data = await res.json();
        if (data.status === 'success') {
            allMarketplaceStrategies = data.strategies || [];
            renderMarketplaceGrid(allMarketplaceStrategies);
        }
    } catch (err) {
        console.error('Marketplace error:', err);
    }
}

function renderMarketplaceGrid(strategies) {
    const grid = document.getElementById('marketplace-grid');
    if (!grid) return;

    if (!strategies || strategies.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full py-12 text-center text-slate-400 text-xs">
                No quantitative strategies match the selected category.
            </div>
        `;
        return;
    }

    grid.innerHTML = strategies.map(s => {
        return `
            <div class="litmus-reference-card litmus-card-compact group flex flex-col justify-between p-5 sm:p-6 transition-all">
                <!-- Balanced Litmus Glows: Green on Left, Refined Red on Right -->
                <div class="absolute -left-10 top-1/2 -translate-y-1/2 w-44 h-44 bg-emerald-500/18 rounded-full blur-[55px] pointer-events-none"></div>
                <div class="absolute -right-10 top-1/2 -translate-y-1/2 w-40 h-40 bg-rose-500/16 rounded-full blur-[55px] pointer-events-none"></div>

                <!-- Top Header & Meta -->
                <div class="relative z-10">
                    <div class="text-xs text-slate-400 font-medium mb-1">
                        ${s.creator}
                    </div>

                    <h3 class="text-lg sm:text-xl font-bold text-white tracking-tight mb-1 group-hover:text-emerald-400 transition-colors">
                        ${s.title}
                    </h3>
                    <p class="text-xs text-slate-400 leading-relaxed line-clamp-2">
                        ${s.description}
                    </p>
                </div>

                <!-- Middle Stats: Clean Text Columns (Zero Inner Boxes) -->
                <div class="relative z-10 py-2.5 my-2 border-y border-white/[0.08]">
                    <div class="grid grid-cols-3 gap-2 text-left">
                        <div>
                            <span class="text-[9px] font-mono text-slate-400 block uppercase tracking-wider mb-0.5">1Y ROI</span>
                            <span class="text-base sm:text-lg font-extrabold text-emerald-400 font-mono">${s.roi_1y}</span>
                        </div>
                        <div>
                            <span class="text-[9px] font-mono text-slate-400 block uppercase tracking-wider mb-0.5">WIN RATE</span>
                            <span class="text-base sm:text-lg font-extrabold text-white font-mono">${s.win_rate}</span>
                        </div>
                        <div>
                            <span class="text-[9px] font-mono text-slate-400 block uppercase tracking-wider mb-0.5">MAX DD</span>
                            <span class="text-base sm:text-lg font-extrabold text-rose-400 font-mono">${s.drawdown}</span>
                        </div>
                    </div>
                </div>

                <!-- Bottom Pricing & Action Row -->
                <div class="relative z-10 flex items-center justify-between pt-1">
                    <div>
                        <span class="text-lg sm:text-xl font-extrabold text-white font-mono">$${s.monthly_price}<span class="text-xs text-slate-400 font-normal"> / mo</span></span>
                    </div>
                    <button onclick="subscribeMarketplace('${s.id}')" class="bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-950/40 flex items-center space-x-1.5 cursor-pointer active:scale-95">
                        <i data-lucide="zap" class="w-3.5 h-3.5"></i>
                        <span>Mirror to MT5</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

function filterMarketplace(category) {
    document.querySelectorAll('.market-filter-btn').forEach(btn => {
        btn.classList.remove('active', 'bg-[#16A34A]', 'text-white', 'shadow-xs');
        btn.classList.add('bg-white', 'border', 'border-slate-200', 'text-slate-600');
    });
    const activeBtn = document.getElementById(`filter-btn-${category.toLowerCase()}`);
    if (activeBtn) {
        activeBtn.classList.remove('bg-white', 'border', 'border-slate-200', 'text-slate-600');
        activeBtn.classList.add('active', 'bg-[#16A34A]', 'text-white', 'shadow-xs');
    }

    if (category === 'ALL') {
        renderMarketplaceGrid(allMarketplaceStrategies);
    } else {
        const filtered = allMarketplaceStrategies.filter(s => (s.category || '').toLowerCase() === category.toLowerCase());
        renderMarketplaceGrid(filtered);
    }
}

function sortMarketplace(criteria) {
    let sorted = [...allMarketplaceStrategies];
    if (criteria === 'roi') {
        sorted.sort((a, b) => parseFloat(b.roi_1y.replace(/[^0-9.-]/g, '')) - parseFloat(a.roi_1y.replace(/[^0-9.-]/g, '')));
    } else if (criteria === 'winrate') {
        sorted.sort((a, b) => parseFloat(b.win_rate.replace(/[^0-9.-]/g, '')) - parseFloat(a.win_rate.replace(/[^0-9.-]/g, '')));
    } else if (criteria === 'drawdown') {
        sorted.sort((a, b) => parseFloat(a.drawdown.replace(/[^0-9.-]/g, '')) - parseFloat(b.drawdown.replace(/[^0-9.-]/g, '')));
    }
    renderMarketplaceGrid(sorted);
}

async function subscribeMarketplace(stratId) {
    try {
        const res = await fetch('/api/marketplace/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ strategy_id: stratId })
        });
        const data = await res.json();
        if (data.status === 'success') {
            showToast(data.message);
            switchTab('broker');
        }
    } catch (err) {
        console.error(err);
    }
}

// -------------------------------------------------------------
// 10. Toast System
// -------------------------------------------------------------
let toastTimer = null;
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const msg = document.getElementById('toast-message');
    const icon = document.getElementById('toast-icon');
    if (!toast || !msg) return;

    if (toastTimer) clearTimeout(toastTimer);
    msg.textContent = message;

    if (type === 'warning' || type === 'error') {
        icon.className = 'w-4 h-4 text-rose-500 shrink-0';
    } else {
        icon.className = 'w-4 h-4 text-emerald-500 shrink-0';
    }

    toast.classList.remove('hidden');
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    toastTimer = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(() => toast.classList.add('hidden'), 250);
    }, 4500);
}

// -------------------------------------------------------------
// 11. Creator Studio & Trading Journal (Strategy & Account)
// -------------------------------------------------------------
function switchCreatorTab(tab) {
    const journalView = document.getElementById('creator-view-journal');
    const revenueView = document.getElementById('creator-view-revenue');
    const tabJournalBtn = document.getElementById('creator-tab-journal');
    const tabRevenueBtn = document.getElementById('creator-tab-revenue');

    if (!journalView || !revenueView) return;

    if (tab === 'journal') {
        journalView.classList.remove('hidden');
        revenueView.classList.add('hidden');
        
        if (tabJournalBtn) {
            tabJournalBtn.classList.add('active', 'bg-white', 'text-slate-900', 'shadow-xs');
            tabJournalBtn.classList.remove('text-slate-500');
        }
        if (tabRevenueBtn) {
            tabRevenueBtn.classList.remove('active', 'bg-white', 'text-slate-900', 'shadow-xs');
            tabRevenueBtn.classList.add('text-slate-500');
        }
    } else {
        journalView.classList.add('hidden');
        revenueView.classList.remove('hidden');
        
        if (tabRevenueBtn) {
            tabRevenueBtn.classList.add('active', 'bg-white', 'text-slate-900', 'shadow-xs');
            tabRevenueBtn.classList.remove('text-slate-500');
        }
        if (tabJournalBtn) {
            tabJournalBtn.classList.remove('active', 'bg-white', 'text-slate-900', 'shadow-xs');
            tabJournalBtn.classList.add('text-slate-500');
        }
    }
    if (window.lucide) lucide.createIcons();
}

function switchJournalSubTab(subTab) {
    if (subTab === 'strategy') {
        switchTab('playbook');
        return;
    }
    const accountView = document.getElementById('journal-subview-account');
    const acctSwitcher = document.getElementById('journal-account-switcher-wrap');
    if (accountView) accountView.classList.remove('hidden');
    if (acctSwitcher) acctSwitcher.classList.remove('hidden');
    renderJournalAccountMenu();
    if (window.lucide) lucide.createIcons();
}

const defaultConnectedAccounts = [
    { id: '849201', server: 'FTMO-Server3', label: 'FTMO-Server3 #849201', balance: 104820.00, strategy: 'London Liquidity Sweep', trader: 'Marcus Vance', riskPct: 1.0, type: 'Prop Firm' },
    { id: '510442', server: 'ICMarketsSC-Live04', label: 'ICMarketsSC-Live04 #510442', balance: 25400.00, strategy: 'Gold XAU/USD Breakout', trader: 'Viktor Kael', riskPct: 1.0, type: 'Raw Spread ECN' }
];

let connectedTradingAccounts = JSON.parse(localStorage.getItem('lt_connected_accounts') || 'null') || defaultConnectedAccounts;
let activeJournalAccountId = 'ALL';

function addConnectedTradingAccount(acc) {
    if (!acc || !acc.id) return;
    const exists = connectedTradingAccounts.find(a => a.id === acc.id && a.server === acc.server);
    if (!exists) {
        connectedTradingAccounts.unshift(acc);
        localStorage.setItem('lt_connected_accounts', JSON.stringify(connectedTradingAccounts));
    }
    renderJournalAccountMenu();
}

function toggleJournalAccountMenu(event) {
    if (event) event.stopPropagation();
    const menu = document.getElementById('journal-account-menu');
    if (!menu) return;
    const isHidden = menu.classList.contains('hidden');
    if (isHidden) {
        renderJournalAccountMenu();
        menu.classList.remove('hidden');
    } else {
        menu.classList.add('hidden');
    }
    if (window.lucide) lucide.createIcons();
}

function closeJournalAccountMenu() {
    const menu = document.getElementById('journal-account-menu');
    if (menu) menu.classList.add('hidden');
}

document.addEventListener('click', (e) => {
    const wrap = document.getElementById('journal-account-switcher-wrap');
    if (wrap && !wrap.contains(e.target)) {
        closeJournalAccountMenu();
    }
});

function renderJournalAccountMenu() {
    const list = document.getElementById('journal-account-options');
    const labelEl = document.getElementById('journal-account-label');
    if (labelEl) {
        if (activeJournalAccountId === 'ALL') {
            labelEl.textContent = `All Accounts (${connectedTradingAccounts.length})`;
        } else {
            const current = connectedTradingAccounts.find(a => a.id === activeJournalAccountId);
            labelEl.textContent = current ? current.label : `Account #${activeJournalAccountId}`;
        }
    }
    if (!list) return;

    const totalCap = connectedTradingAccounts.reduce((s, a) => s + (Number(a.balance) || 0), 0);
    const allActive = activeJournalAccountId === 'ALL';

    let html = `
        <button type="button" onclick="selectJournalAccount('ALL')" class="w-full text-left px-3.5 py-2.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${allActive ? 'bg-slate-50/90' : ''}">
            <div class="min-w-0 pr-2">
                <div class="flex items-center space-x-1.5">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                    <span class="text-xs font-bold text-[#1D1D1F] truncate">All Connected Accounts</span>
                </div>
                <span class="text-[10px] text-[#86868B] font-mono block mt-0.5">${connectedTradingAccounts.length} Bridges • $${totalCap.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            ${allActive ? '<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>' : ''}
        </button>
    `;

    html += connectedTradingAccounts.map(acc => {
        const isAct = activeJournalAccountId === acc.id;
        return `
            <button type="button" onclick="selectJournalAccount('${acc.id}')" class="w-full text-left px-3.5 py-2.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${isAct ? 'bg-slate-50/90' : ''}">
                <div class="min-w-0 pr-2">
                    <div class="flex items-center space-x-1.5">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                        <span class="text-xs font-semibold text-[#1D1D1F] truncate">${acc.label}</span>
                    </div>
                    <span class="text-[10px] text-[#86868B] block mt-0.5 truncate">${acc.strategy} • $${Number(acc.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                ${isAct ? '<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>' : ''}
            </button>
        `;
    }).join('');

    list.innerHTML = html;
    if (window.lucide) lucide.createIcons();
}

function selectJournalAccount(accountId) {
    activeJournalAccountId = accountId;
    journalSelectedDay = null;
    const clearBtn = document.getElementById('btn-clear-day-filter');
    if (clearBtn) clearBtn.classList.add('hidden');
    closeJournalAccountMenu();
    renderJournalAccountMenu();
    updateAccountJournalKPIs();
    renderJournalCalendar();
    switchJournalBreakdown(journalBreakdownMode);
    renderJournalTable();
    const acc = connectedTradingAccounts.find(a => a.id === accountId);
    showToast(accountId === 'ALL' ? 'Showing aggregated journal across all connected accounts' : `Switched Account Journal to ${acc ? acc.label : accountId}`);
}

function getAccountScopedTrades() {
    if (activeJournalAccountId === 'ALL') return journalTrades;
    return journalTrades.filter(t => t.accountId === activeJournalAccountId);
}

function updateAccountJournalKPIs() {
    const setEl = (id, text, cls) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = text;
        if (cls) el.className = cls;
    };

    if (activeJournalAccountId === 'ALL') {
        setEl('j-kpi-pnl', '+$32,840.00', 'text-2xl font-bold text-emerald-600 font-mono');
        setEl('j-kpi-return', '+328.4% Return');
        setEl('j-kpi-winrate', '76.2%');
        setEl('j-kpi-wl', '120 Wins / 38 Losses');
        setEl('j-kpi-pf', '3.12');
        setEl('j-kpi-gross', 'Gross +$48.3k / -$15.5k');
        setEl('j-kpi-exp', '+$207.85', 'text-2xl font-bold text-emerald-600 font-mono');
        setEl('j-kpi-rmult', 'Avg +1.84R Multiple');
        setEl('j-kpi-avgwl', '$402 / $142');
        setEl('j-kpi-payoff', '2.83:1 Payoff Ratio', 'text-[11px] text-emerald-600 block mt-1 font-medium');
        setEl('j-kpi-discipline', '94.5%', 'text-2xl font-bold text-emerald-600 font-mono');
        setEl('j-kpi-dd', '-4.2%', 'text-2xl font-bold text-rose-600 font-mono');
        setEl('j-kpi-rec', 'Recovery Factor 7.82');
        setEl('j-kpi-hold', '1h 42m');
        setEl('j-kpi-lots', '142.50 Lots Traded');
        return;
    }

    const trades = getAccountScopedTrades();
    if (trades.length === 0) {
        setEl('j-kpi-pnl', '$0.00', 'text-2xl font-bold text-[#1D1D1F] font-mono');
        setEl('j-kpi-return', '0.0% Return');
        setEl('j-kpi-winrate', '0.0%');
        setEl('j-kpi-wl', '0 Wins / 0 Losses');
        setEl('j-kpi-pf', '—');
        setEl('j-kpi-gross', 'Gross $0 / $0');
        setEl('j-kpi-exp', '$0.00', 'text-2xl font-bold text-[#1D1D1F] font-mono');
        setEl('j-kpi-rmult', 'Avg 0.00R Multiple');
        setEl('j-kpi-avgwl', '$0 / $0');
        setEl('j-kpi-payoff', 'Awaiting First Execution', 'text-[11px] text-[#86868B] block mt-1 font-medium');
        setEl('j-kpi-discipline', '100.0%', 'text-2xl font-bold text-emerald-600 font-mono');
        setEl('j-kpi-dd', '0.0%', 'text-2xl font-bold text-[#1D1D1F] font-mono');
        setEl('j-kpi-rec', 'Recovery Factor —');
        setEl('j-kpi-hold', '—');
        setEl('j-kpi-lots', '0.00 Lots Traded');
        return;
    }

    const wins = trades.filter(t => t.pnl >= 0);
    const losses = trades.filter(t => t.pnl < 0);
    const netPnl = trades.reduce((s, t) => s + t.pnl, 0);
    const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
    const wr = (wins.length / trades.length) * 100;
    const pf = grossLoss > 0 ? (grossWin / grossLoss).toFixed(2) : '∞';
    const exp = netPnl / trades.length;
    const avgWin = wins.length ? grossWin / wins.length : 0;
    const avgLoss = losses.length ? grossLoss / losses.length : 0;
    const payoff = avgLoss > 0 ? (avgWin / avgLoss).toFixed(2) : '∞';
    const totalLots = trades.reduce((s, t) => s + (t.lots || 0), 0);
    const acc = connectedTradingAccounts.find(a => a.id === activeJournalAccountId);
    const baseBal = acc && acc.balance ? acc.balance : 10000;
    const retPct = (netPnl / baseBal) * 100;
    const avgR = trades.reduce((s, t) => s + (parseFloat(t.rMult) || 0), 0) / trades.length;
    const manualCount = trades.filter(t => t.isManual).length;
    const disc = (((trades.length - manualCount * 0.5) / trades.length) * 100).toFixed(1);

    setEl('j-kpi-pnl', `${netPnl >= 0 ? '+' : '-'}$${Math.abs(netPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, `text-2xl font-bold ${netPnl >= 0 ? 'text-emerald-600' : 'text-rose-600'} font-mono`);
    setEl('j-kpi-return', `${retPct >= 0 ? '+' : ''}${retPct.toFixed(1)}% Period Return`);
    setEl('j-kpi-winrate', `${wr.toFixed(1)}%`);
    setEl('j-kpi-wl', `${wins.length} Wins / ${losses.length} Losses`);
    setEl('j-kpi-pf', String(pf));
    setEl('j-kpi-gross', `Gross +$${Math.round(grossWin).toLocaleString()} / -$${Math.round(grossLoss).toLocaleString()}`);
    setEl('j-kpi-exp', `${exp >= 0 ? '+' : '-'}$${Math.abs(exp).toFixed(2)}`, `text-2xl font-bold ${exp >= 0 ? 'text-emerald-600' : 'text-rose-600'} font-mono`);
    setEl('j-kpi-rmult', `Avg ${avgR >= 0 ? '+' : ''}${avgR.toFixed(2)}R Multiple`);
    setEl('j-kpi-avgwl', `$${Math.round(avgWin)} / $${Math.round(avgLoss)}`);
    setEl('j-kpi-payoff', `${payoff}:1 Payoff Ratio`, 'text-[11px] text-emerald-600 block mt-1 font-medium');
    setEl('j-kpi-discipline', `${disc}%`, 'text-2xl font-bold text-emerald-600 font-mono');
    setEl('j-kpi-dd', activeJournalAccountId === '849201' ? '-2.1%' : '-3.4%', 'text-2xl font-bold text-rose-600 font-mono');
    setEl('j-kpi-rec', `Recovery Factor ${activeJournalAccountId === '849201' ? '6.40' : '8.15'}`);
    setEl('j-kpi-hold', activeJournalAccountId === '849201' ? '1h 12m' : '2h 06m');
    setEl('j-kpi-lots', `${totalLots.toFixed(2)} Lots Traded`);
}

let journalSelectedDay = null;
let journalBreakdownMode = 'session';
let inspectedJournalTicket = null;

const journalTrades = [
    { ticket: '984210', accountId: '849201', date: '2026-12-03', day: 3, time: '08:15 UTC', pair: 'EURUSD', strategy: 'London Liquidity Sweep', trader: 'Marcus Vance', isManual: false, side: 'BUY', lots: 1.50, entry: '1.08420', exit: '1.08870', sl: '1.08250', tp: '1.08950', mae: '-4.2p', mfe: '+49.5p', rMult: '+2.50R', pnl: 675.00, duration: '1h 18m', session: 'London', setupTag: 'A+ Liquidity Sweep', rules: ['Asian High Swept', '15m Rejection Close', '1:2.5 Target Hit'], notes: 'Clean sweep of Asian session high during Frankfurt pre-market. 100% rule adherence.' },
    { ticket: '984209', accountId: '510442', date: '2026-12-03', day: 3, time: '14:10 UTC', pair: 'XAUUSD', strategy: 'Gold XAU/USD Breakout', trader: 'Viktor Kael', isManual: false, side: 'BUY', lots: 0.80, entry: '2684.20', exit: '2698.20', sl: '2676.00', tp: '2700.00', mae: '-12.0p', mfe: '+148.0p', rMult: '+2.80R', pnl: 1120.00, duration: '2h 05m', session: 'New York', setupTag: 'A+ Order Block', rules: ['H4 Order Block Pierced', 'Volume > 1.8x', 'Target Liquidity Hit'], notes: 'Strong institutional displacement at NY open.' },
    { ticket: '984201', accountId: '849201', date: '2026-12-03', day: 3, time: '16:45 UTC', pair: 'EURUSD', strategy: 'Manual MT5 Execution', trader: 'Manual Trade', isManual: true, side: 'SELL', lots: 1.00, entry: '1.08910', exit: '1.08730', sl: '1.09060', tp: '1.08700', mae: '-6.5p', mfe: '+19.0p', rMult: '+1.20R', pnl: 180.00, duration: '32m', session: 'New York', setupTag: 'Manual Scalp', rules: ['Placed Directly on MT5', 'Hard SL Respected'], notes: 'Manual NY afternoon scalp placed outside automated bot schedule.' },
    { ticket: '984195', accountId: '849201', date: '2026-12-02', day: 2, time: '07:15 UTC', pair: 'GBPUSD', strategy: 'Asian Range Breakout', trader: 'Kenji Sato', isManual: false, side: 'SELL', lots: 1.00, entry: '1.26500', exit: '1.26090', sl: '1.26650', tp: '1.26050', mae: '-3.1p', mfe: '+43.0p', rMult: '+2.73R', pnl: 410.00, duration: '54m', session: 'London', setupTag: 'Asian Box Break', rules: ['30-Pip Box Defined', '5m Impulsive Break', 'BE at 1:1'], notes: 'Textbook Asian compression break with trailing stop.' },
    { ticket: '984181', accountId: '510442', date: '2026-12-02', day: 2, time: '15:30 UTC', pair: 'USDJPY', strategy: '50 EMA Trend Retest', trader: 'Elena Rostova', isManual: false, side: 'SELL', lots: 1.20, entry: '150.450', exit: '150.620', sl: '150.620', tp: '150.050', mae: '-17.0p', mfe: '+6.0p', rMult: '-1.00R', pnl: -204.00, duration: '38m', session: 'New York', setupTag: 'News Volatility', rules: ['50 EMA Aligned', 'FOMC Spike Stop Out'], notes: 'Stopped out cleanly at hard SL during unexpected USD spike.' },
    { ticket: '984162', accountId: '849201', date: '2026-12-01', day: 1, time: '09:05 UTC', pair: 'EURUSD', strategy: 'London Liquidity Sweep', trader: 'Marcus Vance', isManual: false, side: 'BUY', lots: 1.50, entry: '1.08110', exit: '1.08460', sl: '1.07960', tp: '1.08500', mae: '-2.8p', mfe: '+38.0p', rMult: '+2.33R', pnl: 525.00, duration: '1h 42m', session: 'London', setupTag: 'A+ Liquidity Sweep', rules: ['London Open Sweep', 'FVG Entry', 'Strict Risk 1%'], notes: 'Entered on 15m FVG retest right after London open.' },
    { ticket: '984140', accountId: '849201', date: '2026-11-28', day: 28, time: '02:40 UTC', pair: 'GBPUSD', strategy: 'Manual MT5 Execution', trader: 'Manual Trade', isManual: true, side: 'BUY', lots: 1.00, entry: '1.25800', exit: '1.25680', sl: '1.25680', tp: '1.26100', mae: '-12.0p', mfe: '+8.5p', rMult: '-1.00R', pnl: -120.00, duration: '1h 12m', session: 'Asian', setupTag: 'Manual / Early Entry', rules: ['Placed Directly on MT5', 'Outside Bot Rules'], notes: 'Manual impulse entry before Asian box confirmation.' },
    { ticket: '984122', accountId: '510442', date: '2026-11-27', day: 27, time: '13:45 UTC', pair: 'XAUUSD', strategy: 'Gold XAU/USD Breakout', trader: 'Viktor Kael', isManual: false, side: 'SELL', lots: 0.60, entry: '2672.50', exit: '2658.00', sl: '2679.00', tp: '2655.00', mae: '-5.5p', mfe: '+152.0p', rMult: '+2.23R', pnl: 870.00, duration: '2h 30m', session: 'New York', setupTag: 'A+ Order Block', rules: ['Supply Zone Rejection', '1:2+ R:R', 'Trailing Locked'], notes: 'Clean rejection off daily supply zone.' },
    { ticket: '984105', accountId: '510442', date: '2026-11-26', day: 26, time: '10:20 UTC', pair: 'USDJPY', strategy: '50 EMA Trend Retest', trader: 'Elena Rostova', isManual: false, side: 'BUY', lots: 1.25, entry: '149.820', exit: '150.240', sl: '149.650', tp: '150.300', mae: '-3.0p', mfe: '+44.0p', rMult: '+2.47R', pnl: 350.00, duration: '3h 10m', session: 'London', setupTag: 'EMA Confluence', rules: ['H1 50 EMA Bounce', 'Wick Rejection', '100% Rules'], notes: 'Patient hold through mid-session consolidation.' }
];

const defaultStrategyPlaybooks = {
    london_sweep: {
        meta: 'EURUSD   15m   London Open',
        context: 'During the Asian session (00:00 - 07:00 GMT), liquidity builds up neatly above the Asian High (buy stops) and below the Asian Low (sell stops). As Frankfurt and London open, institutional order flow frequently engineers a false breakout past one side of that range to absorb resting liquidity before reversing into the true London session direction.',
        entry: '1. Mark the exact Asian Session High and Low prior to 07:00 GMT.\n2. Wait for price to pierce above the Asian High (for shorts) or below the Asian Low (for longs) between 07:00 and 09:30 GMT.\n3. Confirm a 15-minute rejection candle that closes decisively back inside the Asian range, leaving a clear liquidity sweep wick.\n4. Confirm alignment with the 50 EMA slope or an unmitigated 15m Fair Value Gap (FVG) before triggering market execution.',
        management: 'Once price is in the trade, monitor structural swing highs and lows on the 15-minute chart. If price creates a strong displacement candle in our favor and leaves behind an opposing order block, shift the protective stop behind the newly formed swing point to eliminate exposure. Never widen the initial stop loss after entry, and close or pause new entries 15 minutes prior to high-impact USD/EUR red-folder news.',
        invalidation: 'Do not trade if the Asian range exceeds 45 pips (already expanded), if price chops sideways through the 50 EMA with no clear sweep wick, or if spreads exceed 1.8 pips during bank holidays.'
    },
    asian_sweep: {
        meta: 'GBPUSD   5m   Frankfurt & London Open',
        context: 'GBPUSD often compresses into a tight 20-35 pip equilibrium box during late Tokyo hours. When European liquidity enters at 07:00 GMT, pent-up order flow breaks out of the compression box with strong directional momentum.',
        entry: '1. Box out the Tokyo consolidation high and low from 01:00 to 06:45 GMT.\n2. Wait for a full 5-minute candle body close cleanly outside the box boundary (no wicks-only fakeouts).\n3. Confirm momentum expansion (candle body at least 1.5x the average of the prior 5 bars) and enter on the immediate retest of the broken box edge.',
        management: 'Trail the protective stop behind each newly confirmed 5-minute higher-low (for longs) or lower-high (for shorts). If price stalls inside a mid-session consolidation for more than 45 minutes without making a new structural high/low, tighten the stop behind the most recent 5m pivot.',
        invalidation: 'Skip the setup if the Tokyo range is wider than 45 pips, if GBP news (BOE / CPI / GDP) is scheduled within 20 minutes, or if the first breakout bar leaves a wick larger than 50% of its total range.'
    },
    ema_scalp: {
        meta: 'USDJPY   1h   London & NY Overlap',
        context: 'USDJPY respects dynamic institutional trend flow along the 1-hour 50 EMA when US yields and Bank of Japan policy expectations create sustained directional trends.',
        entry: '1. Confirm higher-timeframe market structure is making clear Higher Highs / Higher Lows (uptrend) or Lower Highs / Lower Lows (downtrend) on the H4 chart.\n2. Wait for price to pull back into the 1-hour 50 EMA zone.\n3. Enter on a clean 1-hour rejection pinbar or engulfing candle closing in the direction of the primary trend.',
        management: 'Hold the position as long as 1-hour candle bodies remain on the trending side of the 50 EMA. Move the stop behind the prior H1 swing point once a fresh structural break occurs. Close immediately if an H1 candle body closes decisively against the 50 EMA.',
        invalidation: 'Avoid trading when the 50 EMA is completely flat (sideways chop), or immediately ahead of US Non-Farm Payrolls or FOMC rate announcements.'
    },
    gold_break: {
        meta: 'XAUUSD   15m   London Fix & NY Open',
        context: 'Spot Gold (XAUUSD) exhibits sharp institutional displacement around the London AM fix and New York COMEX open (13:30 GMT), frequently targeting resting liquidity pools and filling Fair Value Gaps left behind by central bank order flow.',
        entry: '1. Identify the nearest unmitigated H4/H1 Order Block or consolidation band.\n2. Wait for a 15-minute displacement candle with volume > 1.8x the 20-bar average to pierce and close beyond the boundary.\n3. Enter on the pullback into the 15-minute Fair Value Gap created by the displacement candle.',
        management: 'Keep the stop anchored behind the origin of the displacement leg. As soon as Gold prints a second impulse leg in the trade direction, trail the stop beneath the mid-point of the new Fair Value Gap. Never hold unhedged through CPI or FOMC releases.',
        invalidation: 'No trade if Gold has already moved more than 1.5x its Average Daily Range (ADR) before NY open, or if price immediately wicks back inside the broken consolidation on the very next 15m bar.'
    }
};

let strategyPlaybooks = JSON.parse(localStorage.getItem('lt_strategy_playbooks') || 'null') || defaultStrategyPlaybooks;

function loadStrategyPlaybook(key) {
    const pb = strategyPlaybooks[key] || defaultStrategyPlaybooks.london_sweep;
    const sel = document.getElementById('sj-strategy-select');
    if (sel && sel.value !== key) sel.value = key;
    const meta = document.getElementById('sj-meta-label');
    if (meta) meta.textContent = pb.meta;
    const ctx = document.getElementById('sj-context');
    if (ctx) ctx.value = pb.context;
    const ent = document.getElementById('sj-entry');
    if (ent) ent.value = pb.entry;
    const mgmt = document.getElementById('sj-management');
    if (mgmt) mgmt.value = pb.management;
    const inv = document.getElementById('sj-invalidation');
    if (inv) inv.value = pb.invalidation;
}

function togglePlaybookEdit(section) {
    const field = document.getElementById(`sj-${section}`);
    const btn = document.getElementById(`btn-edit-sj-${section}`);
    if (!field) return;
    const isReadonly = field.hasAttribute('readonly');
    if (isReadonly) {
        field.removeAttribute('readonly');
        field.focus();
        if (btn) btn.className = 'p-1.5 text-emerald-600 transition-colors cursor-pointer';
    } else {
        field.setAttribute('readonly', 'true');
        if (btn) btn.className = 'p-1.5 text-[#86868B] hover:text-[#1D1D1F] transition-colors cursor-pointer';
    }
}

function saveStrategyPlaybook() {
    const key = document.getElementById('sj-strategy-select')?.value || 'london_sweep';
    if (!strategyPlaybooks[key]) strategyPlaybooks[key] = { ...defaultStrategyPlaybooks.london_sweep };
    strategyPlaybooks[key].context = document.getElementById('sj-context')?.value || '';
    strategyPlaybooks[key].entry = document.getElementById('sj-entry')?.value || '';
    strategyPlaybooks[key].management = document.getElementById('sj-management')?.value || '';
    strategyPlaybooks[key].invalidation = document.getElementById('sj-invalidation')?.value || '';
    ['context', 'entry', 'management', 'invalidation'].forEach(s => {
        const f = document.getElementById(`sj-${s}`);
        const b = document.getElementById(`btn-edit-sj-${s}`);
        if (f) f.setAttribute('readonly', 'true');
        if (b) b.className = 'p-1.5 text-[#86868B] hover:text-[#1D1D1F] transition-colors cursor-pointer';
    });
    localStorage.setItem('lt_strategy_playbooks', JSON.stringify(strategyPlaybooks));
    showToast('Strategy Journal playbook saved!');
}

function initJournalAnalytics() {
    loadStrategyPlaybook(document.getElementById('sj-strategy-select')?.value || 'london_sweep');
    renderJournalAccountMenu();
    updateAccountJournalKPIs();
    renderJournalCalendar();
    switchJournalBreakdown(journalBreakdownMode);
    renderJournalTable();
}

function renderJournalCalendar() {
    const cal = document.getElementById('journal-pnl-calendar');
    if (!cal) return;

    // Dec 2026 starts on Tuesday (offset 1 from Mon)
    const dailyMap = {};
    getAccountScopedTrades().forEach(t => {
        if (t.date.startsWith('2026-12-')) {
            if (!dailyMap[t.day]) dailyMap[t.day] = { pnl: 0, count: 0 };
            dailyMap[t.day].pnl += t.pnl;
            dailyMap[t.day].count += 1;
        }
    });

    let cells = '<div></div>'; // Mon blank before Dec 1 (Tue)
    for (let d = 1; d <= 31; d++) {
        const info = dailyMap[d];
        const isSelected = journalSelectedDay === d;
        let bgClass = 'bg-slate-50/70 border-slate-100 text-[#86868B]';
        let pnlHtml = '';
        if (info) {
            if (info.pnl >= 0) {
                bgClass = 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer';
                pnlHtml = `<span class="block font-mono font-bold text-[10px]">+$${Math.round(info.pnl)}</span><span class="block text-[9px] text-emerald-600/80">${info.count}t</span>`;
            } else {
                bgClass = 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 cursor-pointer';
                pnlHtml = `<span class="block font-mono font-bold text-[10px]">-$${Math.abs(Math.round(info.pnl))}</span><span class="block text-[9px] text-rose-600/80">${info.count}t</span>`;
            }
        }
        const ring = isSelected ? 'ring-2 ring-[#1D1D1F]' : '';
        cells += `
            <div onclick="${info ? `filterJournalByDay(${d})` : ''}" class="min-h-[46px] rounded-xl border p-1.5 flex flex-col justify-between transition-all relative ${bgClass} ${ring}">
                <div class="flex items-center justify-between">
                    <span class="text-[10px] font-mono font-semibold">${d}</span>
                    ${info ? `<button type="button" onclick="event.stopPropagation(); openSignatureCardForDay(${d})" class="w-4 h-4 rounded bg-white/80 hover:bg-[#16A34A] text-emerald-700 hover:text-white border border-emerald-300/80 flex items-center justify-center transition-colors cursor-pointer" title="Create Signature Trade Card"><i data-lucide="share-2" class="w-2.5 h-2.5"></i></button>` : ''}
                </div>
                <div>${pnlHtml}</div>
            </div>
        `;
    }
    cal.innerHTML = cells;
    if (window.lucide) lucide.createIcons();
}

function filterJournalByDay(day) {
    journalSelectedDay = day;
    const clearBtn = document.getElementById('btn-clear-day-filter');
    if (clearBtn) {
        if (day !== null) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }
    renderJournalCalendar();
    renderJournalTable();
}

function switchJournalBreakdown(mode) {
    journalBreakdownMode = mode;
    ['session', 'pair', 'day', 'setup'].forEach(m => {
        const btn = document.getElementById(`jb-tab-${m}`);
        if (btn) {
            if (m === mode) {
                btn.className = 'font-semibold text-[#1D1D1F] border-b-2 border-[#1D1D1F] pb-0.5 cursor-pointer';
            } else {
                btn.className = 'text-[#86868B] hover:text-[#1D1D1F] pb-0.5 cursor-pointer';
            }
        }
    });

    const dataMap = {
        session: [
            { label: 'London Session', wr: '79%', pnl: '+$18,420', pct: 82, positive: true },
            { label: 'New York Session', wr: '74%', pnl: '+$9,850', pct: 64, positive: true },
            { label: 'Asian Session', wr: '71%', pnl: '+$4,570', pct: 42, positive: true }
        ],
        pair: [
            { label: 'XAUUSD (Gold)', wr: '78%', pnl: '+$14,920', pct: 86, positive: true },
            { label: 'EURUSD', wr: '80%', pnl: '+$10,410', pct: 72, positive: true },
            { label: 'GBPUSD', wr: '73%', pnl: '+$5,120', pct: 48, positive: true },
            { label: 'USDJPY', wr: '68%', pnl: '+$2,390', pct: 32, positive: true }
        ],
        day: [
            { label: 'Tuesday', wr: '81%', pnl: '+$9,840', pct: 85, positive: true },
            { label: 'Wednesday', wr: '79%', pnl: '+$8,620', pct: 76, positive: true },
            { label: 'Thursday', wr: '75%', pnl: '+$7,410', pct: 65, positive: true },
            { label: 'Monday', wr: '72%', pnl: '+$4,920', pct: 48, positive: true },
            { label: 'Friday', wr: '66%', pnl: '+$2,050', pct: 28, positive: true }
        ],
        setup: [
            { label: 'A+ Liquidity Sweep', wr: '84%', pnl: '+$16,200', pct: 88, positive: true },
            { label: 'A+ Order Block', wr: '77%', pnl: '+$12,450', pct: 74, positive: true },
            { label: 'Asian Box Break', wr: '73%', pnl: '+$5,310', pct: 46, positive: true },
            { label: 'Early / FOMO Entry', wr: '28%', pnl: '-$1,120', pct: 22, positive: false }
        ]
    };

    const container = document.getElementById('journal-breakdown-content');
    if (!container) return;
    const rows = dataMap[mode] || dataMap.session;
    container.innerHTML = rows.map(r => `
        <div>
            <div class="flex items-center justify-between mb-1">
                <span class="font-semibold text-[#1D1D1F]">${r.label}</span>
                <div class="flex items-center space-x-3 font-mono text-[11px]">
                    <span class="text-[#86868B]">${r.wr} WR</span>
                    <span class="${r.positive ? 'text-emerald-600' : 'text-rose-600'} font-bold">${r.pnl}</span>
                </div>
            </div>
            <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full ${r.positive ? 'bg-emerald-500' : 'bg-rose-500'} rounded-full" style="width: ${r.pct}%"></div>
            </div>
        </div>
    `).join('');
}

function renderJournalTable() {
    const tbody = document.getElementById('journal-trades-tbody');
    if (!tbody) return;

    const stratFilter = document.getElementById('filter-strategy-journal')?.value || 'ALL';
    const pairFilter = document.getElementById('filter-journal-pair')?.value || 'ALL';
    const outcomeFilter = document.getElementById('filter-journal-outcome')?.value || 'ALL';
    const sessionFilter = document.getElementById('filter-journal-session')?.value || 'ALL';
    const execFilter = document.getElementById('filter-journal-exec')?.value || 'ALL';
    const searchVal = (document.getElementById('filter-journal-search')?.value || '').trim().toLowerCase();

    const filtered = getAccountScopedTrades().filter(t => {
        if (stratFilter !== 'ALL' && t.strategy !== stratFilter) return false;
        if (pairFilter !== 'ALL' && t.pair !== pairFilter) return false;
        if (outcomeFilter === 'WIN' && t.pnl < 0) return false;
        if (outcomeFilter === 'LOSS' && t.pnl >= 0) return false;
        if (sessionFilter !== 'ALL' && t.session !== sessionFilter) return false;
        if (execFilter === 'BOT' && t.isManual) return false;
        if (execFilter === 'MANUAL' && !t.isManual) return false;
        if (journalSelectedDay !== null && t.day !== journalSelectedDay) return false;
        if (searchVal) {
            const hay = `${t.ticket} ${t.pair} ${t.strategy} ${t.trader} ${t.setupTag} ${t.notes}`.toLowerCase();
            if (!hay.includes(searchVal)) return false;
        }
        return true;
    });

    const countEl = document.getElementById('journal-row-count');
    if (countEl) countEl.textContent = `Showing ${filtered.length} trades   Click a row to inspect`;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" class="py-8 text-center text-[#86868B] text-xs">No journal trades match the selected filters.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(t => {
        const isWin = t.pnl >= 0;
        const pnlStr = isWin ? `+$${t.pnl.toFixed(2)}` : `-$${Math.abs(t.pnl).toFixed(2)}`;
        const rowStyle = t.isManual
            ? 'bg-slate-100/80 hover:bg-slate-200/60 border-l-4 border-l-[#1D1D1F]'
            : 'hover:bg-slate-50/90 border-l-4 border-l-emerald-500';
        const traderBadge = t.isManual
            ? `<span class="inline-block px-2 py-0.5 rounded bg-[#1D1D1F] text-white text-[10px] font-bold">Manual Trade</span><span class="block text-[10px] text-[#6E6E73] mt-0.5">Self-Executed on MT5</span>`
            : `<span class="font-semibold text-[#1D1D1F] block">${t.trader}</span><span class="text-[10px] text-[#86868B]">${t.strategy}</span>`;
        return `
            <tr onclick="inspectJournalTrade('${t.ticket}')" class="${rowStyle} cursor-pointer transition-colors">
                <td class="py-3 px-4 font-mono text-[11px] text-[#6E6E73] whitespace-nowrap">${t.date} <span class="text-[#86868B]">${t.time}</span></td>
                <td class="py-3 px-3 font-mono font-bold text-[#1D1D1F]">${t.pair}</td>
                <td class="py-3 px-3">${traderBadge}</td>
                <td class="py-3 px-3 font-mono font-bold ${t.side === 'BUY' ? 'text-emerald-600' : 'text-rose-600'}">${t.side}</td>
                <td class="py-3 px-3 font-mono text-[#1D1D1F]">${t.lots.toFixed(2)}</td>
                <td class="py-3 px-3 font-mono text-[11px] text-[#6E6E73] whitespace-nowrap">${t.entry} &rarr; ${t.exit}</td>
                <td class="py-3 px-3 font-mono text-[11px] whitespace-nowrap"><span class="text-rose-500">${t.mae}</span> / <span class="text-emerald-600">${t.mfe}</span></td>
                <td class="py-3 px-3 font-mono font-bold ${isWin ? 'text-emerald-600' : 'text-rose-600'}">${t.rMult}</td>
                <td class="py-3 px-3 font-mono font-bold ${isWin ? 'text-emerald-600' : 'text-rose-600'}">${pnlStr}</td>
                <td class="py-3 px-4 text-[11px] font-medium text-[#1D1D1F] whitespace-nowrap">
                    <div class="flex items-center justify-between gap-2">
                        <span>${t.setupTag}</span>
                        <button type="button" onclick="event.stopPropagation(); openSignatureCardForJournal('${t.ticket}')" class="p-1 rounded-md bg-emerald-50 hover:bg-[#16A34A] text-emerald-700 hover:text-white border border-emerald-200 transition-colors cursor-pointer" title="Create Signature Social Card">
                            <i data-lucide="share-2" class="w-3 h-3"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function inspectJournalTrade(ticket) {
    const t = journalTrades.find(x => x.ticket === ticket);
    if (!t) return;
    inspectedJournalTicket = ticket;
    const panel = document.getElementById('journal-trade-inspector');
    if (panel) panel.classList.remove('hidden');

    const isWin = t.pnl >= 0;
    const pnlStr = isWin ? `+$${t.pnl.toFixed(2)}` : `-$${Math.abs(t.pnl).toFixed(2)}`;
    document.getElementById('ji-title').textContent = `${t.pair} ${t.side} — Ticket #${t.ticket}`;
    const pnlEl = document.getElementById('ji-pnl');
    pnlEl.textContent = `${pnlStr} (${t.rMult})`;
    pnlEl.className = `text-sm font-bold font-mono ${isWin ? 'text-emerald-600' : 'text-rose-600'}`;
    document.getElementById('ji-meta').textContent = `${t.trader}   ${t.strategy}   ${t.date} ${t.time}   ${t.session} Session`;
    document.getElementById('ji-entry').textContent = t.entry;
    document.getElementById('ji-exit').textContent = t.exit;
    document.getElementById('ji-sltp').textContent = `${t.sl} / ${t.tp}`;
    document.getElementById('ji-maemfe').textContent = `${t.mae} / ${t.mfe}`;
    document.getElementById('ji-duration').textContent = t.duration;
    document.getElementById('ji-rules').innerHTML = t.rules.map(r =>
        `<span class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">${r}</span>`
    ).join('');
    document.getElementById('ji-notes-input').value = t.notes || '';
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function saveJournalTradeNote() {
    if (!inspectedJournalTicket) return;
    const t = journalTrades.find(x => x.ticket === inspectedJournalTicket);
    if (!t) return;
    t.notes = document.getElementById('ji-notes-input')?.value || '';
    showToast(`Saved review notes for Ticket #${t.ticket}`);
}

function exportJournalCSV() {
    const headers = ['Account', 'Ticket', 'Date', 'Time', 'Pair', 'Trader', 'Strategy', 'Side', 'Lots', 'Entry', 'Exit', 'MAE', 'MFE', 'R_Multiple', 'PnL', 'Session', 'Setup', 'Notes'];
    const scopedTrades = getAccountScopedTrades();
    const rows = scopedTrades.map(t => [
        t.accountId || '849201', t.ticket, t.date, t.time, t.pair, t.trader, t.strategy, t.side, t.lots, t.entry, t.exit, t.mae, t.mfe, t.rMult, t.pnl, t.session, t.setupTag, `"${(t.notes || '').replace(/"/g, '""')}"`
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeJournalAccountId === 'ALL' ? 'litmustrend_all_accounts_journal.csv' : `litmustrend_account_${activeJournalAccountId}_journal.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported trading journal CSV');
}

function filterStrategyJournal() {
    renderJournalTable();
}

function openNewJournalModal() {
    const modal = document.getElementById('modal-new-journal-entry');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
    if (window.lucide) lucide.createIcons();
}

function closeNewJournalModal() {
    const modal = document.getElementById('modal-new-journal-entry');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function submitJournalEntry(event) {
    if (event) event.preventDefault();
    const stratName = document.getElementById('nje-strategy')?.value || 'London Liquidity Sweep';
    const instrument = document.getElementById('nje-instrument')?.value || 'EURUSD';
    const pnlRaw = document.getElementById('nje-pnl')?.value || '+$420.00';
    const numericPnl = parseFloat(pnlRaw.replace(/[^0-9.-]/g, '')) || 420;
    const traderMap = {
        'London Liquidity Sweep': 'Marcus Vance',
        'Gold XAU/USD Breakout': 'Viktor Kael',
        'Asian Range Breakout': 'Kenji Sato',
        '50 EMA Trend Retest': 'Elena Rostova'
    };
    journalTrades.unshift({
        ticket: String(Math.floor(984300 + Math.random() * 900)),
        date: '2026-12-04',
        day: 4,
        time: '09:00 UTC',
        pair: instrument,
        strategy: stratName,
        trader: traderMap[stratName] || 'Marcus Vance',
        side: numericPnl >= 0 ? 'BUY' : 'SELL',
        lots: 1.00,
        entry: '1.08500',
        exit: '1.08900',
        sl: '1.08350',
        tp: '1.08950',
        mae: '-3.0p',
        mfe: '+42.0p',
        rMult: numericPnl >= 0 ? '+2.10R' : '-1.00R',
        pnl: numericPnl,
        duration: '1h 10m',
        session: 'London',
        setupTag: 'Manual Entry',
        rules: ['Verified Journal Entry'],
        notes: 'Logged manually via New Journal Entry.'
    });
    renderJournalCalendar();
    renderJournalTable();
    showToast(`Journal entry logged: ${stratName} (${instrument}) ${pnlRaw}`, 'success');
    closeNewJournalModal();
}

// =========================================================================
// STRATEGY PERFORMANCE (ALPHA ATTRIBUTION & EQUITY CURVE)
// =========================================================================
let activePerfTimeframe = '30D';
let activePerfStrategy = 'ALL';

const strategyPerformanceData = [
    {
        key: 'london_sweep',
        name: 'London Liquidity Sweep',
        trader: 'Marcus Vance',
        initials: 'MV',
        pairTf: 'EURUSD • 15m',
        trades: 52,
        wins: 42,
        losses: 10,
        winRate: 80.8,
        pf: 3.64,
        expectancyR: '+1.92R',
        maxDD: -2.4,
        sharpe: 3.18,
        sortino: 4.35,
        pnl: 14210.00,
        compliance: 99.2,
        curve: [0, 1200, 2100, 1950, 3400, 4800, 5600, 6900, 8100, 7850, 9600, 11200, 12450, 14210]
    },
    {
        key: 'gold_break',
        name: 'Gold XAU/USD Breakout',
        trader: 'Viktor Kael',
        initials: 'VK',
        pairTf: 'XAUUSD • 15m',
        trades: 38,
        wins: 29,
        losses: 9,
        winRate: 76.3,
        pf: 3.21,
        expectancyR: '+1.85R',
        maxDD: -3.8,
        sharpe: 2.79,
        sortino: 3.82,
        pnl: 10480.00,
        compliance: 98.4,
        curve: [0, 850, 1600, 2900, 2500, 3900, 5200, 4950, 6600, 7900, 8800, 9400, 10480]
    },
    {
        key: 'asian_sweep',
        name: 'Asian Range Breakout',
        trader: 'Kenji Sato',
        initials: 'KS',
        pairTf: 'GBPUSD • 5m',
        trades: 41,
        wins: 30,
        losses: 11,
        winRate: 73.2,
        pf: 2.68,
        expectancyR: '+1.48R',
        maxDD: -3.1,
        sharpe: 2.54,
        sortino: 3.41,
        pnl: 5340.00,
        compliance: 98.9,
        curve: [0, 420, 900, 1450, 1200, 2050, 2700, 3100, 3650, 4100, 4600, 4980, 5340]
    },
    {
        key: 'ema_scalp',
        name: '50 EMA Trend Retest',
        trader: 'Elena Rostova',
        initials: 'ER',
        pairTf: 'USDJPY • 1h',
        trades: 25,
        wins: 18,
        losses: 7,
        winRate: 72.0,
        pf: 2.34,
        expectancyR: '+1.31R',
        maxDD: -2.9,
        sharpe: 2.28,
        sortino: 3.05,
        pnl: 2810.00,
        compliance: 98.0,
        curve: [0, 280, 610, 490, 980, 1340, 1620, 1510, 1990, 2260, 2540, 2810]
    }
];

function getPerfTimeframeMultiplier() {
    if (activePerfTimeframe === '1D') return 0.06;
    if (activePerfTimeframe === '7D') return 0.28;
    if (activePerfTimeframe === '14D') return 0.52;
    if (activePerfTimeframe === '30D') return 1.0;
    if (activePerfTimeframe === '90D') return 2.65;
    if (activePerfTimeframe === '1Y') return 5.8;
    return 7.4;
}

function setPerfTimeframe(tf) {
    activePerfTimeframe = tf;
    const sel = document.getElementById('perf-timeframe-filter');
    if (sel && sel.value !== tf) sel.value = tf;
    initStrategyPerformance();
}

function selectPerfStrategy(key) {
    activePerfStrategy = key;
    const sel = document.getElementById('perf-strategy-filter');
    if (sel && sel.value !== key) sel.value = key;
    initStrategyPerformance();
}

function openStrategyPlaybookFromPerf(key) {
    switchTab('playbook');
    if (typeof loadStrategyPlaybook === 'function') {
        loadStrategyPlaybook(key);
    }
}

function initStrategyPerformance() {
    const mult = getPerfTimeframeMultiplier();
    const scoped = activePerfStrategy === 'ALL'
        ? strategyPerformanceData
        : strategyPerformanceData.filter(s => s.key === activePerfStrategy);

    const totalPnl = scoped.reduce((s, x) => s + x.pnl * mult, 0);
    const totalTrades = Math.max(1, Math.round(scoped.reduce((s, x) => s + x.trades * mult, 0)));
    const totalWins = Math.round(scoped.reduce((s, x) => s + x.wins * mult, 0));
    const totalLosses = Math.max(0, totalTrades - totalWins);
    const avgWr = (totalWins / totalTrades) * 100;
    const avgPf = scoped.reduce((s, x) => s + x.pf, 0) / scoped.length;
    const avgExpR = scoped.reduce((s, x) => s + (parseFloat(x.expectancyR) || 0), 0) / scoped.length;
    const expPerTrade = totalPnl / totalTrades;
    const worstDd = Math.min(...scoped.map(x => x.maxDD));
    const avgComp = scoped.reduce((s, x) => s + x.compliance, 0) / scoped.length;
    const topStrat = [...scoped].sort((a, b) => b.pnl - a.pnl)[0];

    const setTxt = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
    };

    setTxt('perf-kpi-pnl', `+$${totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
    setTxt('perf-kpi-pnl-sub', activePerfStrategy === 'ALL' ? `Top: ${topStrat.trader} (+$${Math.round(topStrat.pnl * mult).toLocaleString()})` : `${topStrat.trader} • ${topStrat.pairTf}`);
    setTxt('perf-kpi-wr', `${avgWr.toFixed(1)}%`);
    setTxt('perf-kpi-wr-sub', `${totalWins} Wins / ${totalLosses} Losses`);
    setTxt('perf-kpi-pf', avgPf.toFixed(2));
    setTxt('perf-kpi-pf-sub', `Avg +${avgExpR.toFixed(2)}R • +$${Math.round(expPerTrade).toLocaleString()}/trade`);
    setTxt('perf-kpi-dd', `${worstDd.toFixed(1)}%`);
    setTxt('perf-kpi-dd-sub', `${avgComp.toFixed(1)}% Rule Compliance`);

    const tfLabels = { '1D': '1-Day', '7D': '7-Day', '14D': '2-Week', '30D': '30-Day', '90D': '90-Day', '1Y': '1-Year', 'ALL': 'All-Time' };
    const tfLabel = tfLabels[activePerfTimeframe] || activePerfTimeframe;
    setTxt('perf-chart-title', activePerfStrategy === 'ALL' ? 'Cumulative Alpha Curve' : `${topStrat.name} — Equity Curve`);
    setTxt('perf-chart-subtitle', `${tfLabel} verified bot execution growth curve`);
    setTxt('perf-chart-badge', `+${((totalPnl / 10000) * 100).toFixed(1)}% ROI`);
    setTxt('perf-table-count', `${scoped.length} ${scoped.length === 1 ? 'Strategy' : 'Strategies'}`);

    // Leaderboard
    const lb = document.getElementById('perf-leaderboard-list');
    if (lb) {
        lb.innerHTML = strategyPerformanceData.map((s, idx) => {
            const isSelected = activePerfStrategy === s.key;
            const scaledPnl = Math.round(s.pnl * mult);
            return `
                <button type="button" onclick="selectPerfStrategy('${isSelected ? 'ALL' : s.key}')" class="w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${isSelected ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50/60 border-black/[0.04] hover:border-black/[0.12]'}">
                    <div class="flex items-center space-x-2.5 min-w-0">
                        <span class="w-6 h-6 rounded-full bg-[#1D1D1F] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">${s.initials}</span>
                        <div class="min-w-0">
                            <span class="text-xs font-bold text-[#1D1D1F] block truncate">${idx + 1}. ${s.trader}</span>
                            <span class="text-[10px] text-[#86868B] block truncate">${s.name}</span>
                        </div>
                    </div>
                    <div class="text-right flex-shrink-0 pl-2">
                        <span class="text-xs font-mono font-bold text-emerald-600 block">+$${scaledPnl.toLocaleString()}</span>
                        <span class="text-[10px] font-mono text-[#86868B]">${s.winRate}% WR</span>
                    </div>
                </button>
            `;
        }).join('');
    }

    // Attribution Table
    const tbody = document.getElementById('perf-strategy-tbody');
    if (tbody) {
        tbody.innerHTML = scoped.map(s => {
            const scaledPnl = s.pnl * mult;
            const scaledTrades = Math.max(1, Math.round(s.trades * mult));
            return `
                <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="py-3.5 px-5">
                        <div class="flex items-center space-x-2.5">
                            <span class="w-7 h-7 rounded-full bg-emerald-500/15 text-emerald-700 border border-emerald-500/25 text-[10px] font-bold flex items-center justify-center flex-shrink-0">${s.initials}</span>
                            <div>
                                <span class="font-bold text-[#1D1D1F] block">${s.name}</span>
                                <span class="text-[10px] text-[#86868B]">${s.trader}</span>
                            </div>
                        </div>
                    </td>
                    <td class="py-3.5 px-3 font-mono text-[11px] text-[#6E6E73]">${s.pairTf}</td>
                    <td class="py-3.5 px-3 font-mono font-semibold text-[#1D1D1F]">${scaledTrades}</td>
                    <td class="py-3.5 px-3 font-mono font-semibold text-[#1D1D1F]">${s.winRate.toFixed(1)}%</td>
                    <td class="py-3.5 px-3 font-mono font-semibold text-[#1D1D1F]">${s.pf.toFixed(2)}</td>
                    <td class="py-3.5 px-3 font-mono font-bold text-emerald-600">${s.expectancyR}</td>
                    <td class="py-3.5 px-3 font-mono font-semibold text-rose-600">${s.maxDD.toFixed(1)}%</td>
                    <td class="py-3.5 px-3 font-mono font-semibold text-[#1D1D1F]">${s.sharpe.toFixed(2)}</td>
                    <td class="py-3.5 px-3 font-mono font-bold text-emerald-600">+$${scaledPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td class="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                        <button type="button" onclick="openStrategyPlaybookFromPerf('${s.key}')" class="px-2.5 py-1 rounded-lg border border-black/[0.08] text-[11px] font-semibold text-[#1D1D1F] hover:bg-slate-100 transition-colors cursor-pointer">Playbook</button>
                        <button type="button" onclick="chatWithTrader('${s.key}')" class="px-2.5 py-1 rounded-lg bg-[#1D1D1F] text-white text-[11px] font-semibold hover:bg-emerald-600 transition-colors cursor-pointer">Chat</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Draw Equity Curve
    const points = activePerfStrategy === 'ALL'
        ? strategyPerformanceData[0].curve.map((_, i) => strategyPerformanceData.reduce((sum, s) => sum + ((s.curve[Math.min(i, s.curve.length - 1)] || 0) * mult), 0))
        : topStrat.curve.map(v => v * mult);
    renderPerfEquityCanvas(points);
}

function renderPerfEquityCanvas(points) {
    const canvas = document.getElementById('perf-equity-canvas');
    if (!canvas || !points || points.length < 2) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(300, rect.width || 600);
    const height = Math.max(200, rect.height || 240);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const padL = 56, padR = 16, padT = 16, padB = 26;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const minVal = Math.min(...points, 0);
    const maxVal = Math.max(...points, 100);
    const range = Math.max(1, maxVal - minVal);

    // Grid lines
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#86868B';
    for (let i = 0; i <= 4; i++) {
        const y = padT + (plotH * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(width - padR, y);
        ctx.stroke();
        const val = maxVal - (range * i) / 4;
        ctx.fillText(`+$${Math.round(val).toLocaleString()}`, 4, y + 3);
    }

    const coords = points.map((v, idx) => ({
        x: padL + (idx / (points.length - 1)) * plotW,
        y: padT + plotH - ((v - minVal) / range) * plotH
    }));

    // Gradient fill
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.00)');
    ctx.beginPath();
    ctx.moveTo(coords[0].x, padT + plotH);
    coords.forEach(c => ctx.lineTo(c.x, c.y));
    ctx.lineTo(coords[coords.length - 1].x, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    coords.forEach((c, idx) => (idx === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // End dot
    const last = coords[coords.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#10B981';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// =========================================================================
// LIVING 3D STRATEGY MANAGER AVATARS (UPGRADES, WRETCHED STATE & GAMES)
// =========================================================================
const AVATAR_PORTRAIT_CATALOG = [
    { id: 'marcus', label: 'Marcus', src: '/static/img/avatars/marcus_vance.jpg', title: 'London Quant' },
    { id: 'kenji', label: 'Kenji', src: '/static/img/avatars/kenji_sato.jpg', title: 'Tokyo Algo' },
    { id: 'elena', label: 'Elena', src: '/static/img/avatars/elena_rostova.jpg', title: 'Macro Trend' },
    { id: 'viktor', label: 'Viktor', src: '/static/img/avatars/viktor_kael.jpg', title: 'Gold Tactician' },
    { id: 'aria', label: 'Aria', src: '/static/img/avatars/aria_chen.jpg', title: 'FX Scalper' },
    { id: 'dante', label: 'Dante', src: '/static/img/avatars/dante_cole.jpg', title: 'NY Killzone' }
];

const AVATAR_COSTUMES = {
    emerald: { id: 'emerald', name: 'Emerald Varsity', ring: 'from-emerald-400 via-teal-300 to-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.38)]', glow: 'bg-emerald-500/20', headerRing: 'from-emerald-400 to-teal-300 shadow-[0_0_14px_rgba(16,185,129,0.45)]' },
    gold: { id: 'gold', name: 'Gold Prestige', ring: 'from-amber-400 via-yellow-300 to-amber-500 shadow-[0_0_42px_rgba(251,191,36,0.45)]', glow: 'bg-amber-500/20', headerRing: 'from-amber-400 to-yellow-300 shadow-[0_0_16px_rgba(251,191,36,0.5)]' },
    cyber: { id: 'cyber', name: 'Cyber Cyan', ring: 'from-cyan-400 via-sky-300 to-blue-500 shadow-[0_0_40px_rgba(34,211,238,0.40)]', glow: 'bg-cyan-500/20', headerRing: 'from-cyan-400 to-blue-400 shadow-[0_0_14px_rgba(34,211,238,0.45)]' },
    royal: { id: 'royal', name: 'Royal Violet', ring: 'from-purple-400 via-fuchsia-400 to-indigo-500 shadow-[0_0_40px_rgba(168,85,247,0.40)]', glow: 'bg-purple-500/20', headerRing: 'from-purple-400 to-indigo-400 shadow-[0_0_14px_rgba(168,85,247,0.45)]' },
    obsidian: { id: 'obsidian', name: 'Obsidian Stealth', ring: 'from-slate-300 via-slate-500 to-slate-700 shadow-[0_0_32px_rgba(148,163,184,0.28)]', glow: 'bg-slate-400/15', headerRing: 'from-slate-300 to-slate-500 shadow-[0_0_12px_rgba(148,163,184,0.35)]' }
};

const defaultStrategyAvatars = [
    {
        key: 'london_sweep',
        name: 'Marcus Vance',
        initials: 'MV',
        role: 'London Session Specialist',
        traitWord: 'Stoic',
        wretchedWord: 'Anxious',
        strategy: 'London Liquidity Sweep',
        pair: 'EURUSD',
        tf: '15',
        account: 'FTMO-Server3 #849201',
        img: '/static/img/avatars/marcus_vance.jpg',
        fullImg: '/static/img/avatars/marcus_full.png',
        costume: 'emerald',
        attitude: 'Composed, grounded, and quietly confident',
        characteristics: 'Calm, introverted early-riser who skips loud parties to read philosophy and hit the dance studio.',
        hobby: 'Freestyle Dancing — breaks into a victory dance after every winning trade',
        hobbyType: 'dance',
        celebrationMsg: 'Marcus Vance hits a celebratory freestyle two-step after locking in profits!',
        likes: 'Morning espresso, reading books, clean music beats, quiet mornings',
        dislikes: 'Loud parties, impulsive drama, messy rooms, rushing decisions',
        level: 7,
        xp: 740,
        morale: 92,
        sharpness: 88,
        discipline: 96,
        pnl: 14210.00,
        streak: 4,
        rules: 'Sweep Asian High/Low between 07:00-09:30 GMT, confirm 15m rejection close + FVG.',
        quote: 'London liquidity is clean today. Staying patient for the 15m sweep.'
    },
    {
        key: 'asian_sweep',
        name: 'Kenji Sato',
        initials: 'KS',
        role: 'Tokyo Volatility Trader',
        traitWord: 'Restless',
        wretchedWord: 'Anxious',
        strategy: 'Asian Range Breakout',
        pair: 'GBPUSD',
        tf: '5',
        account: 'FTMO-Server3 #849201',
        img: '/static/img/avatars/kenji_sato.jpg',
        fullImg: '/static/img/avatars/kenji_full.png',
        costume: 'cyber',
        attitude: 'Playful, witty, and laser-focused',
        characteristics: 'Night-owl gamer and minimalist who loves lo-fi beats, speedruns, and sketching Tokyo skylines.',
        hobby: 'Singing & Lo-Fi Beatboxing — sings a victory hook whenever a trade hits target',
        hobbyType: 'sing',
        celebrationMsg: 'Kenji Sato drops a celebratory lo-fi chorus in the booth to celebrate the win!',
        likes: 'Matcha tea, Tokyo night walks, anime soundtracks, mechanical keyboards',
        dislikes: 'Small talk, slow Wi-Fi, cluttered desks, waking up before 6 AM',
        level: 5,
        xp: 480,
        morale: 84,
        sharpness: 91,
        discipline: 92,
        pnl: 5340.00,
        streak: 2,
        rules: 'Box Tokyo 01:00-06:45 GMT range, enter 5m impulse break retest.',
        quote: 'Monitoring GBPUSD compression for Frankfurt open expansion.'
    },
    {
        key: 'ema_scalp',
        name: 'Elena Rostova',
        initials: 'ER',
        role: 'Trend Continuation Quant',
        traitWord: 'Proud',
        wretchedWord: 'Tense',
        strategy: '50 EMA Trend Retest',
        pair: 'USDJPY',
        tf: '60',
        account: 'ICMarketsSC-Live04 #510442',
        img: '/static/img/avatars/elena_rostova.jpg',
        costume: 'royal',
        attitude: 'Graceful, resilient, and fiercely independent',
        characteristics: 'Great marathon runner and avid traveler who journals in airport lounges and reads classic novels.',
        hobby: 'Creative Writing & Journaling — pens a sharp victory reflection after every win',
        hobbyType: 'write',
        celebrationMsg: 'Elena Rostova opens her leather notebook and writes a victory journal entry!',
        likes: '10K sunrise runs, travelling, classic literature, boutique cafés',
        dislikes: 'Sitting still all day, loud crowds, fast food, gossip',
        level: 4,
        xp: 310,
        morale: 78,
        sharpness: 85,
        discipline: 94,
        pnl: 2810.00,
        streak: 1,
        rules: 'H4 trend aligned, enter 1h 50 EMA rejection pinbar or engulfing.',
        quote: 'Yield spread favors USDJPY continuation along the 50 EMA.'
    },
    {
        key: 'gold_break',
        name: 'Viktor Kael',
        initials: 'VK',
        role: 'Precious Metals Specialist',
        traitWord: 'Bossy',
        wretchedWord: 'Grumpy',
        strategy: 'Gold XAU/USD Breakout',
        pair: 'XAUUSD',
        tf: '15',
        account: 'ICMarketsSC-Live04 #510442',
        img: '/static/img/avatars/viktor_kael.jpg',
        fullImg: '/static/img/avatars/viktor_full.png',
        costume: 'gold',
        attitude: 'Bold, warm-hearted, and unbothered',
        characteristics: 'Old-school gentleman who skips nightlife to play park chess, hike mountains, and play acoustic jazz.',
        hobby: 'Acoustic Guitar — strums a celebratory jazz riff when gold hits take-profit',
        hobbyType: 'strum',
        celebrationMsg: 'Viktor Kael picks up his acoustic guitar and strums a smooth victory riff!',
        likes: 'Vinyl jazz records, dark roast coffee, hardcover biographies, mountain hikes',
        dislikes: 'Dishonesty, cheap shortcuts, noisy clubs, impatience',
        level: 6,
        xp: 620,
        morale: 90,
        sharpness: 93,
        discipline: 95,
        pnl: 10480.00,
        streak: 3,
        rules: 'H4 Order Block displacement >1.8x volume, enter 15m FVG pullback.',
        quote: 'Gold order flow is heavy around NY COMEX open. Hunting liquidity.'
    }
];

let strategyAvatars = (JSON.parse(localStorage.getItem('lt_strategy_avatars') || 'null') || defaultStrategyAvatars).map(a => {
    const def = defaultStrategyAvatars.find(d => d.key === a.key) || {};
    return {
        ...def,
        ...a,
        img: (a.img || def.img || '').replace('.svg', '.jpg'),
        fullImg: (def.fullImg || a.fullImg || (a.img || def.img || '').replace('.svg', '.jpg')),
        costume: a.costume || def.costume || 'emerald',
        attitude: def.attitude || a.attitude || 'Focused, calm, and disciplined',
        traitWord: a.traitWord || def.traitWord || 'Stoic',
        wretchedWord: a.wretchedWord || def.wretchedWord || 'Anxious',
        characteristics: def.characteristics || a.characteristics || 'Thoughtful book-lover who prefers quiet focus over noisy crowds.',
        hobby: def.hobby || a.hobby || 'Creative Writing — writes a victory note after winning trades',
        hobbyType: def.hobbyType || a.hobbyType || 'write',
        celebrationMsg: def.celebrationMsg || a.celebrationMsg || `${a.name || 'Manager'} celebrates the winning trade!`,
        likes: def.likes || a.likes || 'Quiet mornings, reading, clean coffee',
        dislikes: def.dislikes || a.dislikes || 'Loud parties, chaos, impatience'
    };
});
let activeStrategyAvatarKey = localStorage.getItem('lt_active_avatar_key') || 'london_sweep';
let selectedCreateAvatarImg = AVATAR_PORTRAIT_CATALOG[0].src;
let sniperStreak = 0;

function persistStrategyAvatars() {
    localStorage.setItem('lt_strategy_avatars', JSON.stringify(strategyAvatars));
    localStorage.setItem('lt_active_avatar_key', activeStrategyAvatarKey);
}

function getActiveStrategyAvatar() {
    return strategyAvatars.find(a => a.key === activeStrategyAvatarKey) || strategyAvatars[0];
}

function getAvatarRankTitle(level) {
    if (level >= 10) return 'APEX LEGEND';
    if (level >= 7) return 'SENIOR QUANT';
    if (level >= 5) return 'DESK ASSOCIATE';
    if (level >= 3) return 'LIVE OPERATOR';
    return 'ROOKIE BOT';
}

function isAvatarWretched(av) {
    return av.morale < 50 || av.streak <= -2;
}

function getAvatarUpgrades(level, wretched) {
    if (wretched) return ['Drawdown Protocol Active', 'Needs Recovery Drill'];
    const perks = ['Emerald Rim Aura'];
    if (level >= 3) perks.push('MT5 Auto-Shield');
    if (level >= 5) perks.push('Gold Trim Armor');
    if (level >= 7) perks.push('Institutional Desk');
    if (level >= 9) perks.push('Apex Execution');
    return perks;
}

function initStrategyAvatars() {
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderPmPillDropdown();
    renderAvatarHub();
}

function togglePmPillDropdown(event) {
    if (event) event.stopPropagation();
    const dd = document.getElementById('pm-pill-dropdown');
    if (!dd) return;
    renderPmPillDropdown();
    dd.classList.toggle('hidden');
    if (window.lucide) lucide.createIcons();
}

function closePmPillDropdown() {
    const dd = document.getElementById('pm-pill-dropdown');
    if (dd) dd.classList.add('hidden');
}

document.addEventListener('click', (e) => {
    const wrap = document.getElementById('pm-pill-dropdown-wrapper');
    if (wrap && !wrap.contains(e.target)) closePmPillDropdown();
});

function renderPmPillDropdown() {
    const av = getActiveStrategyAvatar();
    const pillImg = document.getElementById('pm-pill-avatar-img');
    const pillName = document.getElementById('pm-pill-avatar-name');
    if (av && pillImg) pillImg.src = av.img;
    if (av && pillName) pillName.textContent = av.name;

    const list = document.getElementById('pm-pill-options');
    if (!list) return;
    list.innerHTML = strategyAvatars.map(item => {
        const isAct = item.key === activeStrategyAvatarKey;
        const wr = isAvatarWretched(item);
        return `
            <button type="button" onclick="closePmPillDropdown(); loadProjectStrategy('${item.key}')" class="w-full px-3 py-2 text-left hover:bg-white/[0.08] flex items-center justify-between cursor-pointer transition-colors ${isAct ? 'bg-white/[0.06] text-white' : 'text-slate-300'}">
                <div class="flex items-center space-x-2.5 min-w-0">
                    <img src="${item.img}" alt="${item.name}" style="${wr ? 'filter: grayscale(70%) brightness(75%);' : ''}" class="w-6 h-6 rounded-full object-cover border ${wr ? 'border-rose-500/70' : 'border-emerald-500/50'} bg-[#07080A] shrink-0">
                    <div class="min-w-0">
                        <span class="block font-semibold truncate">${item.name}</span>
                        <span class="block text-[9px] text-slate-400 truncate">${item.strategy}</span>
                    </div>
                </div>
                ${isAct ? '<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400 shrink-0"></i>' : ''}
            </button>
        `;
    }).join('');
}

function renderHeaderActiveAvatar() {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    const wretched = isAvatarWretched(av);
    const widget = document.getElementById('header-active-avatar-widget');
    const imgEl = document.getElementById('header-avatar-img');
    const ringEl = document.getElementById('header-avatar-ring');

    if (widget) {
        widget.title = `${av.name} (LVL ${av.level} • ${wretched ? 'Wretched' : 'Thriving'})`;
    }
    if (imgEl) {
        imgEl.src = av.img;
        imgEl.style.filter = wretched ? 'grayscale(65%) contrast(115%) brightness(75%)' : 'none';
    }
    const costume = AVATAR_COSTUMES[av.costume] || AVATAR_COSTUMES.emerald;
    if (ringEl) {
        ringEl.className = wretched
            ? 'w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr from-rose-600 to-amber-700 shadow-[0_0_14px_rgba(244,63,94,0.45)] transition-all'
            : `w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr ${costume.headerRing} transition-all`;
    }
    if (typeof renderPmPillDropdown === 'function') renderPmPillDropdown();
}

function renderStudioAvatarsList() {
    const list = document.getElementById('studio-avatars-list');
    const cnt = document.getElementById('studio-traders-count');
    if (cnt) cnt.textContent = String(strategyAvatars.length);
    if (!list) return;

    list.innerHTML = strategyAvatars.map(av => {
        const isAct = av.key === activeStrategyAvatarKey;
        const wretched = isAvatarWretched(av);
        const rich = !wretched && av.pnl >= 10000;
        const ringCls = wretched
            ? 'border-rose-500/70'
            : rich
                ? 'border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.45)]'
                : 'border-emerald-500/50';
        const imgFilter = wretched
            ? 'filter: grayscale(70%) brightness(72%);'
            : rich
                ? 'filter: saturate(115%) contrast(105%);'
                : '';
        return `
            <div onclick="loadProjectStrategy('${av.key}')" id="proj-${av.key}" class="project-item ${isAct ? 'active bg-white/[0.08] text-white border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'} p-2 rounded-lg flex items-center cursor-pointer transition-colors">
                <div class="flex items-center space-x-2.5 truncate">
                    <div class="relative shrink-0">
                        <img src="${av.img}" alt="${av.name}" style="${imgFilter}" class="w-7 h-7 rounded-full object-cover border ${ringCls} bg-[#07080A] transition-all">
                    </div>
                    <div class="truncate">
                        <span class="block truncate font-semibold ${isAct ? 'text-white' : 'text-slate-200'} leading-tight">${av.name}</span>
                        <span class="block truncate text-[10px] text-slate-400">${av.strategy}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderAvatarHub() {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    const wretched = isAvatarWretched(av);
    const rank = getAvatarRankTitle(av.level);

    const img = document.getElementById('avatar-showcase-img');
    const ring = document.getElementById('avatar-showcase-ring');
    const glow = document.getElementById('avatar-showcase-glow');
    const lvlPill = document.getElementById('avatar-showcase-lvl-pill');
    const condBadge = document.getElementById('avatar-condition-badge');
    const quoteEl = document.getElementById('avatar-showcase-quote');
    const nameEl = document.getElementById('avatar-showcase-name');
    const metaEl = document.getElementById('avatar-showcase-meta');
    const pnlEl = document.getElementById('avatar-showcase-pnl');
    const xpLbl = document.getElementById('avatar-xp-label');
    const xpBar = document.getElementById('avatar-xp-bar');

    if (img) {
        img.src = av.fullImg || av.img;
        img.style.filter = wretched ? 'grayscale(70%) contrast(118%) brightness(72%)' : 'none';
    }
    const costume = AVATAR_COSTUMES[av.costume] || AVATAR_COSTUMES.emerald;
    if (ring) {
        ring.className = wretched
            ? 'absolute bottom-6 left-1/2 -translate-x-1/2 w-56 h-10 rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-slate-700 opacity-45 blur-md pointer-events-none transition-all'
            : `absolute bottom-6 left-1/2 -translate-x-1/2 w-56 h-10 rounded-full bg-gradient-to-r ${costume.ring} opacity-40 blur-md pointer-events-none transition-all`;
    }
    if (glow) {
        glow.className = wretched
            ? 'absolute -top-20 -left-20 w-[420px] h-[420px] rounded-full blur-[130px] bg-rose-600/25 pointer-events-none transition-all'
            : `absolute -top-20 -left-20 w-[420px] h-[420px] rounded-full blur-[130px] ${costume.glow} pointer-events-none transition-all`;
    }
    if (lvlPill) {
        lvlPill.textContent = `LVL ${av.level} • ${rank}`;
        lvlPill.className = wretched
            ? 'absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#090B10]/90 border border-rose-500/70 text-[10px] font-mono font-bold text-rose-400 whitespace-nowrap shadow-md'
            : 'absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#090B10]/90 border border-emerald-400/50 text-[10px] font-mono font-bold text-emerald-400 whitespace-nowrap shadow-md';
    }
    if (condBadge) {
        condBadge.className = wretched
            ? 'text-xs font-semibold text-rose-600'
            : 'text-xs font-semibold text-emerald-600';
        condBadge.textContent = wretched ? (av.wretchedWord || 'Anxious') : (av.traitWord || 'Stoic');
    }
    const dotsEl = document.getElementById('avatar-carousel-dots');
    if (dotsEl) {
        dotsEl.innerHTML = strategyAvatars.map(item => {
            const isAct = item.key === activeStrategyAvatarKey;
            return `<button type="button" onclick="selectStrategyAvatar('${item.key}')" class="h-1.5 rounded-full transition-all cursor-pointer ${isAct ? 'w-6 bg-[#1D1D1F]' : 'w-1.5 bg-black/15 hover:bg-black/30'}" title="${item.name}"></button>`;
        }).join('');
    }
    if (nameEl) nameEl.textContent = av.name;
    if (metaEl) metaEl.textContent = av.role || 'Portfolio Manager';
    if (quoteEl) {
        quoteEl.textContent = wretched
            ? `"Tough drawdown... Send coffee or run a Discipline Drill with me to lock focus back in."`
            : `"${av.quote}"`;
    }
    if (pnlEl) {
        pnlEl.textContent = `${av.pnl >= 0 ? '+' : '-'}$${Math.abs(av.pnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        pnlEl.className = `text-xl font-bold font-mono ${av.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
    }
    if (xpLbl) xpLbl.textContent = `${av.xp} / 1,000 XP to LVL ${av.level + 1}`;
    if (xpBar) xpBar.style.width = `${Math.min(100, Math.round((av.xp / 1000) * 100))}%`;

    const setBar = (statId, barId, val, colorCls) => {
        const s = document.getElementById(statId);
        const b = document.getElementById(barId);
        if (s) s.textContent = `${val}%`;
        if (b) {
            b.style.width = `${val}%`;
            b.className = `h-full ${colorCls} rounded-full transition-all`;
        }
    };
    setBar('avatar-stat-morale', 'avatar-bar-morale', av.morale, wretched ? 'bg-rose-500' : 'bg-emerald-400');
    setBar('avatar-stat-sharpness', 'avatar-bar-sharpness', av.sharpness, 'bg-cyan-400');
    setBar('avatar-stat-discipline', 'avatar-bar-discipline', av.discipline, av.discipline < 75 ? 'bg-amber-400' : 'bg-emerald-400');

    const perksEl = document.getElementById('avatar-upgrades-list');
    if (perksEl) {
        perksEl.innerHTML = getAvatarUpgrades(av.level, wretched).map(p =>
            `<span class="px-2.5 py-1 rounded-lg ${wretched ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'bg-white/[0.06] text-slate-200 border border-white/[0.10]'}">${p}</span>`
        ).join('');
    }

    // Costume Customizer & Character Dossier
    const costumeLbl = document.getElementById('avatar-costume-label');
    const costumeOpts = document.getElementById('avatar-costume-options');
    if (costumeLbl) costumeLbl.textContent = costume.name;
    if (costumeOpts) {
        costumeOpts.innerHTML = Object.values(AVATAR_COSTUMES).map(c => {
            const isSel = c.id === costume.id;
            return `<button type="button" onclick="changeAvatarCostume('${c.id}')" class="px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${isSel ? 'bg-white text-black' : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white'}">${c.name}</button>`;
        }).join('');
    }
    const setDossier = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setDossier('avatar-dossier-strategy', av.rules ? `${av.strategy} — ${av.rules}` : av.strategy);
    setDossier('avatar-dossier-attitude', av.attitude || 'Composed & grounded');
    setDossier('avatar-dossier-traits', av.characteristics || 'Thoughtful, disciplined personality.');
    setDossier('avatar-dossier-hobby', av.hobby || 'Creative Writing — celebrates wins with a journal note');
    setDossier('avatar-dossier-likes', av.likes || 'Reading books, quiet mornings, espresso');
    setDossier('avatar-dossier-dislikes', av.dislikes || 'Loud parties, rushing, chaos');
    const toastEl = document.getElementById('avatar-celebration-toast');
    if (toastEl) toastEl.classList.add('hidden');
    const editForm = document.getElementById('avatar-inline-edit-form');
    if (editForm) editForm.classList.add('hidden');
    updateChooseEditButton(av);

    // Roster grid
    const grid = document.getElementById('avatar-roster-grid');
    if (grid) {
        grid.innerHTML = strategyAvatars.map(item => {
            const isAct = item.key === activeStrategyAvatarKey;
            const wr = isAvatarWretched(item);
            return `
                <div onclick="selectStrategyAvatar('${item.key}')" class="bg-white border ${isAct ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-black/[0.06] hover:border-black/[0.16]'} rounded-2xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] cursor-pointer transition-all flex flex-col justify-between">
                    <div>
                        <div class="flex items-center space-x-3 mb-3">
                            <img src="${item.img}" alt="${item.name}" style="${wr ? 'filter: grayscale(70%) brightness(75%);' : item.pnl >= 10000 ? 'filter: saturate(115%) contrast(105%);' : ''}" class="w-11 h-11 rounded-full object-cover border-2 ${wr ? 'border-rose-500' : item.pnl >= 10000 ? 'border-amber-400' : 'border-emerald-500'} bg-[#07080A]">
                            <div>
                                <h4 class="text-sm font-bold text-[#1D1D1F]">${item.name}</h4>
                                <span class="text-[11px] text-[#86868B] block">${item.role}</span>
                            </div>
                        </div>
                        <p class="text-xs font-semibold text-[#1D1D1F]">${item.strategy}</p>
                        <p class="text-[11px] font-mono text-[#86868B] mt-0.5">${item.pair} ${item.tf}m &bull; ${item.account}</p>
                    </div>
                    <div class="flex items-center justify-between pt-3 mt-4 border-t border-black/[0.06] text-xs">
                        <span class="font-mono font-bold ${item.pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${item.pnl >= 0 ? '+' : '-'}$${Math.abs(Math.round(item.pnl)).toLocaleString()}</span>
                        <span class="text-[11px] font-semibold ${wr ? 'text-rose-600' : 'text-emerald-600'}">${wr ? 'Wretched' : 'Thriving'}</span>
                    </div>
                </div>
            `;
        }).join('');
    }
    if (window.lucide) lucide.createIcons();
}

function selectStrategyAvatar(key) {
    activeStrategyAvatarKey = key;
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderAvatarHub();
}

let chosenPmKeys = JSON.parse(localStorage.getItem('lt_chosen_pm_keys') || '["london_sweep"]');

function updateChooseEditButton(av) {
    const btn = document.getElementById('btn-pm-choose-edit');
    const icon = document.getElementById('icon-pm-choose-edit');
    if (!btn || !icon || !av) return;
    const isChosen = chosenPmKeys.includes(av.key);
    if (isChosen) {
        icon.setAttribute('data-lucide', 'pencil');
        btn.title = 'Chosen — Click to edit Name, Nickname & Strategy';
        btn.className = 'w-7 h-7 rounded-full border border-emerald-500 bg-emerald-50 text-emerald-700 flex items-center justify-center transition-all cursor-pointer shrink-0';
    } else {
        icon.setAttribute('data-lucide', 'plus');
        btn.title = 'Choose this Portfolio Manager';
        btn.className = 'w-7 h-7 rounded-full border border-black/[0.15] hover:border-[#1D1D1F] bg-black/[0.03] hover:bg-black/[0.07] text-[#1D1D1F] flex items-center justify-center transition-all cursor-pointer shrink-0';
    }
    if (window.lucide) lucide.createIcons();
}

function handlePmChooseOrEdit() {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    if (!chosenPmKeys.includes(av.key)) {
        chosenPmKeys.push(av.key);
        localStorage.setItem('lt_chosen_pm_keys', JSON.stringify(chosenPmKeys));
        activeStrategyAvatarKey = av.key;
        persistStrategyAvatars();
        renderHeaderActiveAvatar();
        renderStudioAvatarsList();
        renderPmPillDropdown();
        updateChooseEditButton(av);
        showToast(`${av.name} chosen! Click the pencil icon anytime to edit.`);
        return;
    }
    const form = document.getElementById('avatar-inline-edit-form');
    if (!form) return;
    const willOpen = form.classList.contains('hidden');
    if (willOpen) {
        document.getElementById('edit-pm-name').value = av.name || '';
        document.getElementById('edit-pm-nickname').value = av.role || '';
        document.getElementById('edit-pm-strategy').value = av.strategy || '';
        form.classList.remove('hidden');
        document.getElementById('edit-pm-name').focus();
    } else {
        form.classList.add('hidden');
    }
}

function cancelInlinePmEdits() {
    const form = document.getElementById('avatar-inline-edit-form');
    if (form) form.classList.add('hidden');
}

function openStrategyPlaybookFromManager() {
    const av = getActiveStrategyAvatar();
    cancelInlinePmEdits();
    switchTab('playbook');
    if (av && typeof loadStrategyPlaybook === 'function') {
        loadStrategyPlaybook(av.key);
    }
}

function saveInlinePmEdits(event) {
    if (event) event.preventDefault();
    const av = getActiveStrategyAvatar();
    if (!av) return;
    const newName = (document.getElementById('edit-pm-name')?.value || '').trim();
    const newNick = (document.getElementById('edit-pm-nickname')?.value || '').trim();
    const newStrat = (document.getElementById('edit-pm-strategy')?.value || '').trim();
    if (newName) {
        av.name = newName;
        av.initials = newName.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || av.initials;
    }
    if (newNick) av.role = newNick;
    if (newStrat) av.strategy = newStrat;
    persistStrategyAvatars();
    cancelInlinePmEdits();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderPmPillDropdown();
    renderAvatarHub();
    showToast(`Updated ${av.name}`);
}

let activeReactionSlot = 'day';

function openAvatarReactions() {
    switchTab('reactions');
    renderAvatarReactions();
}

function selectReactionSlot(slot) {
    activeReactionSlot = slot;
    document.querySelectorAll('.react-slot-btn').forEach(btn => {
        btn.className = 'react-slot-btn px-3 py-1 rounded-full text-xs font-semibold text-[#6E6E73] hover:text-[#1D1D1F] transition-all cursor-pointer';
    });
    const activeBtn = document.getElementById(`react-tab-${slot}`);
    if (activeBtn) {
        activeBtn.className = 'react-slot-btn px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#1D1D1F] shadow-xs transition-all cursor-pointer';
    }
    renderAvatarReactions();
}

function getManagerReactionData(av, slot) {
    const trait = (av.traitWord || 'Stoic').toLowerCase();
    const pnl = av.pnl || 0;

    const metricsBySlot = {
        day: { label: "Today's Reaction", val: `+$${Math.max(180, Math.round(pnl * 0.055)).toLocaleString()}.00`, meta: `${av.pair} • +2.10R`, isLoss: false },
        month: { label: "This Month's Performance", val: `+$${Math.max(1200, Math.round(pnl * 0.34)).toLocaleString()}.00`, meta: '78% Win Rate • 18 Trades', isLoss: false },
        best_win: { label: 'Biggest Win of the Month', val: `+$${Math.max(680, Math.round(pnl * 0.11)).toLocaleString()}.00`, meta: `${av.pair} • +3.20R Sniper`, isLoss: false },
        worst_loss: { label: 'Biggest Loss of the Month', val: `-$${Math.max(145, Math.round(Math.abs(pnl) * 0.024)).toLocaleString()}.00`, meta: `${av.pair} • -1.00R Hard SL`, isLoss: true },
        year: { label: 'Full-Year Performance', val: `+$${Math.max(3800, Math.round(pnl * 2.4)).toLocaleString()}.00`, meta: 'YTD Verified Execution', isLoss: false }
    };

    const m = metricsBySlot[slot] || metricsBySlot.day;

    const behaviourMap = {
        bossy: {
            day: { pill: 'In Command', title: 'Directing the Desk', quote: 'Set the orders, respect the levels, and let the market come to us.', aura: 'bg-amber-400/25', filter: 'contrast(106%) saturate(112%)', anim: 'scale(1.02)' },
            month: { pill: 'Executive Form', title: 'Running the Month Like a Boss', quote: 'Steady dominance all month. Every position sized with authority.', aura: 'bg-amber-400/30', filter: 'contrast(108%) saturate(115%)', anim: 'scale(1.03)' },
            best_win: { pill: 'Like a Boss', title: 'Victory Cigar & Gold Aura', quote: 'Expected nothing less. Tell the desk to pour the espresso—we own this range.', aura: 'bg-amber-400/40', filter: 'contrast(110%) saturate(125%) brightness(104%)', anim: 'scale(1.05) translateY(-6px)' },
            worst_loss: { pill: 'Unapologetic', title: 'Shrugs It Off & Commands Next Move', quote: 'A minor scratch on the ledger. No excuses—stick to the plan and take the next sweep.', aura: 'bg-slate-400/20', filter: 'contrast(108%) saturate(95%)', anim: 'scale(1.0)' },
            year: { pill: 'Desk Titan', title: 'Full-Year Boss Status', quote: 'Twelve months of discipline. Results speak louder than talk.', aura: 'bg-amber-400/35', filter: 'contrast(108%) saturate(120%)', anim: 'scale(1.04)' }
        },
        proud: {
            day: { pill: 'Poised', title: 'Graceful & Self-Assured', quote: 'Clean charts, clean mind. Every entry earned its place.', aura: 'bg-purple-400/20', filter: 'saturate(110%)', anim: 'scale(1.02)' },
            month: { pill: 'Radiant', title: 'Head Held High', quote: 'Consistency is an art form. Proud of how cleanly we executed this month.', aura: 'bg-emerald-400/25', filter: 'saturate(115%)', anim: 'scale(1.03)' },
            best_win: { pill: 'Crowned', title: 'Effortless Excellence', quote: 'Precision beats noise every single time. Let me write this one down in my travel journal.', aura: 'bg-emerald-400/35', filter: 'saturate(122%) brightness(104%)', anim: 'scale(1.05) translateY(-6px)' },
            worst_loss: { pill: 'Dignified (No Tears)', title: 'Chin Up — Never Cries Over a Loss', quote: 'Losses are tuition, not defeat. My standards haven’t moved an inch.', aura: 'bg-purple-400/20', filter: 'contrast(105%) saturate(92%)', anim: 'scale(1.0)' },
            year: { pill: 'Unmatched', title: 'Year-Long Mastery', quote: 'A full year of staying true to my rules without compromising once.', aura: 'bg-emerald-400/30', filter: 'saturate(118%)', anim: 'scale(1.04)' }
        },
        restless: {
            day: { pill: 'Locked In', title: 'Bouncing With Energy', quote: 'Caught the move cleanly—now let’s see what the next candle gives us!', aura: 'bg-cyan-400/25', filter: 'saturate(112%)', anim: 'scale(1.02)' },
            month: { pill: 'Electric', title: 'Singing Lo-Fi Hooks All Month', quote: 'Speedrun pace all month long. Zero lag, pure focus.', aura: 'bg-cyan-400/30', filter: 'saturate(118%)', anim: 'scale(1.03)' },
            best_win: { pill: 'Hype Mode', title: 'Victory Beatbox & Celebration', quote: 'Let’s gooo! That breakout was surgical—dropping a victory hook in the booth!', aura: 'bg-cyan-400/40', filter: 'saturate(125%) brightness(105%)', anim: 'scale(1.05) translateY(-6px)' },
            worst_loss: { pill: 'Pacing', title: 'Restless & Replaying the Tape', quote: 'Ugh, caught a spike. Replaying the 5m chart twice before London open.', aura: 'bg-rose-400/25', filter: 'grayscale(35%) brightness(90%)', anim: 'scale(0.98)' },
            year: { pill: 'High Score', title: 'Annual Leaderboard Run', quote: 'What a year—nonstop setups, crisp execution, and a stacked ledger.', aura: 'bg-cyan-400/35', filter: 'saturate(120%)', anim: 'scale(1.04)' }
        },
        stoic: {
            day: { pill: 'Composed', title: 'Calm Morning Execution', quote: 'Patiently waited for the sweep, took the fill, moved on.', aura: 'bg-emerald-400/20', filter: 'none', anim: 'scale(1.01)' },
            month: { pill: 'Steady', title: 'Quietly Stacking Wins', quote: 'No hype, no noise—just steady compounding all month.', aura: 'bg-emerald-400/25', filter: 'saturate(110%)', anim: 'scale(1.02)' },
            best_win: { pill: 'Dancing', title: 'Quiet Victory Two-Step', quote: 'Textbook liquidity sweep. Time for a celebratory freestyle in the studio.', aura: 'bg-emerald-400/35', filter: 'saturate(120%) brightness(104%)', anim: 'scale(1.05) translateY(-6px)' },
            worst_loss: { pill: 'Ice-Cold', title: 'Zero Emotion, Hard Stop Respected', quote: 'Risk was capped at 1%. Closed cleanly and already reset for tomorrow.', aura: 'bg-slate-400/20', filter: 'grayscale(25%) brightness(94%)', anim: 'scale(1.0)' },
            year: { pill: 'Unshakeable', title: 'Full-Year Discipline', quote: '365 days of staying calm while everyone else chased candles.', aura: 'bg-emerald-400/30', filter: 'saturate(115%)', anim: 'scale(1.03)' }
        }
    };

    const set = behaviourMap[trait] || behaviourMap.stoic;
    const b = set[slot] || set.day;
    return { ...m, ...b };
}

function renderAvatarReactions() {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    const data = getManagerReactionData(av, activeReactionSlot);

    const imgEl = document.getElementById('reaction-character-img');
    const auraEl = document.getElementById('reaction-aura-bg');
    const pillEl = document.getElementById('reaction-expression-pill');
    const nameEl = document.getElementById('reaction-manager-name');
    const traitEl = document.getElementById('reaction-manager-trait');
    const nickEl = document.getElementById('reaction-manager-nick');
    const periodEl = document.getElementById('reaction-period-label');
    const pnlEl = document.getElementById('reaction-pnl-value');
    const metaEl = document.getElementById('reaction-trade-meta');
    const titleEl = document.getElementById('reaction-behaviour-title');
    const quoteEl = document.getElementById('reaction-behaviour-quote');

    if (imgEl) {
        imgEl.src = av.fullImg || av.img;
        imgEl.style.filter = data.filter;
        imgEl.style.transform = data.anim;
    }
    if (auraEl) {
        auraEl.className = `absolute w-64 h-64 rounded-full blur-3xl ${data.aura} pointer-events-none transition-all duration-500`;
    }
    if (pillEl) pillEl.textContent = data.pill;
    if (nameEl) nameEl.textContent = av.name;
    if (traitEl) traitEl.textContent = av.traitWord || 'Stoic';
    if (nickEl) nickEl.textContent = av.role || 'Portfolio Manager';
    if (periodEl) periodEl.textContent = data.label;
    if (pnlEl) {
        pnlEl.textContent = data.val;
        pnlEl.className = `text-2xl sm:text-3xl font-bold font-mono ${data.isLoss ? 'text-rose-600' : 'text-emerald-600'}`;
    }
    if (metaEl) metaEl.textContent = data.meta;
    if (titleEl) titleEl.textContent = data.title;
    if (quoteEl) quoteEl.textContent = `"${data.quote}"`;
    if (window.lucide) lucide.createIcons();
}

function cyclePortfolioManager(dir) {
    if (!strategyAvatars.length) return;
    const idx = strategyAvatars.findIndex(a => a.key === activeStrategyAvatarKey);
    const nextIdx = (idx + dir + strategyAvatars.length) % strategyAvatars.length;
    selectStrategyAvatar(strategyAvatars[nextIdx].key);
}

function celebrateManagerWin() {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    const img = document.getElementById('avatar-showcase-img');
    const toastEl = document.getElementById('avatar-celebration-toast');
    const animMap = {
        dance: 'animate-pm-dance',
        sing: 'animate-pm-sing',
        write: 'animate-pm-write',
        strum: 'animate-pm-strum'
    };
    const animCls = animMap[av.hobbyType] || 'animate-pm-dance';
    if (img) {
        Object.values(animMap).forEach(c => img.classList.remove(c));
        void img.offsetWidth;
        img.classList.add(animCls);
    }
    const msg = av.celebrationMsg || `${av.name} celebrates the winning trade!`;
    if (toastEl) {
        toastEl.textContent = msg;
        toastEl.classList.remove('hidden');
    }
    showToast(msg);
}

function changeAvatarCostume(costumeId) {
    const av = getActiveStrategyAvatar();
    if (!av || !AVATAR_COSTUMES[costumeId]) return;
    av.costume = costumeId;
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderAvatarHub();
    showToast(`${av.name} equipped ${AVATAR_COSTUMES[costumeId].name} costume!`);
}

function grantAvatarXP(av, xpAmount) {
    av.xp += xpAmount;
    let leveledUp = false;
    while (av.xp >= 1000) {
        av.xp -= 1000;
        av.level += 1;
        leveledUp = true;
    }
    return leveledUp;
}

function simulateAvatarTrade(isWin) {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    if (isWin) {
        const profit = 420 + Math.round(Math.random() * 480);
        av.pnl += profit;
        av.morale = Math.min(100, av.morale + 14);
        av.sharpness = Math.min(100, av.sharpness + 6);
        av.streak = Math.max(1, av.streak + 1);
        const leveledUp = grantAvatarXP(av, 220);
        pushTraderNotification(av.name, av.initials, `Closed +$${profit} winner on ${av.pair}! ${leveledUp ? `Upgraded to LVL ${av.level}!` : '+220 XP earned.'}`, av.key);
    } else {
        const loss = 310 + Math.round(Math.random() * 240);
        av.pnl -= loss;
        av.morale = Math.max(18, av.morale - 28);
        av.sharpness = Math.max(35, av.sharpness - 12);
        av.streak = Math.min(-2, av.streak - 1);
        pushTraderNotification(av.name, av.initials, `Stopped out -$${loss} on ${av.pair}. Morale dropped (${av.morale}%) — feeling wretched.`, av.key);
    }
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderAvatarHub();
}

function boostAvatarMorale() {
    const av = getActiveStrategyAvatar();
    if (!av) return;
    av.morale = Math.min(100, av.morale + 22);
    av.sharpness = Math.min(100, av.sharpness + 10);
    if (av.morale >= 50 && av.streak < 0) av.streak = 0;
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderAvatarHub();
    showToast(`Sent espresso & focus reset to ${av.name}! Morale is now ${av.morale}%.`);
}

function chatWithActiveAvatar() {
    const av = getActiveStrategyAvatar();
    if (av) chatWithTrader(av.key);
}

const sniperScenarios = [
    { text: 'EURUSD sweeps the Asian High at 1.0865 with a long upper rejection wick and closes back inside the range on a 15m FVG. Your call?', answer: 'SELL' },
    { text: 'XAUUSD breaks above a compressed London range with 2.1x volume and retests the H4 Order Block as support. Your call?', answer: 'BUY' },
    { text: 'GBPUSD pierces the Asian Low at 1.2580 and immediately prints a bullish engulfing 5m candle back inside the box. Your call?', answer: 'BUY' }
];
let currentSniperIdx = 0;

function playSniperGame(choice) {
    const av = getActiveStrategyAvatar();
    const sc = sniperScenarios[currentSniperIdx % sniperScenarios.length];
    const correct = choice === sc.answer;
    if (correct) {
        sniperStreak += 1;
        if (av) {
            av.morale = Math.min(100, av.morale + 15);
            if (av.morale >= 50 && av.streak < 0) av.streak = 0;
            grantAvatarXP(av, 60);
        }
        showToast(`Bullseye! ${av ? av.name : 'Avatar'} gained +60 XP & +15% Morale.`);
    } else {
        sniperStreak = 0;
        showToast(`Missed setup (correct call was ${sc.answer}). Try the next chart!`);
    }
    currentSniperIdx = (currentSniperIdx + 1) % sniperScenarios.length;
    const txtEl = document.getElementById('sniper-scenario-text');
    const strkEl = document.getElementById('sniper-streak-badge');
    if (txtEl) txtEl.textContent = sniperScenarios[currentSniperIdx].text;
    if (strkEl) strkEl.textContent = `Streak: ${sniperStreak}`;
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderAvatarHub();
}

function answerDisciplineDrill(isCorrect) {
    const av = getActiveStrategyAvatar();
    if (isCorrect) {
        if (av) {
            av.morale = Math.min(100, av.morale + 18);
            av.discipline = Math.min(100, av.discipline + 2);
            if (av.morale >= 50 && av.streak < 0) av.streak = 0;
            grantAvatarXP(av, 50);
        }
        showToast(`Disciplined! ${av ? av.name : 'Avatar'} recovered +18% Morale & earned +50 XP.`);
    } else {
        showToast('Risk violation! Never widen stops or enter into wide news spreads.');
    }
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderAvatarHub();
}

function openCreateAvatarModal(prefill) {
    const modal = document.getElementById('modal-create-avatar');
    if (!modal) return;
    if (prefill) {
        const sn = document.getElementById('ca-strategy-name');
        const pr = document.getElementById('ca-pair');
        const tf = document.getElementById('ca-tf');
        const rl = document.getElementById('ca-rules');
        if (sn && prefill.strategyName) sn.value = prefill.strategyName;
        if (pr && prefill.pair) pr.value = prefill.pair;
        if (tf && prefill.tf) tf.value = prefill.tf;
        if (rl && prefill.rules) rl.value = prefill.rules;
    }
    renderCreateAvatarGallery();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) lucide.createIcons();
}

function closeCreateAvatarModal() {
    const modal = document.getElementById('modal-create-avatar');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

let sidebarChosenPortrait = AVATAR_PORTRAIT_CATALOG[0];

function openSidebarPmCreator() {
    const sidebar = document.getElementById('studio-sidebar');
    const floatBtn = document.getElementById('btn-floating-sidebar-toggle');
    if (sidebar && sidebar.classList.contains('hidden')) {
        sidebar.classList.remove('hidden');
        if (floatBtn) floatBtn.classList.add('hidden');
    }
    const roster = document.getElementById('studio-pm-roster-view');
    const creator = document.getElementById('studio-pm-creator-view');
    if (roster) roster.classList.add('hidden');
    if (creator) creator.classList.remove('hidden');
    resetSidebarPmPortraitStep();
    if (window.lucide) lucide.createIcons();
}

function closeSidebarPmCreator() {
    const roster = document.getElementById('studio-pm-roster-view');
    const creator = document.getElementById('studio-pm-creator-view');
    if (creator) creator.classList.add('hidden');
    if (roster) roster.classList.remove('hidden');
}

function resetSidebarPmPortraitStep() {
    const grid = document.getElementById('sidebar-pm-portrait-grid');
    const form = document.getElementById('sidebar-pm-name-form');
    if (form) form.classList.add('hidden');
    if (grid) {
        grid.classList.remove('hidden');
        grid.innerHTML = AVATAR_PORTRAIT_CATALOG.map((p, idx) => `
            <button type="button" onclick="pickSidebarPmPortrait(${idx})" class="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.10] border border-white/[0.08] hover:border-emerald-400/60 flex flex-col items-center text-center transition-all cursor-pointer group">
                <img src="${p.src}" alt="${p.label}" class="w-14 h-14 rounded-full object-cover bg-[#050608] border border-white/15 group-hover:border-emerald-400 transition-colors mb-1.5">
                <span class="text-[11px] font-semibold text-white block truncate w-full">${p.title}</span>
            </button>
        `).join('');
    }
}

function pickSidebarPmPortrait(idx) {
    const p = AVATAR_PORTRAIT_CATALOG[idx] || AVATAR_PORTRAIT_CATALOG[0];
    sidebarChosenPortrait = p;
    const grid = document.getElementById('sidebar-pm-portrait-grid');
    const form = document.getElementById('sidebar-pm-name-form');
    const imgEl = document.getElementById('sidebar-pm-chosen-img');
    const titleEl = document.getElementById('sidebar-pm-chosen-title');
    const nameInput = document.getElementById('sidebar-pm-name');
    if (imgEl) imgEl.src = p.src;
    if (titleEl) titleEl.textContent = p.title;
    if (grid) grid.classList.add('hidden');
    if (form) form.classList.remove('hidden');
    if (nameInput) {
        nameInput.value = '';
        nameInput.focus();
    }
}

function submitSidebarPmCreator(event) {
    if (event) event.preventDefault();
    const name = (document.getElementById('sidebar-pm-name')?.value || '').trim() || 'Julian Mercer';
    const nickname = (document.getElementById('sidebar-pm-nickname')?.value || '').trim() || sidebarChosenPortrait.title || 'Session Specialist';
    const traitWord = document.getElementById('sidebar-pm-trait')?.value || 'Stoic';
    const strategy = (document.getElementById('sidebar-pm-strategy')?.value || '').trim() || 'Custom Strategy';
    const pair = currentPair || 'EURUSD';
    const tf = String(currentTimeframe || '15');
    const initials = name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PM';
    const key = 'custom_' + Date.now();

    const newPm = {
        key,
        name,
        initials,
        role: nickname,
        traitWord,
        wretchedWord: 'Anxious',
        strategy,
        pair,
        tf,
        account: 'FTMO-Server3 #849201',
        img: sidebarChosenPortrait.src,
        level: 1,
        xp: 100,
        morale: 95,
        sharpness: 90,
        discipline: 98,
        pnl: 0.00,
        streak: 0,
        rules: `Execute ${strategy} on ${pair} (${tf}m).`,
        quote: `Ready to manage ${strategy} on ${pair} (${tf}m).`
    };

    strategyAvatars.unshift(newPm);
    activeStrategyAvatarKey = key;
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderPmPillDropdown();
    renderAvatarHub();
    closeSidebarPmCreator();
    loadProjectStrategy(key);
    pushTraderNotification(name, initials, `Commissioned to Alpha Desk for ${strategy} (${pair} ${tf}m).`, key);
}

function renderCreateAvatarGallery() {
    const gal = document.getElementById('create-avatar-gallery');
    if (!gal) return;
    gal.innerHTML = AVATAR_PORTRAIT_CATALOG.map(p => {
        const isSel = selectedCreateAvatarImg === p.src;
        return `
            <button type="button" onclick="selectCreateAvatarPortrait('${p.src}')" class="p-2 rounded-2xl border transition-all flex flex-col items-center text-center cursor-pointer ${isSel ? 'bg-emerald-500/15 border-emerald-400 ring-2 ring-emerald-400/30' : 'bg-white/[0.04] border-white/[0.08] hover:border-white/25'}">
                <img src="${p.src}" alt="${p.label}" class="w-14 h-14 rounded-full object-cover bg-[#050608] mb-1.5">
                <span class="text-[11px] font-bold text-white block">${p.label}</span>
                <span class="text-[9px] text-slate-400 block">${p.title}</span>
            </button>
        `;
    }).join('');
}

function selectCreateAvatarPortrait(src) {
    selectedCreateAvatarImg = src;
    renderCreateAvatarGallery();
}

function submitCreateAvatarForm(event) {
    if (event) event.preventDefault();
    const name = (document.getElementById('ca-name')?.value || '').trim() || 'Julian Mercer';
    const role = (document.getElementById('ca-role')?.value || '').trim() || 'Personal Quant Trader';
    const strategy = (document.getElementById('ca-strategy-name')?.value || '').trim() || 'Custom Strategy';
    const pair = ((document.getElementById('ca-pair')?.value || 'EURUSD').trim() || 'EURUSD').toUpperCase();
    const tf = document.getElementById('ca-tf')?.value || '15';
    const account = document.getElementById('ca-account')?.value || 'FTMO-Server3 #849201';
    const rules = (document.getElementById('ca-rules')?.value || '').trim();
    const initials = name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'LT';
    const key = 'custom_' + Date.now();

    const newAvatar = {
        key,
        name,
        initials,
        role,
        strategy,
        pair,
        tf,
        account,
        img: selectedCreateAvatarImg,
        level: 1,
        xp: 100,
        morale: 95,
        sharpness: 90,
        discipline: 98,
        pnl: 0.00,
        streak: 0,
        rules,
        quote: `Ready to trade ${strategy} on ${pair} (${tf}m) for your ${account} account.`
    };

    strategyAvatars.unshift(newAvatar);
    activeStrategyAvatarKey = key;
    persistStrategyAvatars();
    renderHeaderActiveAvatar();
    renderStudioAvatarsList();
    renderAvatarHub();
    closeCreateAvatarModal();
    pushTraderNotification(name, initials, `Initialized on ${account} to trade ${strategy} (${pair} ${tf}m).`, key);
    switchTab('avatars');
}

// =========================================================================
// SIGNATURE SOCIAL TRADE CARD GENERATOR (9:16 & 16:9 PNG EXPORT)
// =========================================================================
let activeSignatureAspect = '9:16';
let activeSignatureTrade = null;
let activeSignatureVerifyUrl = '';
let activeSignatureVerifyCode = '';

function openSignatureCardForDay(day) {
    const dayTrades = getAccountScopedTrades().filter(t => t.date.startsWith('2026-12-') && t.day === day);
    if (!dayTrades.length) return;
    const best = [...dayTrades].sort((a, b) => b.pnl - a.pnl)[0];
    openSignatureCard(best);
}

function openSignatureCardForJournal(ticket) {
    const t = journalTrades.find(x => x.ticket === ticket);
    if (t) openSignatureCard(t);
}

function openSignatureCardForLive(ticket) {
    const t = (liveTradesData || []).find(x => String(x.ticket) === String(ticket));
    if (!t) return;
    openSignatureCard({
        ticket: String(t.ticket),
        pair: t.symbol || 'EURUSD',
        side: t.type || 'BUY',
        pnl: Number(t.pnl || 0),
        lots: Number(t.lots || 1.0),
        entry: String(t.entry_price || t.entry || '1.08420'),
        exit: String(t.current_price || t.exit || 'Live'),
        sl: String(t.sl || 'Protected'),
        tp: String(t.tp || 'Trailing'),
        rMult: t.r_mult || ((t.pnl || 0) >= 0 ? '+2.10R' : '-0.80R'),
        duration: t.duration || 'Active',
        session: t.session || 'Live Session',
        strategy: t.strategy || 'LitmusTrend Execution',
        trader: t.trader || (getActiveStrategyAvatar()?.name || 'Marcus Vance'),
        date: new Date().toISOString().slice(0, 10)
    });
}

function openSignatureCard(trade) {
    activeSignatureTrade = trade;
    const modal = document.getElementById('modal-signature-card');
    if (!modal) return;

    const isWin = (trade.pnl || 0) >= 0;
    const pnlStr = `${isWin ? '+' : '-'}$${Math.abs(Number(trade.pnl || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const setEl = (id, val, cls) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = val;
        if (cls) el.className = cls;
    };

    setEl('sig-card-pair', trade.pair || 'EURUSD');
    setEl('sig-card-side', trade.side || 'BUY', `px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${(trade.side === 'SELL') ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`);
    setEl('sig-card-rr', trade.rMult || '+2.50R');
    setEl('sig-card-pnl', pnlStr, `text-4xl font-extrabold font-mono tracking-tight leading-none my-2 ${isWin ? 'text-emerald-400' : 'text-rose-400'}`);
    setEl('sig-card-meta', `${Number(trade.lots || 1).toFixed(2)} Lots • ${trade.session || 'London'} Session • ${trade.duration || '1h 15m'}`);
    setEl('sig-card-entry', trade.entry || '—');
    setEl('sig-card-exit', trade.exit || '—');
    setEl('sig-card-sl', trade.sl || '—');
    setEl('sig-card-tp', trade.tp || '—');
    setEl('sig-card-manager', trade.trader || 'Marcus Vance');
    setEl('sig-card-strategy', trade.strategy || 'London Liquidity Sweep');
    setEl('sig-card-verify-code', `LT-${trade.ticket || '984210'}-VERIFY`);

    const glow = document.getElementById('sig-card-glow');
    if (glow) {
        glow.className = `absolute -top-20 -right-20 w-72 h-72 rounded-full blur-[95px] pointer-events-none ${isWin ? 'bg-emerald-500/25' : 'bg-rose-500/25'}`;
    }
    const av = strategyAvatars.find(a => a.name === trade.trader) || getActiveStrategyAvatar();
    const avImg = document.getElementById('sig-card-avatar');
    if (avImg && av) avImg.src = av.img;

    setSignatureCardAspect(activeSignatureAspect);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (window.lucide) lucide.createIcons();

    fetchSignatureVerification(trade, pnlStr);
}

async function fetchSignatureVerification(trade, pnlStr) {
    try {
        const res = await fetch('/api/signature-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ticket: trade.ticket || '984210',
                pair: trade.pair || 'EURUSD',
                side: trade.side || 'BUY',
                pnl: pnlStr,
                entry: trade.entry || '',
                exit: trade.exit || '',
                rr: trade.rMult || '',
                trader: trade.trader || 'Marcus Vance',
                strategy: trade.strategy || 'LitmusTrend',
                date: trade.date || '2026-12-27'
            })
        });
        const data = await res.json();
        if (data && data.verify_url) {
            activeSignatureVerifyUrl = data.verify_url;
            activeSignatureVerifyCode = data.verify_code;
            const codeEl = document.getElementById('sig-card-verify-code');
            if (codeEl) codeEl.textContent = `${data.verify_code} • ${trade.date || ''}`;
            const qrImg = document.getElementById('sig-card-qr-img');
            if (qrImg) {
                qrImg.crossOrigin = 'anonymous';
                qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(data.verify_url)}`;
            }
        }
    } catch (err) {
        console.error('Signature verification error:', err);
    }
}

function openSignatureVerification() {
    if (!activeSignatureVerifyUrl) {
        showToast('Generating verification link...');
        return;
    }
    window.open(activeSignatureVerifyUrl, '_blank', 'noopener');
}

function closeSignatureCardModal() {
    const modal = document.getElementById('modal-signature-card');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function setSignatureCardAspect(aspect) {
    activeSignatureAspect = aspect === '16:9' ? '16:9' : '9:16';
    const preview = document.getElementById('signature-card-preview');
    const b916 = document.getElementById('btn-sig-aspect-916');
    const b169 = document.getElementById('btn-sig-aspect-169');
    const dlLbl = document.getElementById('btn-sig-download-label');
    const grid = document.getElementById('sig-card-stats-grid');

    if (activeSignatureAspect === '16:9') {
        if (preview) preview.className = 'relative overflow-hidden rounded-[24px] border border-white/[0.14] bg-[#050608] shadow-[0_20px_60px_rgba(0,0,0,0.75)] transition-all duration-300 w-full max-w-[540px] aspect-[16/9] p-6 flex flex-col justify-between';
        if (grid) grid.className = 'grid grid-cols-4 gap-3 mt-4 pt-3 border-t border-white/[0.10] text-xs';
        if (b169) b169.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-black transition-all cursor-pointer';
        if (b916) b916.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer';
        if (dlLbl) dlLbl.textContent = 'Download 16:9 PNG';
    } else {
        if (preview) preview.className = 'relative overflow-hidden rounded-[24px] border border-white/[0.14] bg-[#050608] shadow-[0_20px_60px_rgba(0,0,0,0.75)] transition-all duration-300 w-[290px] aspect-[9/16] p-6 flex flex-col justify-between';
        if (grid) grid.className = 'grid grid-cols-2 gap-2.5 mt-4 pt-3 border-t border-white/[0.10] text-xs';
        if (b916) b916.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-black transition-all cursor-pointer';
        if (b169) b169.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer';
        if (dlLbl) dlLbl.textContent = 'Download 9:16 PNG';
    }
}

function copySignatureCaption() {
    if (!activeSignatureTrade) return;
    const t = activeSignatureTrade;
    const isWin = (t.pnl || 0) >= 0;
    const pnlStr = `${isWin ? '+' : '-'}$${Math.abs(Number(t.pnl || 0)).toFixed(2)}`;
    const caption = `Locked in ${pnlStr} (${t.rMult}) on ${t.pair} ${t.side} | Entry ${t.entry} -> Exit ${t.exit} | Managed by ${t.trader} (${t.strategy}) on @LitmusTrend`;
    if (navigator.clipboard) navigator.clipboard.writeText(caption);
    showToast('Copied social caption to clipboard!');
}

function downloadSignatureCardPng() {
    if (!activeSignatureTrade) return;
    const t = activeSignatureTrade;
    const isWide = activeSignatureAspect === '16:9';
    const W = isWide ? 1920 : 1080;
    const H = isWide ? 1080 : 1920;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, W, H);

    const isWin = (t.pnl || 0) >= 0;
    const accent = isWin ? '#10B981' : '#F43F5E';

    // Ambient glow
    const grad = ctx.createRadialGradient(W * 0.8, H * 0.15, 20, W * 0.8, H * 0.15, W * 0.6);
    grad.addColorStop(0, isWin ? 'rgba(16,185,129,0.28)' : 'rgba(244,63,94,0.28)');
    grad.addColorStop(1, 'rgba(5,6,8,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const pad = isWide ? 110 : 90;
    // Header
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${isWide ? 44 : 42}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('LITMUSTREND', pad, pad + 30);
    ctx.fillStyle = accent;
    ctx.font = `700 ${isWide ? 24 : 24}px "JetBrains Mono", monospace`;
    ctx.fillText('VERIFIED EXECUTION', W - pad - 280, pad + 26);

    // Pair + Side + R:R
    const midY = isWide ? H * 0.42 : H * 0.38;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${isWide ? 54 : 58}px "JetBrains Mono", monospace`;
    ctx.fillText(`${t.pair}  ${t.side}  ${t.rMult}`, pad, midY);

    // Hero P&L
    const pnlStr = `${isWin ? '+' : '-'}$${Math.abs(Number(t.pnl || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    ctx.fillStyle = accent;
    ctx.font = `800 ${isWide ? 132 : 140}px "JetBrains Mono", monospace`;
    ctx.fillText(pnlStr, pad, midY + (isWide ? 135 : 150));

    // Meta
    ctx.fillStyle = '#94A3B8';
    ctx.font = `500 ${isWide ? 28 : 30}px "JetBrains Mono", monospace`;
    ctx.fillText(`${Number(t.lots || 1).toFixed(2)} Lots  •  ${t.session || 'London'} Session  •  ${t.duration || '1h 15m'}`, pad, midY + (isWide ? 200 : 225));

    // Stats Grid
    const gridY = isWide ? H * 0.72 : H * 0.65;
    const cols = isWide ? 4 : 2;
    const items = [
        ['ENTRY', t.entry || '—', '#FFFFFF'],
        ['EXIT', t.exit || '—', '#FFFFFF'],
        ['STOP LOSS', t.sl || '—', '#FB7185'],
        ['TAKE PROFIT', t.tp || '—', '#34D399']
    ];
    items.forEach((it, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = pad + col * ((W - pad * 2) / cols);
        const y = gridY + row * 130;
        ctx.fillStyle = '#64748B';
        ctx.font = `700 22px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(it[0], x, y);
        ctx.fillStyle = it[2];
        ctx.font = `700 38px "JetBrains Mono", monospace`;
        ctx.fillText(String(it[1]), x, y + 46);
    });

    // Footer + Anti-Scam QR Code
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 32px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${t.trader || 'Marcus Vance'}  •  ${t.strategy || 'LitmusTrend'}`, pad, H - pad - 34);
    ctx.fillStyle = '#34D399';
    ctx.font = `600 22px "JetBrains Mono", monospace`;
    ctx.fillText(`${activeSignatureVerifyCode || 'LT-VERIFIED'}  •  ${t.date || ''}`, pad, H - pad + 4);

    const qrImg = document.getElementById('sig-card-qr-img');
    const qrSize = isWide ? 130 : 140;
    const qrX = W - pad - qrSize;
    const qrY = H - pad - qrSize + 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX - 8, qrY - 8, qrSize + 16, qrSize + 16);
    if (qrImg && qrImg.complete && qrImg.naturalWidth > 0) {
        try {
            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
        } catch (e) {
            ctx.fillStyle = '#050608';
            ctx.font = '700 18px "JetBrains Mono", monospace';
            ctx.fillText('VERIFIED QR', qrX + 10, qrY + qrSize / 2);
        }
    }

    const a = document.createElement('a');
    a.download = `LitmusTrend_${t.pair}_${activeSignatureAspect.replace(':', 'x')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast(`Downloaded ${activeSignatureAspect} Signature Card PNG!`);
}


