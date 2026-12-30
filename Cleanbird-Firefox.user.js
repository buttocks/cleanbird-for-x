// ==UserScript==
// @name         Cleanbird for X
// @namespace    https://github.com/buttocks/cleanbird-for-x/greasy-fork
// @version      1.6.1-test11
// @description  Configurable X cleanup with expanded timeline, navigation, engagement, and UI controls.
// @license      MIT
// @homepageURL  https://github.com/buttocks/cleanbird-for-x
// @supportURL   https://github.com/buttocks/cleanbird-for-x/issues
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';

  const DEFAULTS = {
    limitTracking: true,
    hideAds: true,
    hideRightSidebar: true,
    hideGrok: true,
    hideChat: true,
    hidePremium: true,
    hideJobs: true,
    hideCommunities: false,
    hideWhoToFollow: true,
    hideTopics: true,
    hideViewCounts: false,
    hideFooter: true,
    adaptiveWidth: true,
    independentScroll: true,
    compactSidebars: true,
    stackAccount: true,
    compactPosts: true,
    centerFeedTweets: false,
    centerFeedImages: false,
    narrowFeed: false,
    softenMetrics: true,
    reduceMotion: true,
    stopAutoplay: true,
    fitVideos: true,
    autoFollowing: true,
    forYouLast: true,
    floatingSettings: false,

    // Control Panel-inspired granular controls (kept off by default on upgrade)
    hideForYouTab: false,
    hideSeeNewPosts: false,
    hideInlinePrompts: false,
    hideExploreContents: false,
    hideDiscoverMore: false,
    hideMoreFromAuthor: false,
    hideGrokPosts: false,
    hideProfileRetweets: false,
    hideVerifiedTabs: false,
    hideSearchSuggestions: false,

    hideBookmarkButton: false,
    hideShareButton: false,
    hideComposeButton: false,
    hideTimelineComposer: false,
    hideAccountSwitcher: false,
    hideExploreNav: false,
    hideListsNav: false,
    hideHistoryNav: false,
    hideCreatorStudioNav: false,
    hideAdsNav: false,
    hideSpacesNav: false,
    hideSubscriptions: false,
    hideEditImage: false,

    dontUseChirpFont: false,
    disableTweetTextFormatting: false,
    normalDropdownFont: false,
    hideReplyCounts: false,
    hideRepostCounts: false,
    hideLikeCounts: false,
    hideBookmarkCounts: false
  };

  const LABELS = {
    limitTracking: 'Limit X tracking (best effort)',
    hideAds: 'Hide ads and promoted posts',
    hideRightSidebar: 'Hide trends/right sidebar',
    hideGrok: 'Hide Grok',
    hideChat: 'Hide Chat and message drawer',
    hidePremium: 'Hide Premium nags',
    hideJobs: 'Hide Jobs',
    hideCommunities: 'Hide Communities',
    hideWhoToFollow: 'Hide Who to follow',
    hideTopics: 'Hide topic suggestions',
    hideViewCounts: 'Hide view counts',
    hideFooter: 'Hide footer links',
    adaptiveWidth: 'Use full browser width',
    independentScroll: 'Keep side columns pinned and scroll independently',
    compactSidebars: 'Use compact sidebars',
    stackAccount: 'Keep account beneath navigation',
    compactPosts: 'Compact posts',
    centerFeedTweets: 'Center-align text in feed posts',
    centerFeedImages: 'Center images in tweets',
    narrowFeed: 'Use narrow reading column',
    softenMetrics: 'Dim reply/repost/like counts',
    reduceMotion: 'Reduce animations',
    stopAutoplay: 'Stop video autoplay',
    fitVideos: 'Fit videos to browser height',
    autoFollowing: 'Default to Following feed',
    forYouLast: 'Keep For You tab last',
    floatingSettings: 'Show quick settings button',

    hideForYouTab: 'Hide For You tab',
    hideSeeNewPosts: 'Hide See new posts button',
    hideInlinePrompts: 'Hide inline timeline prompts',
    hideExploreContents: 'Use Explore only for searching',
    hideDiscoverMore: 'Hide Discover more suggestions',
    hideMoreFromAuthor: 'Hide More From This Author',
    hideGrokPosts: 'Hide posts authored by Grok',
    hideProfileRetweets: 'Hide reposts on user profiles',
    hideVerifiedTabs: 'Hide Verified notification/follower tabs',
    hideSearchSuggestions: 'Hide suggested content in Search',

    hideBookmarkButton: 'Hide Bookmark button under posts',
    hideShareButton: 'Hide Share button under posts',
    hideComposeButton: 'Hide main Post button',
    hideTimelineComposer: 'Hide composer at top of Home timeline',
    hideAccountSwitcher: 'Hide account switcher',
    hideExploreNav: 'Hide Explore navigation item',
    hideListsNav: 'Hide Lists navigation/menu item',
    hideHistoryNav: 'Hide History navigation/menu item',
    hideCreatorStudioNav: 'Hide Creator Studio navigation/menu item',
    hideAdsNav: 'Hide Ads navigation/menu item',
    hideSpacesNav: 'Hide Create your Space menu item',
    hideSubscriptions: 'Hide Subscriptions navigation/menu item',
    hideEditImage: 'Hide Edit image controls',

    dontUseChirpFont: 'Use system font instead of Chirp',
    disableTweetTextFormatting: 'Disable bold/italic formatting in posts',
    normalDropdownFont: 'Use normal font weight in dropdown menus',
    hideReplyCounts: 'Hide reply counts',
    hideRepostCounts: 'Hide repost counts',
    hideLikeCounts: 'Hide like counts',
    hideBookmarkCounts: 'Hide bookmark counts'
  };

  const OPTION_GROUPS = Object.freeze([
    { title: 'Core cleanup', keys: [
      'limitTracking','hideAds','hideRightSidebar','hideGrok','hideChat','hidePremium','hideJobs',
      'hideCommunities','hideWhoToFollow','hideTopics','hideViewCounts','hideFooter'
    ]},
    { title: 'Timeline & algorithm', keys: [
      'autoFollowing','forYouLast','hideForYouTab','hideSeeNewPosts','hideInlinePrompts',
      'hideExploreContents','hideDiscoverMore','hideMoreFromAuthor','hideGrokPosts',
      'hideProfileRetweets','hideVerifiedTabs','hideSearchSuggestions'
    ]},
    { title: 'Navigation & post controls', keys: [
      'hideBookmarkButton','hideShareButton','hideComposeButton','hideTimelineComposer','hideAccountSwitcher',
      'hideExploreNav','hideListsNav','hideHistoryNav','hideCreatorStudioNav','hideAdsNav','hideSpacesNav',
      'hideSubscriptions','hideEditImage'
    ]},
    { title: 'Appearance & layout', keys: [
      'adaptiveWidth','independentScroll','compactSidebars','stackAccount','compactPosts','centerFeedTweets','centerFeedImages',
      'narrowFeed','dontUseChirpFont','disableTweetTextFormatting','normalDropdownFont','reduceMotion',
      'floatingSettings'
    ]},
    { title: 'Engagement & media', keys: [
      'softenMetrics','hideReplyCounts','hideRepostCounts','hideLikeCounts','hideBookmarkCounts',
      'stopAutoplay','fitVideos'
    ]}
  ]);

  const NAV_RULES = {
    hideGrok: ['/i/grok', '/grok'],
    hideChat: ['/i/chat', '/messages'],
    hidePremium: ['/i/premium', '/i/premium-business', '/i/premium_sign_up', '/i/verified-orgs-signup'],
    hideJobs: ['/jobs'],
    hideCommunities: ['/communities'],
    hideExploreNav: ['/explore'],
    hideListsNav: ['/i/lists', '/lists'],
    hideHistoryNav: ['/i/history', '/history'],
    hideCreatorStudioNav: ['/i/creator-studio', '/creator-studio'],
    hideSubscriptions: ['/i/subscriptions', '/subscriptions']
  };

  const TRACKING_PATHS = [
    /\/(?:i\/api\/)?1\.1\/jot\/client_event\.json(?:[?#]|$)/i,
    /\/i\/api\/1\.1\/live_pipeline\/events(?:[?#]|$)/i,
    /\/i\/(?:adsct|adsct\?)/i
  ];
  const TRACKING_HOSTS = /^(?:analytics|ads-api|ads)\.(?:twitter|x)\.com$/i;

  const SETTINGS_VERSION = 7;
  const QUICK_BUTTON_DEFAULT = Object.freeze({ edge: 'right', ratio: 1 });
  const QUICK_BUTTON_INSET = 18;
  const CUSTOM_IMAGE_FIELDS = Object.freeze([
    { key: 'headerLogo', label: 'Header/Home logo', help: 'Replaces the X logo above the left navigation.' },
    { key: 'favicon', label: 'Browser tab / bookmark icon', help: 'Changes the favicon used by this X tab.' },
    { key: 'menuIcon', label: 'More-menu settings icon', help: 'Changes the icon beside Cleanbird settings.' },
    { key: 'quickIcon', label: 'Quick-settings button', help: 'Changes the draggable edge button image.' }
  ]);
  const BLOCK_COUNTER_TYPES = Object.freeze(['ads', 'clutter', 'trackers']);
  let settings = loadSettings();
  let tabOrder = loadTabOrder();
  let quickButtonPosition = loadQuickButtonPosition();
  let customImages = loadCustomImages();
  let blockedCounts = loadBlockedCounts();
  let blockedCountsSaveTimer;
  let faviconGuardObserver;
  let faviconGuardQueued = false;
  const countedBlockedElements = { ads: new WeakSet(), clutter: new WeakSet() };
  const countedBlockedKeys = { ads: new Set(), clutter: new Set() };
  let pendingHidden = null;
  const TWEET = ':is(article[data-testid="tweet"], [role="article"])';
  const CELL = '[data-testid="cellInnerDiv"]';
  const OWN_UI = '#cleanbird-settings, #cleanbird-settings-button, #cleanbird-post-back-overlay, [data-cleanbird-menu-item="true"]';
  let styleNode;
  let panel;
  let settingsButton;
  let suppressQuickButtonClick = false;
  let tabEditorSignature = '';
  let nativeTabOrder = [];
  let nativeTabRoute = '';
  let scanQueued = false;
  const scanErrors = new Map();
  let scanCount = 0;
  let columnDiscovery = { primary: null, sidebar: null, main: null, method: 'not scanned', route: '' };
  let started = false;
  let responsiveLayoutSignature = '';
  let lastRoute = '';
  let followingAttemptedFor = '';
  let backNavigationTimer;
  const userStartedVideos = new WeakSet();
  const LAST_NON_POST_ROUTE_KEY = 'cleanbird.lastNonPostRoute';

  migrateSettings();

  function loadSettings() {
    const saved = {};
    for (const key of Object.keys(DEFAULTS)) {
      try {
        const value = typeof GM_getValue === 'function' ? GM_getValue(key) : undefined;
        saved[key] = typeof value === 'boolean' ? value : DEFAULTS[key];
      } catch (_) {
        saved[key] = DEFAULTS[key];
      }
    }
    return saved;
  }

  function loadTabOrder() {
    try {
      const value = GM_getValue('tabOrder', '[]');
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      return Array.isArray(parsed)
        ? parsed.filter(item => typeof item === 'string' && item.trim())
        : [];
    } catch (_) {
      return [];
    }
  }

  function loadQuickButtonPosition() {
    try {
      const value = GM_getValue('quickButtonPosition', '');
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      if (
        parsed &&
        ['left', 'right', 'top', 'bottom'].includes(parsed.edge) &&
        Number.isFinite(Number(parsed.ratio))
      ) {
        return {
          edge: parsed.edge,
          ratio: Math.max(0, Math.min(1, Number(parsed.ratio)))
        };
      }
    } catch (_) {}
    return { ...QUICK_BUTTON_DEFAULT };
  }

  function saveQuickButtonPosition(position) {
    quickButtonPosition = {
      edge: position.edge,
      ratio: Math.max(0, Math.min(1, Number(position.ratio) || 0))
    };
    try { GM_setValue('quickButtonPosition', JSON.stringify(quickButtonPosition)); } catch (_) {}
  }

  function loadCustomImages() {
    const images = {};
    for (const field of CUSTOM_IMAGE_FIELDS) {
      try {
        const value = GM_getValue(`customImage.${field.key}`, '');
        images[field.key] = typeof value === 'string' && value.startsWith('data:image/') ? value : '';
      } catch (_) {
        images[field.key] = '';
      }
    }
    return images;
  }

  function loadBlockedCounts() {
    try {
      const value = GM_getValue('blockedCounts', '{}');
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      return Object.fromEntries(BLOCK_COUNTER_TYPES.map(type => [
        type,
        Math.max(0, Math.floor(Number(parsed?.[type]) || 0))
      ]));
    } catch (_) {
      return Object.fromEntries(BLOCK_COUNTER_TYPES.map(type => [type, 0]));
    }
  }

  function saveBlockedCountsSoon() {
    if (blockedCountsSaveTimer) return;
    blockedCountsSaveTimer = setTimeout(() => {
      blockedCountsSaveTimer = undefined;
      try { GM_setValue('blockedCounts', JSON.stringify(blockedCounts)); } catch (_) {}
    }, 400);
  }

  function recordBlocked(type, amount = 1) {
    if (!BLOCK_COUNTER_TYPES.includes(type) || amount <= 0) return;
    blockedCounts[type] += amount;
    saveBlockedCountsSoon();
    renderBlockedCounts();
  }

  function recordBlockedElement(type, element, reason = '') {
    const seen = countedBlockedElements[type];
    const keys = countedBlockedKeys[type];
    if (!seen || !element || element.closest(OWN_UI)) return;
    const article = element.closest(TWEET) || (element.matches(CELL) ? element.querySelector(TWEET) : null);
    const postId = article && getPostId(article);
    const control = reason || element.getAttribute('data-testid') || element.getAttribute('href') ||
      element.getAttribute('aria-label') || normalizedText(element).slice(0, 100);
    const key = type === 'ads' ? (postId ? `ad:${postId}` : '') :
      (control ? `${postId || (element.closest('header, [role="menu"]') ? 'navigation' : location.pathname)}:${control.toLowerCase()}` : '');
    if (key) {
      if (keys.has(key)) return;
      // Bound memory use on very long browsing sessions.
      if (keys.size >= 12000) keys.delete(keys.values().next().value);
      keys.add(key);
    } else {
      if (seen.has(element)) return;
      seen.add(element);
    }
    recordBlocked(type);
  }

  function resetBlockedCounts() {
    blockedCounts = Object.fromEntries(BLOCK_COUNTER_TYPES.map(type => [type, 0]));
    try { GM_setValue('blockedCounts', JSON.stringify(blockedCounts)); } catch (_) {}
    renderBlockedCounts();
  }

  function renderBlockedCounts() {
    if (!panel) return;
    for (const type of BLOCK_COUNTER_TYPES) {
      const output = panel.querySelector(`[data-blocked-count="${type}"]`);
      const value = blockedCounts[type].toLocaleString();
      if (output && output.textContent !== value) output.textContent = value;
    }
  }

  function saveTabOrder(order) {
    tabOrder = [...new Set(order.filter(Boolean))];
    try { GM_setValue('tabOrder', JSON.stringify(tabOrder)); } catch (_) {}
  }

  function migrateSettings() {
    let version = 0;
    try {
      version = Number(GM_getValue('cleanbirdSettingsVersion', 0)) || 0;
    } catch (_) {}

    const isExistingInstall = version >= 2;

    if (version < 2) {
      settings.floatingSettings = false;
      try {
        GM_setValue('floatingSettings', false);
      } catch (_) {}
    }

    if (isExistingInstall && version < 3 && !tabOrder.length) {
      saveTabOrder(['following', 'ukraine war', 'canada news', 'for you']);
    }

    if (version < SETTINGS_VERSION) {
      try { GM_setValue('cleanbirdSettingsVersion', SETTINGS_VERSION); } catch (_) {}
    }
  }

  function saveSetting(key, value) {
    settings[key] = value;
    try {
      if (typeof GM_setValue === 'function') GM_setValue(key, value);
    } catch (_) {}
    if (key === 'forYouLast' && !value && !tabOrder.length) restoreNativeTabOrder();
    applySettings();
  }

  function isTrackingRequest(input) {
    if (!input) return false;
    try {
      const raw = typeof input === 'string' ? input : input.url;
      const url = new URL(raw, location.href);
      return TRACKING_HOSTS.test(url.hostname) || TRACKING_PATHS.some(pattern => pattern.test(url.pathname + url.search));
    } catch (_) {
      return false;
    }
  }

  function isPrivacyBlockingReady() {
    return document.readyState === 'complete' &&
      Boolean(document.querySelector('main, [role="main"], [data-testid="primaryColumn"]'));
  }

  function cleanClickedLink(link) {
    if (!settings.limitTracking || !link?.href) return;
    try {
      const url = new URL(link.href, location.href);
      const isX = /^(?:[^.]+\.)?(?:x|twitter)\.com$/i.test(url.hostname);
      for (const key of [...url.searchParams.keys()]) {
        if (/^utm_/i.test(key) || ['twclid', 'ref_src', 'ref_url'].includes(key.toLowerCase())) {
          url.searchParams.delete(key);
        }
      }
      if (isX) {
        url.searchParams.delete('s');
        url.searchParams.delete('t');
      } else if (/^https?:$/.test(url.protocol)) {
        link.relList.add('noreferrer', 'noopener');
      }
      if (url.href !== link.href) link.href = url.href;
    } catch (_) {}
  }

  function installPrivacyGuards() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;

    try {
      const nativeFetch = page.fetch;
      if (typeof nativeFetch === 'function' && !nativeFetch.__cleanbirdPrivacyGuard) {
        const guardedFetch = function (...args) {
          if (settings.limitTracking && isPrivacyBlockingReady() && isTrackingRequest(args[0])) {
            recordBlocked('trackers');
            const ResponseCtor = page.Response || Response;
            return page.Promise.resolve(new ResponseCtor('{}', {
              status: 200,
              statusText: 'OK',
              headers: { 'Content-Type': 'application/json' }
            }));
          }
          return nativeFetch.apply(this, args);
        };
        guardedFetch.__cleanbirdPrivacyGuard = true;
        page.fetch = guardedFetch;
      }
    } catch (_) {}

    try {
      const navigatorPrototype = page.Navigator?.prototype;
      const nativeBeacon = navigatorPrototype?.sendBeacon;
      if (typeof nativeBeacon === 'function' && !nativeBeacon.__cleanbirdPrivacyGuard) {
        const guardedBeacon = function (url, data) {
          if (settings.limitTracking && isPrivacyBlockingReady() && isTrackingRequest(url)) {
            recordBlocked('trackers');
            return true;
          }
          return nativeBeacon.call(this, url, data);
        };
        guardedBeacon.__cleanbirdPrivacyGuard = true;
        navigatorPrototype.sendBeacon = guardedBeacon;
      }
    } catch (_) {}

    document.addEventListener('click', event => {
      const link = event.target?.closest?.('a[href]');
      if (link) cleanClickedLink(link);
    }, true);
  }

  function setFlag(key, enabled) {
    document.documentElement.toggleAttribute(`data-cleanbird-${key}`, enabled);
  }

  function applySettings() {
    for (const [key, value] of Object.entries(settings)) setFlag(key, value);
    injectStyles();
    ensureControls();
    applyCustomAppearance();
    queueScan();
  }

  function injectStyles() {
    if (styleNode && styleNode.isConnected) return;
    styleNode = document.createElement('style');
    styleNode.id = 'cleanbird-styles';
    styleNode.textContent = `
      :root {
        --cleanbird-feed-width: 660px;
        --cleanbird-sidebar-width: 350px;
        --cleanbird-left-width: 300px;
        --cleanbird-main-width: 1050px;
        --cleanbird-nav-font: clamp(16px, 1.02vw, 21px);
        --cleanbird-side-font: clamp(13px, .78vw, 16px);
        --cleanbird-side-heading: clamp(18px, 1.05vw, 22px);
        --cleanbird-post-font: clamp(15px, .84vw, 18px);
        --cleanbird-meta-font: clamp(13px, .72vw, 15px);
        --cleanbird-border: rgba(127,127,127,.25);
      }

      html[data-cleanbird-hideRightSidebar] :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) {
        display: none !important;
      }

      html[data-cleanbird-dontUseChirpFont] body,
      html[data-cleanbird-dontUseChirpFont] button,
      html[data-cleanbird-dontUseChirpFont] input,
      html[data-cleanbird-dontUseChirpFont] textarea {
        font-family: Arial, Helvetica, sans-serif !important;
      }

      html[data-cleanbird-disableTweetTextFormatting] article[data-testid="tweet"] [data-testid="tweetText"] b,
      html[data-cleanbird-disableTweetTextFormatting] article[data-testid="tweet"] [data-testid="tweetText"] strong,
      html[data-cleanbird-disableTweetTextFormatting] article[data-testid="tweet"] [data-testid="tweetText"] i,
      html[data-cleanbird-disableTweetTextFormatting] article[data-testid="tweet"] [data-testid="tweetText"] em {
        font-style: normal !important;
        font-weight: inherit !important;
      }

      html[data-cleanbird-normalDropdownFont] [role="menu"],
      html[data-cleanbird-normalDropdownFont] [role="menuitem"] {
        font-weight: 400 !important;
      }

      html[data-cleanbird-hideComposeButton] [data-testid="SideNav_NewTweet_Button"] {
        display: none !important;
      }

      html[data-cleanbird-hideAccountSwitcher] [data-testid="SideNav_AccountSwitcher_Button"] {
        display: none !important;
      }

      html[data-cleanbird-hideEditImage] [data-testid*="edit" i][aria-label*="image" i],
      html[data-cleanbird-hideEditImage] button[aria-label*="edit image" i] {
        display: none !important;
      }

      html[data-cleanbird-hideBookmarkButton] article[data-testid="tweet"] [data-testid="bookmark"],
      html[data-cleanbird-hideShareButton] article[data-testid="tweet"] [data-testid="share"] {
        display: none !important;
      }

      html[data-cleanbird-hideGrok] [data-testid="GrokDrawer"],
      html[data-cleanbird-hideGrok] button[aria-label="Grok" i],
      html[data-cleanbird-hideGrok] header[role="banner"] [data-testid*="grok" i],
      html[data-cleanbird-hideGrok] header[role="banner"] a[href^="/i/grok"],
      html[data-cleanbird-hideGrok] header[role="banner"] a[href="/grok"],
      html[data-cleanbird-hideGrok] header[role="banner"] a[href^="/grok/"] {
        display: none !important;
      }

      html[data-cleanbird-hideChat] [data-testid="DMDrawer"],
      html[data-cleanbird-hideChat] [data-testid*="chat-drawer" i],
      html[data-cleanbird-hideChat] button[aria-label="Chat" i],
      html[data-cleanbird-hideChat] header[role="banner"] a[href="/i/chat"],
      html[data-cleanbird-hideChat] header[role="banner"] a[href="/messages"] {
        display: none !important;
      }

      html[data-cleanbird-hideFooter] [data-cleanbird-footer="true"],
      html[data-cleanbird-hideFooter] :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) nav[aria-label="Footer" i] {
        display: none !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] {
        width: var(--cleanbird-left-width) !important;
        min-width: var(--cleanbird-left-width) !important;
        max-width: var(--cleanbird-left-width) !important;
        flex: 0 0 var(--cleanbird-left-width) !important;
        padding-left: 16px !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] > div {
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] nav a:not([data-testid="SideNav_NewTweet_Button"]),
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] [data-testid="AppTabBar_More_Menu"] {
        width: max-content !important;
        max-width: calc(var(--cleanbird-left-width) - 24px) !important;
        flex: 0 0 auto !important;
        align-self: flex-start !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] nav a:not([data-testid="SideNav_NewTweet_Button"]) > div,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] [data-testid="AppTabBar_More_Menu"] > div {
        width: auto !important;
        max-width: 100% !important;
        flex: 0 0 auto !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] nav span,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] [data-testid="AppTabBar_More_Menu"] span,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] [data-testid="SideNav_AccountSwitcher_Button"] span,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] [data-testid="SideNav_NewTweet_Button"] span {
        font-size: var(--cleanbird-nav-font) !important;
        line-height: 1.2 !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] header[role="banner"] [data-testid="SideNav_NewTweet_Button"] {
        width: calc(var(--cleanbird-left-width) - 48px) !important;
        max-width: 280px !important;
      }

      html[data-cleanbird-stackAccount] [data-cleanbird-nav-stack="true"] {
        justify-content: flex-start !important;
      }

      html[data-cleanbird-stackAccount] header[role="banner"] [data-testid="SideNav_AccountSwitcher_Button"] {
        margin-top: 0 !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-stackAccount] [data-cleanbird-account-holder="true"] {
        position: static !important;
        inset: auto !important;
        margin-top: 72px !important;
        width: calc(var(--cleanbird-left-width) - 32px) !important;
        min-width: 0 !important;
        max-width: calc(var(--cleanbird-left-width) - 32px) !important;
        transform: none !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-compactSidebars] [data-cleanbird-account-holder="true"] {
        width: 108px !important;
        max-width: 108px !important;
      }

      html[data-cleanbird-compactSidebars] header[role="banner"] [data-testid="SideNav_AccountSwitcher_Button"] {
        width: 108px !important;
        max-width: 108px !important;
        justify-content: space-between !important;
      }

      html[data-cleanbird-compactSidebars] header[role="banner"] [data-testid="SideNav_AccountSwitcher_Button"] span {
        display: none !important;
      }

      @media (min-width: 1050px) {
        html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-account-menu="true"] {
          width: min(360px, calc(var(--cleanbird-left-width) - 34px)) !important;
          min-width: 0 !important;
          max-width: calc(var(--cleanbird-left-width) - 34px) !important;
          box-sizing: border-box !important;
        }

        html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-account-menu="true"] span {
          white-space: normal !important;
          overflow-wrap: anywhere !important;
        }
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) {
        width: var(--cleanbird-main-width) !important;
        min-width: 0 !important;
        max-width: var(--cleanbird-main-width) !important;
        flex: 0 1 var(--cleanbird-main-width) !important;
        margin-left: 0 !important;
        margin-right: 16px !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) span {
        font-size: var(--cleanbird-side-font) !important;
        line-height: 1.28 !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) [role="heading"] span,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) h1,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) h2 {
        font-size: var(--cleanbird-side-heading) !important;
        line-height: 1.18 !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-layout="true"] {
        width: var(--cleanbird-main-width) !important;
        min-width: 0 !important;
        max-width: var(--cleanbird-main-width) !important;
        box-sizing: border-box !important;
        flex-shrink: 0 !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-shell="true"] {
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-column-path="feed"] {
        width: var(--cleanbird-feed-width) !important;
        max-width: var(--cleanbird-feed-width) !important;
        min-width: 0 !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-column-path="sidebar"] {
        width: var(--cleanbird-sidebar-width) !important;
        max-width: var(--cleanbird-sidebar-width) !important;
        min-width: 0 !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-hideRightSidebar] [data-cleanbird-column-path="sidebar"] {
        display: none !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="primaryColumn"], [data-cleanbird-primary="true"]) {
        width: var(--cleanbird-feed-width) !important;
        min-width: 0 !important;
        max-width: var(--cleanbird-feed-width) !important;
        flex: 0 1 var(--cleanbird-feed-width) !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) {
        width: var(--cleanbird-sidebar-width) !important;
        min-width: var(--cleanbird-sidebar-width) !important;
        max-width: var(--cleanbird-sidebar-width) !important;
        flex: 0 0 var(--cleanbird-sidebar-width) !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) > div,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) > div > div,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) > div > div > div,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) > div > div > div > div,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) form[role="search"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) section,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) aside {
        width: 100% !important;
        min-width: 0 !important;
        max-width: var(--cleanbird-sidebar-width) !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-right-visible] :is(main, [role="main"]) :is([data-testid="sidebarColumn"], [data-cleanbird-sidebar="true"]) div {
        min-width: 0 !important;
        max-width: var(--cleanbird-sidebar-width) !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="primaryColumn"], [data-cleanbird-primary="true"]) > div,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] :is(main, [role="main"]) :is([data-testid="primaryColumn"], [data-cleanbird-primary="true"]) article[data-testid="tweet"] {
        max-width: none !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-feed-layer="true"] {
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] > div {
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] [data-testid="tweetText"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] [data-testid="tweetPhoto"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] [role="group"] {
        max-width: none !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] [data-testid="tweetText"] {
        font-size: var(--cleanbird-post-font) !important;
        line-height: 1.34 !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] [data-testid="User-Name"] span,
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] article[data-testid="tweet"] [role="group"] span {
        font-size: var(--cleanbird-meta-font) !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] main [role="tablist"] [role="tab"] span {
        font-size: var(--cleanbird-nav-font) !important;
      }

      html[data-cleanbird-narrowFeed] :is(main, [role="main"]) :is([data-testid="primaryColumn"], [data-cleanbird-primary="true"]) {
        width: clamp(540px, 55vw, 680px) !important;
        max-width: clamp(540px, 55vw, 680px) !important;
      }

      html[data-cleanbird-compactPosts] article[data-testid="tweet"] {
        padding-top: 2px !important;
        padding-bottom: 2px !important;
      }

      html[data-cleanbird-compactPosts] article[data-testid="tweet"] [data-testid="tweetText"] {
        line-height: 1.28 !important;
      }

      html[data-cleanbird-compactPosts] article[data-testid="tweet"] [data-testid="User-Name"] {
        margin-bottom: 1px !important;
      }

      html[data-cleanbird-centerFeedTweets] [data-cleanbird-feed-tweet="true"] [data-testid="tweetText"] {
        text-align: center !important;
      }

      html[data-cleanbird-centerFeedImages] article[data-testid="tweet"] [data-cleanbird-centered-media="true"] {
        margin-left: auto !important;
        margin-right: auto !important;
        align-self: center !important;
      }

      html[data-cleanbird-centerFeedImages] article[data-testid="tweet"] [data-cleanbird-centered-media-parent="true"] {
        justify-content: center !important;
      }

      html[data-cleanbird-softenMetrics] article[data-testid="tweet"] [role="group"] {
        opacity: .68;
        transition: opacity .12s ease;
      }

      html[data-cleanbird-softenMetrics] article[data-testid="tweet"]:hover [role="group"] {
        opacity: 1;
      }

      html[data-cleanbird-hideViewCounts] article[data-testid="tweet"] a[href$="/analytics"] {
        display: none !important;
      }

      html[data-cleanbird-fitVideos] article[data-testid="tweet"] [data-cleanbird-fit-video="true"] {
        height: var(--cleanbird-fit-video-height) !important;
        min-height: 0 !important;
        max-height: var(--cleanbird-fit-video-height) !important;
        padding-bottom: 0 !important;
        overflow: hidden !important;
        background: #000 !important;
      }

      html[data-cleanbird-fitVideos] article[data-testid="tweet"] [data-cleanbird-fit-video="true"] video {
        width: 100% !important;
        height: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
        background: #000 !important;
      }

      html[data-cleanbird-reduceMotion] {
        scroll-behavior: auto !important;
      }

      html[data-cleanbird-reduceMotion] header[role="banner"] nav *,
      html[data-cleanbird-reduceMotion] header[role="banner"] nav *::before,
      html[data-cleanbird-reduceMotion] header[role="banner"] nav *::after,
      html[data-cleanbird-reduceMotion] article[data-testid="tweet"] *,
      html[data-cleanbird-reduceMotion] article[data-testid="tweet"] *::before,
      html[data-cleanbird-reduceMotion] article[data-testid="tweet"] *::after {
        animation-duration: .001ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: .001ms !important;
      }

      [data-cleanbird-count-hidden="true"],
      [data-cleanbird-hidden="true"] {
        display: none !important;
      }

      [data-cleanbird-post-back="true"] {
        border-radius: 9999px !important;
        cursor: pointer !important;
        transition: background-color .15s ease, color .15s ease, box-shadow .15s ease !important;
      }

      [data-cleanbird-post-back="true"]:hover {
        color: rgb(29, 155, 240) !important;
        background-color: rgba(29, 155, 240, .16) !important;
        box-shadow: 0 0 0 5px rgba(29, 155, 240, .08) !important;
      }

      [data-cleanbird-post-back="true"]:focus-visible {
        outline: 2px solid rgb(29, 155, 240) !important;
        outline-offset: 3px !important;
      }

      #cleanbird-post-back-overlay {
        position: fixed;
        z-index: 2147483000;
        width: 44px;
        height: 44px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 9999px;
        color: transparent;
        background: transparent;
        cursor: pointer;
      }

      #cleanbird-post-back-overlay:hover {
        background-color: rgba(29, 155, 240, .16) !important;
        box-shadow: 0 0 0 5px rgba(29, 155, 240, .08) !important;
      }

      #cleanbird-post-back-overlay:focus-visible {
        outline: 2px solid rgb(29, 155, 240) !important;
        outline-offset: 3px !important;
      }

      [data-cleanbird-menu-stack="true"] {
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        width: 100% !important;
      }

      [data-cleanbird-menu-item="true"] {
        width: 100% !important;
        min-width: 100% !important;
        flex: 0 0 auto !important;
      }

      html[data-cleanbird-custom-header-logo] header[role="banner"] h1 a[href="/home"] svg {
        display: none !important;
      }

      html[data-cleanbird-custom-header-logo] header[role="banner"] h1 a[href="/home"]::after {
        content: "";
        display: block;
        width: 32px;
        height: 32px;
        background: var(--cleanbird-custom-header-logo) center / contain no-repeat;
      }

      #cleanbird-settings-button {
        display: grid;
        place-items: center;
        position: fixed;
        right: auto;
        top: auto;
        bottom: auto;
        left: auto;
        transform: none;
        z-index: 2147483646;
        width: 50px;
        height: 50px;
        padding: 6px;
        border: 1px solid var(--cleanbird-border);
        border-radius: 15px;
        color: #fff;
        background: #070a11;
        box-shadow: 0 5px 22px rgba(0,0,0,.28);
        font-size: 25px;
        line-height: 1;
        opacity: .58;
        transition: opacity .16s ease, box-shadow .16s ease, transform .16s ease, left .16s ease, top .16s ease;
        cursor: grab;
        touch-action: none;
        user-select: none;
      }

      #cleanbird-settings-button[hidden] { display: none !important; }

      html[data-cleanbird-native-overlay] #cleanbird-settings-button {
        display: none !important;
      }

      #cleanbird-settings-button:hover,
      #cleanbird-settings-button:focus-visible {
        opacity: 1;
        transform: scale(1.06);
        outline: none;
        box-shadow: 0 7px 26px rgba(32,213,255,.24);
      }

      #cleanbird-settings-button[data-cleanbird-dragging="true"] {
        opacity: .92;
        transform: scale(1.03);
        transition: none;
        cursor: grabbing;
      }

      #cleanbird-settings-button .cleanbird-quick-icon {
        display: block;
        width: 34px;
        height: 34px;
        object-fit: contain;
        pointer-events: none;
      }

      [data-cleanbird-menu-item="true"] .cleanbird-menu-icon {
        display: block;
        width: 24px;
        height: 24px;
        object-fit: contain;
        pointer-events: none;
      }

      html[data-cleanbird-panel-open] [role="menu"] {
        visibility: hidden !important;
      }

      #cleanbird-settings {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: grid;
        place-items: center;
        padding: 20px;
        background: rgba(0,0,0,.60);
        font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      }

      #cleanbird-settings[hidden] { display: none !important; }

      #cleanbird-settings .cleanbird-card {
        width: min(540px, calc(100vw - 28px));
        max-height: min(760px, calc(100vh - 28px));
        overflow: auto;
        color: #e7e9ea;
        background: #15202b;
        border: 1px solid rgba(255,255,255,.14);
        border-radius: 18px;
        box-shadow: 0 20px 80px rgba(0,0,0,.48);
      }

      #cleanbird-settings .cleanbird-head {
        position: sticky;
        top: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 18px 20px 14px;
        background: #15202b;
        border-bottom: 1px solid rgba(255,255,255,.10);
      }

      #cleanbird-settings h2 { margin: 0; font-size: 20px; }
      #cleanbird-settings p { margin: 4px 0 0; color: #8b98a5; font-size: 13px; }
      #cleanbird-settings .cleanbird-options { padding: 8px 12px 12px; }

      #cleanbird-settings .cleanbird-quick-position-actions {
        padding: 0 20px 18px;
      }

      #cleanbird-settings .cleanbird-blocked-summary {
        margin: 12px 18px 6px;
        padding: 12px;
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 12px;
      }

      #cleanbird-settings .cleanbird-blocked-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }

      #cleanbird-settings .cleanbird-blocked-head strong,
      #cleanbird-settings .cleanbird-blocked-head span {
        display: block;
      }

      #cleanbird-settings .cleanbird-blocked-head span {
        margin-top: 3px;
        color: #8b98a5;
        font-size: 12px;
      }

      #cleanbird-settings .cleanbird-blocked-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      #cleanbird-settings .cleanbird-blocked-stat {
        padding: 10px 8px;
        border-radius: 10px;
        background: rgba(255,255,255,.035);
        text-align: center;
      }

      #cleanbird-settings .cleanbird-blocked-stat strong {
        display: block;
        overflow: hidden;
        color: #1d9bf0;
        font-size: 20px;
        font-variant-numeric: tabular-nums;
        text-overflow: ellipsis;
      }

      #cleanbird-settings .cleanbird-blocked-stat span {
        display: block;
        margin-top: 2px;
        color: #8b98a5;
        font-size: 11px;
      }

      #cleanbird-settings .cleanbird-appearance {
        margin: 12px 18px 6px;
        padding: 12px;
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 12px;
      }

      #cleanbird-settings .cleanbird-appearance-head {
        margin-bottom: 9px;
      }

      #cleanbird-settings .cleanbird-appearance-head strong,
      #cleanbird-settings .cleanbird-appearance-copy strong {
        display: block;
      }

      #cleanbird-settings .cleanbird-appearance-head span,
      #cleanbird-settings .cleanbird-appearance-copy span {
        display: block;
        margin-top: 3px;
        color: #8b98a5;
        font-size: 12px;
      }

      #cleanbird-settings .cleanbird-appearance-list {
        display: grid;
        gap: 7px;
      }

      #cleanbird-settings .cleanbird-appearance-row {
        display: grid;
        grid-template-columns: 46px minmax(0, 1fr) auto;
        align-items: center;
        gap: 10px;
        min-height: 54px;
        padding: 7px;
        border-radius: 10px;
        background: rgba(255,255,255,.035);
      }

      #cleanbird-settings .cleanbird-appearance-preview {
        display: grid;
        width: 42px;
        height: 42px;
        place-items: center;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 10px;
        color: #8b98a5;
        background: #070a11;
        font-size: 9px;
      }

      #cleanbird-settings .cleanbird-appearance-preview img {
        display: block;
        width: 34px;
        height: 34px;
        object-fit: contain;
      }

      #cleanbird-settings .cleanbird-appearance-buttons {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 6px;
      }

      #cleanbird-settings .cleanbird-appearance-buttons button {
        padding: 6px 10px;
        font-size: 12px;
      }

      @media (max-width: 540px) {
        #cleanbird-settings .cleanbird-appearance-row {
          grid-template-columns: 46px minmax(0, 1fr);
        }

        #cleanbird-settings .cleanbird-appearance-buttons {
          grid-column: 2;
          justify-content: flex-start;
        }
      }

      #cleanbird-settings .cleanbird-tab-order {
        margin: 12px 18px 6px;
        padding: 12px;
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 12px;
      }

      #cleanbird-settings .cleanbird-tab-order-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 9px;
      }

      #cleanbird-settings .cleanbird-tab-order-head strong { display: block; }
      #cleanbird-settings .cleanbird-tab-order-head span,
      #cleanbird-settings .cleanbird-tab-empty {
        display: block;
        margin-top: 3px;
        color: #8b98a5;
        font-size: 12px;
      }

      #cleanbird-settings .cleanbird-tab-list {
        display: grid;
        gap: 6px;
      }

      #cleanbird-settings .cleanbird-tab-row {
        display: grid;
        grid-template-columns: 28px minmax(0, 1fr) auto;
        align-items: center;
        gap: 8px;
        min-height: 40px;
        padding: 5px 7px;
        border-radius: 10px;
        background: rgba(255,255,255,.035);
      }

      #cleanbird-settings .cleanbird-tab-position {
        color: #8b98a5;
        text-align: center;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }

      #cleanbird-settings .cleanbird-tab-name {
        overflow: hidden;
        font-weight: 650;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      #cleanbird-settings .cleanbird-tab-buttons { display: flex; gap: 5px; }
      #cleanbird-settings .cleanbird-tab-buttons button {
        display: grid;
        width: 34px;
        height: 30px;
        place-items: center;
        padding: 0;
        border-radius: 9px;
        font-size: 17px;
      }

      #cleanbird-settings button:disabled {
        opacity: .28;
        cursor: default;
      }

      #cleanbird-settings .cleanbird-option-group {
        margin: 10px 18px 0;
        padding: 8px 10px 10px;
        border: 1px solid rgba(255,255,255,.09);
        border-radius: 12px;
        background: rgba(255,255,255,.018);
      }

      #cleanbird-settings .cleanbird-option-group > h3 {
        margin: 2px 4px 7px;
        color: #8b98a5;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: .04em;
        text-transform: uppercase;
      }

      #cleanbird-settings label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
        min-height: 42px;
        padding: 5px 9px;
        border-radius: 10px;
        cursor: pointer;
      }

      #cleanbird-settings label:hover { background: rgba(255,255,255,.06); }
      #cleanbird-settings input { width: 18px; height: 18px; accent-color: #1d9bf0; }

      #cleanbird-settings button {
        border: 1px solid rgba(255,255,255,.18);
        border-radius: 999px;
        padding: 8px 14px;
        color: #e7e9ea;
        background: transparent;
        font-weight: 700;
        cursor: pointer;
      }

      #cleanbird-settings button:hover { background: rgba(255,255,255,.08); }
      #cleanbird-settings .cleanbird-actions { display: flex; gap: 8px; }
    
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready] [data-cleanbird-primary="true"] article {
        max-width: none !important;
        width: 100% !important;
        box-sizing: border-box !important;
      }

      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-viewport-shell="true"] {
        width: calc(100% - var(--cleanbird-viewport-gutter, 0px)) !important;
        max-width: none !important;
        min-width: 0 !important;
        flex: 0 1 auto !important;
        margin-inline: auto !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid="outer"] {
        display: grid !important;
        grid-template-columns: var(--cleanbird-left-width) minmax(0, 1fr) !important;
        column-gap: 0 !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid="inner"] {
        display: grid !important;
        grid-template-columns: minmax(0, var(--cleanbird-feed-width)) minmax(0, var(--cleanbird-sidebar-width)) !important;
        column-gap: var(--cleanbird-grid-gap, 24px) !important;
        width: var(--cleanbird-main-width) !important;
        max-width: 100% !important;
        min-width: 0 !important;
        align-items: start !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid][data-cleanbird-hideRightSidebar] [data-cleanbird-grid="inner"] {
        grid-template-columns: minmax(0, var(--cleanbird-feed-width)) !important;
        column-gap: 0 !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid-slot] {
        grid-row: 1 !important;
        min-width: 0 !important;
        max-width: 100% !important;
        width: 100% !important;
        margin-inline: 0 !important;
        box-sizing: border-box !important;
        justify-self: stretch !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid-slot="nav"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid-slot="feed"] { grid-column: 1 !important; }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid-slot="content"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid-slot="side"] { grid-column: 2 !important; }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid="flat"] {
        display: grid !important;
        grid-template-columns: var(--cleanbird-left-width) minmax(0, var(--cleanbird-feed-width)) var(--cleanbird-grid-gap, 0px) minmax(0, var(--cleanbird-sidebar-width)) !important;
        column-gap: 0 !important;
        align-items: start !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid="flat"] > [data-cleanbird-grid-slot="feed"] {
        grid-column: 2 !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid="flat"] > [data-cleanbird-grid-slot="side"] {
        grid-column: 4 !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] :is(main, [role="main"])[data-cleanbird-semantic-main] {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        flex: 1 1 auto !important;
        margin-inline: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-primary="true"],
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-feed-layer="true"] {
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        margin-inline: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-sidebar="true"] {
        width: 100% !important;
        max-width: var(--cleanbird-sidebar-width) !important;
        min-width: 0 !important;
        margin-inline: 0 !important;
        box-sizing: border-box !important;
      }

      [data-cleanbird-semantic-count="true"] { display: none !important; }
      html[data-cleanbird-fitVideos] [role="article"] [data-cleanbird-fit-video="true"] {
        height: var(--cleanbird-fit-video-height) !important;
        max-height: var(--cleanbird-fit-video-height) !important;
        min-height: 0 !important;
        padding-bottom: 0 !important;
        overflow: hidden !important;
        background: #000 !important;
      }
      html[data-cleanbird-fitVideos] [role="article"] [data-cleanbird-fit-video="true"] video {
        width: 100% !important;
        height: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
      }
      html[data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid] [data-cleanbird-grid-slot="nav"] {
        align-self: start !important;
      }
      /* Keep the document as X's native timeline scroll owner. The two
         verified desktop side slots are separate sticky scroll containers.
         Do not convert MAIN or BODY into nested scrollers: X uses the
         document's scroll position for feed loading and navigation. */
      @media (min-width: 1050px) {
        html[data-cleanbird-independentScroll][data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid]
          :is([data-cleanbird-grid], [data-cleanbird-shell="true"], [data-cleanbird-viewport-shell="true"], [data-cleanbird-grid-slot="content"]) {
          overflow: visible !important;
        }

        html[data-cleanbird-independentScroll][data-cleanbird-adaptiveWidth][data-cleanbird-layout-ready][data-cleanbird-semantic-grid]
          :is([data-cleanbird-grid-slot="nav"], [data-cleanbird-grid-slot="side"]) {
          position: sticky !important;
          top: 0 !important;
          bottom: auto !important;
          align-self: start !important;
          height: 100vh !important;
          height: 100dvh !important;
          max-height: 100vh !important;
          max-height: 100dvh !important;
          min-height: 0 !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
          overscroll-behavior-y: contain !important;
          scrollbar-width: thin;
          box-sizing: border-box !important;
        }
      }

      html[data-cleanbird-stackAccount] [data-cleanbird-grid-slot="nav"] [data-cleanbird-account-holder="true"] {
        position: static !important;
        margin-top: 32px !important;
        inset: auto !important;
      }
`;
    (document.head || document.documentElement).appendChild(styleNode);
  }

  function ensureControls() {
    if (!document.body) return;

    if (!settingsButton) {
      settingsButton = document.createElement('button');
      settingsButton.id = 'cleanbird-settings-button';
      settingsButton.type = 'button';
      settingsButton.textContent = '⚙';
      settingsButton.title = 'Cleanbird settings';
      settingsButton.setAttribute('aria-label', 'Open Cleanbird settings');
      installQuickButtonDragging(settingsButton);
      document.body.appendChild(settingsButton);
    }
    updateQuickButtonIcon();
    const appReady = Boolean(document.querySelector('main, [data-testid="primaryColumn"]'));
    const nativeOverlayOpen = document.documentElement.hasAttribute('data-cleanbird-native-overlay');
    settingsButton.hidden = !settings.floatingSettings || !appReady || nativeOverlayOpen;
    if (!settingsButton.dataset.cleanbirdDragging) applyQuickButtonPosition();

    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'cleanbird-settings';
      panel.hidden = true;
      panel.innerHTML = `
        <section class="cleanbird-card" role="dialog" aria-modal="true" aria-label="Cleanbird settings">
          <header class="cleanbird-head">
            <div><h2>Cleanbird settings</h2><p>Choose what X gets to show you. <strong>v1.6.1 test 7</strong></p></div>
            <div class="cleanbird-actions">
              <button type="button" data-action="reset">Reset</button>
              <button type="button" data-action="close">Done</button>
            </div>
          </header>
          <section class="cleanbird-blocked-summary">
            <div class="cleanbird-blocked-head">
              <div>
                <strong>Blocked by Cleanbird</strong>
                <span>Totals since the last reset; repeated controls are deduplicated per page.</span>
              </div>
              <button type="button" data-action="reset-blocked-counts">Reset</button>
            </div>
            <div class="cleanbird-blocked-grid">
              <div class="cleanbird-blocked-stat"><strong data-blocked-count="ads">0</strong><span>Ads</span></div>
              <div class="cleanbird-blocked-stat"><strong data-blocked-count="clutter">0</strong><span>Grok / clutter</span></div>
              <div class="cleanbird-blocked-stat"><strong data-blocked-count="trackers">0</strong><span>Trackers</span></div>
            </div>
          </section>
          <section class="cleanbird-appearance">
            <div class="cleanbird-appearance-head">
              <strong>Custom appearance</strong>
              <span>Optional images stored only in your userscript manager.</span>
            </div>
            <div class="cleanbird-appearance-list"></div>
          </section>
          <div class="cleanbird-tab-order">
            <div class="cleanbird-tab-order-head">
              <div>
                <strong>Home tab order</strong>
                <span>Move every detected tab up or down in this list.</span>
              </div>
              <button type="button" data-action="reset-tabs">Use X order</button>
            </div>
            <div class="cleanbird-tab-list"></div>
          </div>
          <div class="cleanbird-options"></div>
          <div class="cleanbird-quick-position-actions">
            <button type="button" data-action="reset-quick-position">Reset quick button to bottom right</button>
            <button type="button" data-action="diagnostics">Copy diagnostics</button>
          </div>
        </section>`;

      const options = panel.querySelector('.cleanbird-options');
      const renderedKeys = new Set();
      for (const group of OPTION_GROUPS) {
        const section = document.createElement('section');
        section.className = 'cleanbird-option-group';
        const heading = document.createElement('h3');
        heading.textContent = group.title;
        section.appendChild(heading);
        for (const key of group.keys) {
          const label = LABELS[key];
          if (!label) continue;
          renderedKeys.add(key);
          const row = document.createElement('label');
          const text = document.createElement('span');
          const input = document.createElement('input');
          text.textContent = label;
          input.type = 'checkbox';
          input.dataset.setting = key;
          row.append(text, input);
          section.appendChild(row);
        }
        options.appendChild(section);
      }
      const ungrouped = Object.keys(LABELS).filter(key => !renderedKeys.has(key));
      if (ungrouped.length) {
        const section = document.createElement('section');
        section.className = 'cleanbird-option-group';
        const heading = document.createElement('h3');
        heading.textContent = 'Other';
        section.appendChild(heading);
        for (const key of ungrouped) {
          const row = document.createElement('label');
          const text = document.createElement('span');
          const input = document.createElement('input');
          text.textContent = LABELS[key];
          input.type = 'checkbox';
          input.dataset.setting = key;
          row.append(text, input);
          section.appendChild(row);
        }
        options.appendChild(section);
      }

      const appearanceList = panel.querySelector('.cleanbird-appearance-list');
      for (const field of CUSTOM_IMAGE_FIELDS) {
        const row = document.createElement('div');
        row.className = 'cleanbird-appearance-row';
        row.dataset.appearanceRow = field.key;
        row.innerHTML = `
          <div class="cleanbird-appearance-preview" data-appearance-preview="${field.key}"></div>
          <div class="cleanbird-appearance-copy">
            <strong></strong>
            <span></span>
          </div>
          <div class="cleanbird-appearance-buttons">
            <button type="button" data-choose-image="${field.key}">Choose</button>
            <button type="button" data-clear-image="${field.key}">Use default</button>
          </div>
          <input type="file" data-appearance-file="${field.key}" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>`;
        row.querySelector('strong').textContent = field.label;
        row.querySelector('.cleanbird-appearance-copy span').textContent = field.help;
        appearanceList.appendChild(row);
      }

      panel.addEventListener('change', event => {
        const input = event.target.closest('input[data-setting]');
        if (input) saveSetting(input.dataset.setting, input.checked);
        const imageInput = event.target.closest('input[data-appearance-file]');
        if (imageInput) {
          importCustomImage(imageInput.dataset.appearanceFile, imageInput.files?.[0]);
          imageInput.value = '';
        }
      });
      panel.addEventListener('click', event => {
        if (event.target === panel || event.target.closest('[data-action="close"]')) closePanel();
        if (event.target.closest('[data-action="reset"]')) resetSettings();
        if (event.target.closest('[data-action="reset-blocked-counts"]')) resetBlockedCounts();
        if (event.target.closest('[data-action="reset-tabs"]')) resetTabOrder();
        if (event.target.closest('[data-action="reset-quick-position"]')) resetQuickButtonPosition();
        if (event.target.closest('[data-action="diagnostics"]')) showDiagnostics();
        const chooseImage = event.target.closest('[data-choose-image]');
        if (chooseImage) panel.querySelector(`input[data-appearance-file="${chooseImage.dataset.chooseImage}"]`)?.click();
        const clearImage = event.target.closest('[data-clear-image]');
        if (clearImage) clearCustomImage(clearImage.dataset.clearImage);
        const tabMove = event.target.closest('[data-tab-move]');
        if (tabMove) moveTab(tabMove.dataset.tabKey, Number(tabMove.dataset.tabMove));
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && panel && !panel.hidden) closePanel();
        if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'c') {
          event.preventDefault();
          openPanel();
        }
      });
      document.body.appendChild(panel);
    }
  }

  function openPanel() {
    ensureControls();
    if (!panel) return;
    for (const input of panel.querySelectorAll('input[data-setting]')) {
      input.checked = Boolean(settings[input.dataset.setting]);
    }
    renderBlockedCounts();
    renderCustomAppearance();
    tabEditorSignature = '';
    renderTabOrderEditor();
    document.documentElement.setAttribute('data-cleanbird-panel-open', 'true');
    panel.hidden = false;
  }

  function closePanel() {
    if (panel) panel.hidden = true;
    document.documentElement.removeAttribute('data-cleanbird-panel-open');
  }

  function clampQuickButtonPoint(x, y) {
    const width = settingsButton?.offsetWidth || 50;
    const height = settingsButton?.offsetHeight || 50;
    const maxX = Math.max(QUICK_BUTTON_INSET, window.innerWidth - width - QUICK_BUTTON_INSET);
    const maxY = Math.max(QUICK_BUTTON_INSET, window.innerHeight - height - QUICK_BUTTON_INSET);
    return {
      x: Math.max(QUICK_BUTTON_INSET, Math.min(maxX, x)),
      y: Math.max(QUICK_BUTTON_INSET, Math.min(maxY, y)),
      maxX,
      maxY
    };
  }

  function setQuickButtonPoint(x, y) {
    if (!settingsButton) return;
    const point = clampQuickButtonPoint(x, y);
    settingsButton.style.left = `${Math.round(point.x)}px`;
    settingsButton.style.top = `${Math.round(point.y)}px`;
    settingsButton.style.right = 'auto';
    settingsButton.style.bottom = 'auto';
  }

  function applyQuickButtonPosition() {
    if (!settingsButton) return;
    const width = settingsButton.offsetWidth || 50;
    const height = settingsButton.offsetHeight || 50;
    const min = QUICK_BUTTON_INSET;
    const maxX = Math.max(min, window.innerWidth - width - min);
    const maxY = Math.max(min, window.innerHeight - height - min);
    const ratio = Math.max(0, Math.min(1, quickButtonPosition.ratio));
    let x = min + (maxX - min) * ratio;
    let y = min + (maxY - min) * ratio;

    if (quickButtonPosition.edge === 'left') x = min;
    if (quickButtonPosition.edge === 'right') x = maxX;
    if (quickButtonPosition.edge === 'top') y = min;
    if (quickButtonPosition.edge === 'bottom') y = maxY;
    setQuickButtonPoint(x, y);
  }

  function snapQuickButtonToNearestEdge() {
    if (!settingsButton) return;
    const rect = settingsButton.getBoundingClientRect();
    const x = Number.parseFloat(settingsButton.style.left) || rect.left;
    const y = Number.parseFloat(settingsButton.style.top) || rect.top;
    const width = settingsButton.offsetWidth || 50;
    const height = settingsButton.offsetHeight || 50;
    const distances = {
      left: x,
      right: window.innerWidth - x - width,
      top: y,
      bottom: window.innerHeight - y - height
    };
    const edge = Object.keys(distances).reduce((nearest, candidate) =>
      distances[candidate] < distances[nearest] ? candidate : nearest
    );
    const point = clampQuickButtonPoint(x, y);
    const verticalRange = Math.max(1, point.maxY - QUICK_BUTTON_INSET);
    const horizontalRange = Math.max(1, point.maxX - QUICK_BUTTON_INSET);
    const ratio = edge === 'left' || edge === 'right'
      ? (point.y - QUICK_BUTTON_INSET) / verticalRange
      : (point.x - QUICK_BUTTON_INSET) / horizontalRange;
    saveQuickButtonPosition({ edge, ratio });
    applyQuickButtonPosition();
  }

  function installQuickButtonDragging(button) {
    let drag = null;

    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      const rect = button.getBoundingClientRect();
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        moved: false
      };
      button.setPointerCapture(event.pointerId);
    });

    button.addEventListener('pointermove', event => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
      drag.moved = true;
      button.dataset.cleanbirdDragging = 'true';
      event.preventDefault();
      setQuickButtonPoint(event.clientX - drag.offsetX, event.clientY - drag.offsetY);
    });

    const finishDrag = event => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      delete button.dataset.cleanbirdDragging;
      try { button.releasePointerCapture(event.pointerId); } catch (_) {}
      if (moved) {
        suppressQuickButtonClick = true;
        snapQuickButtonToNearestEdge();
        setTimeout(() => { suppressQuickButtonClick = false; }, 0);
      }
    };

    button.addEventListener('pointerup', finishDrag);
    button.addEventListener('pointercancel', finishDrag);
    button.addEventListener('click', event => {
      if (suppressQuickButtonClick) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      openPanel();
    });
  }

  function resetQuickButtonPosition() {
    saveQuickButtonPosition(QUICK_BUTTON_DEFAULT);
    applyQuickButtonPosition();
  }

  function importCustomImage(key, file) {
    if (!CUSTOM_IMAGE_FIELDS.some(field => field.key === key) || !file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      window.alert('Choose a PNG, JPG, WebP, or SVG image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      window.alert('Choose an image smaller than 3 MB.');
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      const value = typeof reader.result === 'string' && reader.result.startsWith('data:image/')
        ? reader.result
        : '';
      if (!value) return;
      customImages[key] = value;
      try { GM_setValue(`customImage.${key}`, value); } catch (_) {}
      applyCustomAppearance();
      refreshCustomMenuItem();
      renderCustomAppearance();
    });
    reader.readAsDataURL(file);
  }

  function clearCustomImage(key) {
    if (!CUSTOM_IMAGE_FIELDS.some(field => field.key === key)) return;
    customImages[key] = '';
    try { GM_setValue(`customImage.${key}`, ''); } catch (_) {}
    applyCustomAppearance();
    refreshCustomMenuItem();
    renderCustomAppearance();
  }

  function renderCustomAppearance() {
    if (!panel) return;
    for (const field of CUSTOM_IMAGE_FIELDS) {
      const preview = panel.querySelector(`[data-appearance-preview="${field.key}"]`);
      const clear = panel.querySelector(`[data-clear-image="${field.key}"]`);
      if (!preview || !clear) continue;
      preview.replaceChildren();
      if (customImages[field.key]) {
        const image = document.createElement('img');
        image.src = customImages[field.key];
        image.alt = '';
        preview.appendChild(image);
        clear.disabled = false;
      } else {
        const text = document.createElement('span');
        text.textContent = 'Default';
        preview.appendChild(text);
        clear.disabled = true;
      }
    }
  }

  function updateQuickButtonIcon() {
    if (!settingsButton) return;
    const source = customImages.quickIcon;
    const current = settingsButton.querySelector('.cleanbird-quick-icon');
    if (source) {
      if (current?.src === source) return;
      const image = document.createElement('img');
      image.className = 'cleanbird-quick-icon';
      image.src = source;
      image.alt = '';
      settingsButton.replaceChildren(image);
    } else if (current || settingsButton.textContent !== '⚙') {
      settingsButton.textContent = '⚙';
    }
  }

  function ensureCustomFavicon() {
    const source = customImages.favicon;
    const head = document.head || document.querySelector('head');

    if (!head) return;

    const managedIds = [
      'cleanbird-custom-favicon',
      'cleanbird-custom-favicon-shortcut'
    ];

    if (!source) {
      for (const id of managedIds) {
        document.getElementById(id)?.remove();
      }
      return;
    }

    const ensureLink = (id, rel) => {
      let link = document.getElementById(id);
      if (!link) {
        link = document.createElement('link');
        link.id = id;
        head.appendChild(link);
      }
      if (link.getAttribute('rel') !== rel) link.setAttribute('rel', rel);
      if (link.getAttribute('href') !== source) link.setAttribute('href', source);
      link.dataset.cleanbirdFavicon = 'true';
      return link;
    };

    ensureLink('cleanbird-custom-favicon', 'icon');
    ensureLink('cleanbird-custom-favicon-shortcut', 'shortcut icon');

    // X can rewrite favicon nodes during SPA navigation. Keep every active
    // icon link pointed at the selected Cleanbird image instead of letting X
    // win later in the page lifecycle.
    for (const link of head.querySelectorAll(
      'link[rel~="icon"], link[rel="shortcut icon"]'
    )) {
      if (link.getAttribute('href') !== source) {
        link.setAttribute('href', source);
      }
    }
  }

  function queueFaviconGuard() {
    if (faviconGuardQueued) return;
    faviconGuardQueued = true;
    requestAnimationFrame(() => {
      faviconGuardQueued = false;
      ensureCustomFavicon();
    });
  }

  function installFaviconGuard() {
    const head = document.head || document.querySelector('head');
    if (!head || faviconGuardObserver) return;

    faviconGuardObserver = new MutationObserver(queueFaviconGuard);
    faviconGuardObserver.observe(head, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href', 'rel']
    });

    window.addEventListener('popstate', queueFaviconGuard);
    window.addEventListener('hashchange', queueFaviconGuard);
    window.addEventListener('pageshow', queueFaviconGuard);

    setInterval(queueFaviconGuard, 2500);
    queueFaviconGuard();
  }

  function applyCustomAppearance() {
    const root = document.documentElement;
    const headerLogo = customImages.headerLogo;
    root.toggleAttribute('data-cleanbird-custom-header-logo', Boolean(headerLogo));
    if (headerLogo) {
      root.style.setProperty('--cleanbird-custom-header-logo', `url("${headerLogo}")`);
    } else {
      root.style.removeProperty('--cleanbird-custom-header-logo');
    }

    ensureCustomFavicon();
    updateQuickButtonIcon();
  }

  function applyCustomMenuIcon(item) {
    if (!customImages.menuIcon || !item) return;
    const oldIcon = item.querySelector('svg');
    if (!oldIcon) return;
    const image = document.createElement('img');
    image.className = 'cleanbird-menu-icon';
    image.src = customImages.menuIcon;
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    oldIcon.replaceWith(image);
  }

  function refreshCustomMenuItem() {
    for (const item of document.querySelectorAll('[data-cleanbird-menu-item="true"]')) item.remove();
    queueScan();
  }

  function resetSettings() {
    for (const [key, value] of Object.entries(DEFAULTS)) {
      try { if (typeof GM_setValue === 'function') GM_setValue(key, value); } catch (_) {}
    }
    settings = { ...DEFAULTS };
    saveTabOrder([]);
    resetQuickButtonPosition();
    applySettings();
    openPanel();
  }

  function hideElement(element) {
    if (!element || element.closest(OWN_UI) || element === getPrimaryColumn() || (getPrimaryColumn() && element.contains(getPrimaryColumn())) || element.matches('html, body, main, [role="main"], [data-testid="primaryColumn"], [role="tablist"]')) return;
    if (element.querySelector('main, [data-testid="primaryColumn"], [role="tablist"]')) return;
    // Do not hide native modal roots, their containing layers, or any
    // part of a recognized Premium dialog. Native dismissal owns cleanup.
    if (element.matches(PREMIUM_DIALOG_SELECTOR) || element.querySelector(PREMIUM_DIALOG_SELECTOR)) return;
    const nativeDialog = element.closest(PREMIUM_DIALOG_SELECTOR);
    if (nativeDialog && premiumNagCopy(nativeDialog)) return;
    if (pendingHidden) pendingHidden.add(element);
    else if (element.dataset.cleanbirdHidden !== 'true') element.dataset.cleanbirdHidden = 'true';
  }

  function showElement(element) {
    // Every active rule contributes to the same scan. One rule must not undo another.
    if (!pendingHidden && element?.dataset.cleanbirdHidden === 'true') delete element.dataset.cleanbirdHidden;
  }

  function commitHidden() {
    const active = pendingHidden;
    pendingHidden = null;
    for (const old of document.querySelectorAll('[data-cleanbird-hidden="true"]')) {
      if (!active.has(old)) delete old.dataset.cleanbirdHidden;
    }
    for (const element of active) {
      if (element.isConnected && element.dataset.cleanbirdHidden !== 'true') element.dataset.cleanbirdHidden = 'true';
    }
  }

  function ownPostHeader(article) {
    const own = node => node.closest(TWEET) === article &&
      !node.closest('[data-testid="quoteTweet"], [data-testid="card.wrapper"], blockquote');
    const native = [...article.querySelectorAll('[data-testid="User-Name"]')].find(own);
    if (native) return native;
    const semantic = [...article.querySelectorAll('header')].find(own);
    if (semantic) return semantic;
    // A semantic post's author and timestamp typically share a small header.
    const stamp = [...article.querySelectorAll('time')].find(own);
    for (let n = stamp?.parentElement, depth = 0; n && n !== article && depth < 5; n = n.parentElement, depth++) {
      if (n.querySelector('p, video, [role="group"], blockquote, ' + TWEET)) break;
      if ([...n.querySelectorAll('a[href]')].some(a => /^\/[a-z0-9_]{1,15}\/?$/i.test(a.getAttribute('href') || ''))) return n;
    }
    return null;
  }

  function getPostId(article) {
    const header = ownPostHeader(article);
    const link = header && [...header.querySelectorAll('a[href*="/status/"]')].find(a => /\/status\/\d+/.test(a.getAttribute('href') || ''));
    const timeLink = [...article.querySelectorAll('time')].find(t => t.closest(TWEET) === article && !t.closest('[data-testid="quoteTweet"], [data-testid="card.wrapper"]'))?.closest('a[href]');
    return (link?.getAttribute('href') || timeLink?.getAttribute('href') || '').match(/\/status\/(\d+)/)?.[1] || '';
  }

  function postRow(article) {
    const cell = article.closest(CELL);
    if (cell && cell.querySelectorAll(TWEET).length === 1 && !cell.querySelector('[role="tablist"], [data-testid="tweetTextarea_0"]')) return cell;
    const li = article.closest('li');
    if (li && li.querySelectorAll(TWEET).length === 1 && !li.querySelector('[role="tablist"], [contenteditable="true"]')) return li;
    return article;
  }

  function hidePost(article) {
    // Let X keep the virtualized row node; collapse the row through CSS, never remove it.
    hideElement(postRow(article));
  }

  function moduleLabel(cell) {
    if (cell.querySelector(`${TWEET}, [data-testid="tweetTextarea_0"], [role="tablist"]`)) return '';
    const heading = cell.querySelector('h1, h2, h3, [role="heading"]');
    return normalizedText(heading || cell);
  }

  function isComposerBoundary(node, primary) {
    return !node || node === primary || node.matches('main, [role="main"], [data-testid="primaryColumn"], [role="tablist"], [role="dialog"], [aria-modal="true"]') ||
      Boolean(node.querySelector(`${TWEET}, [role="tablist"], [data-testid="cellInnerDiv"], [role="region"], [aria-label^="Timeline:"]`));
  }

  function normalizedText(element) {
    return String(element?.textContent || '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function isVisibleElement(element) {
    if (!element || !element.isConnected || !element.getClientRects().length) return false;
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }

  function updateOverlayState() {
    const selectors = [
      '[role="dialog"]',
      '[aria-modal="true"]',
      '[role="menu"]',
      '[data-testid*="photoViewer" i]',
      '[data-testid*="sheetDialog" i]',
      '[data-testid*="confirmationSheet" i]'
    ];
    const visibleOverlays = [...document.querySelectorAll(selectors.join(','))].filter(element =>
      !element.closest('#cleanbird-settings') && isVisibleElement(element)
    );
    const nativeOverlayOpen = Boolean(document.fullscreenElement) || visibleOverlays.length > 0;
    document.documentElement.toggleAttribute('data-cleanbird-native-overlay', nativeOverlayOpen);
  }

  function updateAccountPopup() {
    for (const oldMenu of document.querySelectorAll('[data-cleanbird-account-menu="true"]')) {
      delete oldMenu.dataset.cleanbirdAccountMenu;
    }

    const candidates = document.querySelectorAll(
      '[role="menu"], [data-testid="Dropdown"], [data-testid*="accountSwitcher" i]'
    );
    for (const candidate of candidates) {
      const text = normalizedText(candidate);
      if (text.includes('add an existing account') && text.includes('log out')) {
        candidate.dataset.cleanbirdAccountMenu = 'true';
      }
    }
  }

  // Premium nags must be dismissed through X's own close handler. Hiding
  // a modal leaves its backdrop, scroll lock and React focus trap alive.
  const PREMIUM_DIALOG_SELECTOR = '[role="dialog"], [aria-modal="true"], [data-testid="sheetDialog"], [data-testid="confirmationSheet"]';
  const PREMIUM_CLOSE_SELECTOR = 'button, [role="button"], a[href]';
  const premiumDismissAttempts = new WeakMap();
  let premiumIntentUntil = 0;
  let premiumReturnRoute = '';
  let premiumRouteObservedAt = 0;
  let premiumDismissed = 0;
  let premiumRouteReturns = 0;

  function isPremiumSignupRoute(route) {
    return /^\/i\/premium_sign_up(?:[/?#]|$)/i.test(String(route || ''));
  }

  function isPremiumRoute(route) {
    return /^\/i\/(?:premium(?:_sign_up|-business)?|verified-orgs-signup)(?:[/?#]|$)/i.test(String(route || ''));
  }

  function premiumNagCopy(node) {
    if (!node || node.closest(OWN_UI + ', ' + TWEET)) return false;
    // Never interpret a user's post, composer, message or editable content as a nag.
    if (node.querySelector(TWEET + ', [contenteditable="true"], textarea, [data-testid="tweetTextarea_0"]')) return false;
    const copy = normalizedText(node);
    const title = [...node.querySelectorAll('h1,h2,h3,[role="heading"],span,div')].some(el =>
      normalizedText(el) === 'the ultimate ai subscription' &&
      ![...el.children].some(child => normalizedText(child) === 'the ultimate ai subscription'));
    const tierCount = ['plus', 'premium', 'super', 'ultra'].filter(tier =>
      new RegExp('\\b' + tier + '\\b', 'i').test(copy)).length;
    if (title && tierCount >= 2) return true;
    // Legacy upsells require both a recognizable headline and subscription CTA.
    const legacy = [...node.querySelectorAll('h1,h2,h3,[role="heading"],span')].some(el =>
      /^(subscribe to (?:x )?premium|upgrade to (?:x )?premium|unlock more with (?:x )?premium|get (?:x )?premium)$/.test(normalizedText(el)));
    return legacy && [...node.querySelectorAll(PREMIUM_CLOSE_SELECTOR)].some(el =>
      /^(subscribe(?: now)?|upgrade(?: now)?|get premium|get x premium)$/.test(normalizedText(el)));
  }

  function premiumCloseControl(node) {
    return [...node.querySelectorAll(PREMIUM_CLOSE_SELECTOR)].find(el => {
      if (el.matches(':disabled, [aria-disabled="true"]') || !isVisibleElement(el)) return false;
      const label = (el.getAttribute('aria-label') || el.getAttribute('title') || normalizedText(el)).trim().toLowerCase();
      const id = (el.getAttribute('data-testid') || '').toLowerCase();
      // No generic "back", primary CTA or arbitrary button clicks.
      return /^(close(?: dialog| modal| subscription)?|dismiss|not now|no thanks|maybe later)$/.test(label) ||
        /^(app-bar-close|closebutton|close-button|sheetdialogclose|modalclose|dismissbutton)$/.test(id);
    });
  }

  function premiumNagDialogs() {
    const candidates = [...document.querySelectorAll(PREMIUM_DIALOG_SELECTOR)];
    // Some X experiments use a fixed portal without ARIA dialog semantics.
    // Inspect only direct portal children, never the timeline or whole page.
    const layers = document.querySelector('#layers');
    if (layers) candidates.push(...[...layers.children].filter(node =>
      !node.querySelector(PREMIUM_DIALOG_SELECTOR) &&
      !node.matches('main, [role="main"]') && !node.querySelector('main, [role="main"]')));
    const matching = candidates.filter(premiumNagCopy);
    return matching.filter(node => !matching.some(other => other !== node && node.contains(other)));
  }

  function installPremiumNavigationGuard() {
    const noteIntent = event => {
      if (!event.isTrusted) return;
      if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
      const target = event.target?.closest?.(PREMIUM_CLOSE_SELECTOR);
      if (!target || target.closest(OWN_UI)) return;
      const href = target.getAttribute('href') || '';
      let path = '';
      try { const url = new URL(href, location.href); if (url.origin === location.origin) path = url.pathname; } catch (_) {}
      const label = normalizedText(target);
      if (isPremiumRoute(path) || /^(premium|x premium|premium business|subscribe(?: to (?:x )?premium)?|upgrade(?: to (?:x )?premium)?|get (?:x )?premium)$/.test(label)) {
        premiumIntentUntil = Date.now() + 10000;
        premiumReturnRoute = '';
      }
    };
    document.addEventListener('click', noteIntent, true);
    document.addEventListener('keydown', noteIntent, true);
  }

  function observePremiumRoute(previous, next) {
    if (!isPremiumSignupRoute(next)) {
      premiumReturnRoute = '';
      return;
    }
    if (previous && previous.startsWith('/') && !previous.startsWith('//') &&
        !isPremiumRoute(previous) && !/^\/(?:i\/flow|login|logout)(?:[/?#]|$)/i.test(previous) &&
        Date.now() >= premiumIntentUntil) {
      premiumReturnRoute = previous;
      premiumRouteObservedAt = Date.now();
    }
  }

  function updatePremiumDialogs() {
    if (!settings.hidePremium || Date.now() < premiumIntentUntil) return;
    // Do not auto-close a direct or intentionally opened subscription page.
    if (isPremiumRoute(location.pathname) && !premiumReturnRoute) return;
    const dialogs = premiumNagDialogs();
    // A legitimate top-level dialog (composer, media viewer, etc.) wins.
    const other = [...document.querySelectorAll(PREMIUM_DIALOG_SELECTOR)].some(node =>
      !node.closest(OWN_UI) && isVisibleElement(node) &&
      !dialogs.some(nag => nag.contains(node) || node.contains(nag)));
    if (other || (panel && !panel.hidden) || document.fullscreenElement) return;
    for (const dialog of dialogs) {
      const close = premiumCloseControl(dialog);
      if (!close || premiumDismissAttempts.get(dialog) === close) continue;
      premiumDismissAttempts.set(dialog, close);
      recordBlockedElement('clutter', dialog, 'premium-dialog-dismissed');
      premiumDismissed++;
      close.click();
      // Let X unwind all its own locks; never delete its portal or unlock
      // the document globally. Re-scan after the native handler settles.
      setTimeout(queueScan, 300);
      return;
    }
    // A full-page, unsolicited SPA signup route may have no usable close.
    // Leave explicit/direct visits alone; return only to a route we observed
    // in this tab and only after matching actual promotional page content.
    if (premiumReturnRoute && isPremiumSignupRoute(location.pathname) &&
        Date.now() - premiumRouteObservedAt > 1200) {
      const main = document.querySelector('main, [role="main"]');
      // For the full-screen portal variant the known promo dialog is the
      // scope. Prefer its own close above, with time for it to complete.
      if ((main && premiumNagCopy(main)) || dialogs.length) {
        const previous = premiumReturnRoute;
        premiumReturnRoute = '';
        premiumRouteReturns++;
        location.replace(previous);
      }
    }
  }

  function updatePremiumNags() {
    const activeNags = new Set();

    if (settings.hidePremium) {
      const primary = getPrimaryColumn();
      if (primary) {
        const markers = [...primary.querySelectorAll(
          'span, strong, button, [role="button"], a, [role="link"]'
        )].filter(element => {
          if (element.closest(`${TWEET}, ${OWN_UI}`)) return false;
          const text = normalizedText(element);
          return text === 'get verified' ||
            text.includes('verified yet') ||
            text.includes('access your post analytics') ||
            text.includes('unlock advanced analytics with x premium');
        });

        for (const marker of markers) {
          let node = marker.parentElement;
          while (node && node !== primary && !isComposerBoundary(node, primary)) {
            const text = normalizedText(node);
            const hasVerificationCopy = text.includes('verified yet') &&
              text.includes('get verified');
            const hasAnalyticsCopy = text.includes('access your post analytics') &&
              text.includes('unlock advanced analytics') &&
              text.includes('x premium');
            if (hasVerificationCopy || hasAnalyticsCopy) {
              node.dataset.cleanbirdPremiumNag = 'true';
              activeNags.add(node);
              recordBlockedElement('clutter', node);
              hideElement(node);
              break;
            }
            node = node.parentElement;
          }
        }
      }
    }

    if (settings.hidePremium) {
      const scope = getPrimaryColumn() || document.querySelector('main, [role="main"]');
      if (scope) {
        const labels = [...scope.querySelectorAll('h1,h2,h3,h4,[role="heading"],span,strong,div')]
          .filter(el => normalizedText(el) === 'access your post analytics' &&
            !el.closest(OWN_UI) &&
            ![...el.children].some(child => normalizedText(child) === 'access your post analytics'));
        for (const label of labels) {
          for (let n = label.parentElement, depth = 0; n && n !== scope && depth < 8; n = n.parentElement, depth++) {
            if (n.matches(TWEET + ', [role="dialog"], [role="group"]') || n.querySelector(TWEET)) break;
            const txt = normalizedText(n);
            const upsell = /unlock advanced analytics with (?:x premium|premium|plus)\b/.test(txt);
            const learn = [...n.querySelectorAll('button,a,[role="button"],[role="link"]')]
              .some(el => normalizedText(el) === 'learn more');
            if (!upsell || !learn) continue;
            // Do not hide an ancestor that includes the post text, identity or engagement.
            if (n.querySelector('[data-testid="tweetText"],[data-testid="User-Name"],[role="group"],a[href*="/status/"]')) break;
            if (txt.length > 240) break;
            n.dataset.cleanbirdPremiumNag = 'true';
            activeNags.add(n);
            recordBlockedElement('clutter', n, 'analytics-upsell');
            hideElement(n);
            break;
          }
        }
      }
    }

    // The new semantic sidebar is an ASIDE outside MAIN. Hide only its
    // specific subscription card, never the whole sidebar or the news list.
    const sidebar = getSidebarColumn();
    if (settings.hidePremium && sidebar) {
      const labels = [...sidebar.querySelectorAll('h1,h2,h3,h4,[role="heading"],span,strong,div')]
        .filter(el => normalizedText(el) === 'subscribe to premium' &&
          ![...el.children].some(child => normalizedText(child) === 'subscribe to premium'));
      for (const label of labels) {
        for (let n = label.parentElement, depth = 0; n && n !== sidebar && depth < 8; n = n.parentElement, depth++) {
          const txt = normalizedText(n);
          if (/today.s news|what.s happening/.test(txt) || n.querySelector('article,[role="article"]')) break;
          const subscribe = [...n.querySelectorAll('a,button,[role="button"],[role="link"]')]
            .some(el => /^(subscribe|subscribe now)$/i.test(normalizedText(el)));
          if (subscribe && txt.includes('subscribe to premium')) {
            n.dataset.cleanbirdPremiumNag = 'true';
            activeNags.add(n);
            recordBlockedElement('clutter', n, 'premium-sidebar-card');
            hideElement(n);
            break;
          }
        }
      }
    }

    for (const oldNag of document.querySelectorAll('[data-cleanbird-premium-nag="true"]')) {
      if (activeNags.has(oldNag)) continue;
      showElement(oldNag);
      delete oldNag.dataset.cleanbirdPremiumNag;
    }
  }

  function isPostRoute(route) {
    return /\/status\/\d+(?:[/?#]|$)/i.test(String(route || ''));
  }

  function rememberNonPostRoute(route) {
    if (!route || !String(route).startsWith('/') || isPostRoute(route)) return;
    try { sessionStorage.setItem(LAST_NON_POST_ROUTE_KEY, route); } catch (_) {}
  }

  function loadBackFallbackRoute() {
    return loadRememberedNonPostRoute() || '/home';
  }

  function loadRememberedNonPostRoute() {
    try {
      const route = sessionStorage.getItem(LAST_NON_POST_ROUTE_KEY) || '';
      if (route.startsWith('/') && !isPostRoute(route)) return route;
    } catch (_) {}
    return '';
  }

  function isLikelyPostBackControl(control) {
    if (!control || control.closest('[role="dialog"], [aria-modal="true"]')) return false;
    if (control.dataset.cleanbirdPostBack === 'true') return true;
    const aria = (control.getAttribute('aria-label') || '').toLowerCase();
    const testId = (control.getAttribute('data-testid') || '').toLowerCase();
    return aria.includes('back') || testId.includes('back');
  }

  function findPostHeading() {
    const root = document.querySelector('main, [role="main"]') || document.body;
    if (!root) return null;
    const headings = [...root.querySelectorAll('h1, h2, h3, [role="heading"]')]
      .filter(heading => normalizedText(heading) === 'post' && isVisibleElement(heading))
      .sort((first, second) => first.getBoundingClientRect().top - second.getBoundingClientRect().top);
    return headings[0] || null;
  }

  function findTopPageHeading() {
    const root = document.querySelector('main, [role="main"]');
    if (!root) return null;
    return [...root.querySelectorAll('h1, h2, h3, [role="heading"]')]
      .filter(heading => {
        if (!isVisibleElement(heading) || heading.closest('article[data-testid="tweet"]')) return false;
        const rect = heading.getBoundingClientRect();
        return normalizedText(heading) && rect.top < 260;
      })
      .sort((first, second) => {
        const firstRect = first.getBoundingClientRect();
        const secondRect = second.getBoundingClientRect();
        return firstRect.top - secondRect.top || firstRect.left - secondRect.left;
      })[0] || null;
  }

  function findPostBackArrow(heading) {
    const headingRect = heading.getBoundingClientRect();
    const root = document.querySelector('main, [role="main"]') || document.body;
    return [...root.querySelectorAll('svg')]
      .filter(svg => {
        if (!isVisibleElement(svg)) return false;
        const rect = svg.getBoundingClientRect();
        const verticalDistance = Math.abs(
          (rect.top + rect.height / 2) - (headingRect.top + headingRect.height / 2)
        );
        return rect.width > 0 && rect.height > 0 && rect.width <= 52 && rect.height <= 52 &&
          verticalDistance <= 38 && rect.right <= headingRect.left + 8 &&
          headingRect.left - rect.right <= 180;
      })
      .sort((first, second) => {
        const firstRect = first.getBoundingClientRect();
        const secondRect = second.getBoundingClientRect();
        return (headingRect.left - firstRect.right) - (headingRect.left - secondRect.right);
      })[0] || null;
  }

  function findNativePageBackControl() {
    return [...document.querySelectorAll('button, a, [role="button"]')]
      .filter(control => {
        if (control.id === 'cleanbird-post-back-overlay' || !isVisibleElement(control) ||
            control.closest('[role="dialog"], [aria-modal="true"]')) return false;
        const aria = (control.getAttribute('aria-label') || '').toLowerCase();
        const testId = (control.getAttribute('data-testid') || '').toLowerCase();
        const rect = control.getBoundingClientRect();
        const isBack = aria.includes('back') || testId.includes('back');
        const isTopLeftClose = aria === 'close' && rect.left < 100;
        return (isBack || isTopLeftClose) && rect.width > 0 && rect.height > 0 &&
          rect.width <= 72 && rect.height <= 72 && rect.top < 260;
      })
      .sort((first, second) => {
        const firstRect = first.getBoundingClientRect();
        const secondRect = second.getBoundingClientRect();
        return firstRect.top - secondRect.top || firstRect.left - secondRect.left;
      })[0] || null;
  }

  function findCurrentBackTarget() {
    const heading = findPostHeading() || findTopPageHeading();
    const arrow = heading ? findPostBackArrow(heading) : null;
    const nativeControl = arrow?.closest('button, a, [role="button"]') || findNativePageBackControl();
    return { heading, arrow, nativeControl };
  }

  function positionPostBackOverlay(overlay, heading, arrow) {
    const headingRect = heading.getBoundingClientRect();
    const arrowRect = arrow?.getBoundingClientRect();
    const centerX = arrowRect
      ? arrowRect.left + arrowRect.width / 2
      : Math.max(22, headingRect.left - 68);
    const centerY = arrowRect
      ? arrowRect.top + arrowRect.height / 2
      : headingRect.top + headingRect.height / 2;
    overlay.style.left = `${Math.round(centerX - 22)}px`;
    overlay.style.top = `${Math.round(centerY - 22)}px`;
  }

  function positionBackOverlayOverControl(overlay, control) {
    const rect = control.getBoundingClientRect();
    overlay.style.left = `${Math.round(rect.left + rect.width / 2 - 22)}px`;
    overlay.style.top = `${Math.round(rect.top + rect.height / 2 - 22)}px`;
  }

  function ensurePostBackOverlay() {
    let overlay = document.querySelector('#cleanbird-post-back-overlay');
    for (const oldControl of document.querySelectorAll('[data-cleanbird-post-back="true"]:not(#cleanbird-post-back-overlay)')) {
      delete oldControl.dataset.cleanbirdPostBack;
    }
    const { heading, arrow, nativeControl } = findCurrentBackTarget();
    if (!nativeControl && (!heading || !isPostRoute(`${location.pathname}${location.search}`))) {
      overlay?.remove();
      return;
    }

    if (nativeControl) {
      nativeControl.dataset.cleanbirdPostBack = 'true';
      if (!nativeControl.getAttribute('title')) nativeControl.setAttribute('title', 'Back');
    }

    if (!overlay) {
      overlay = document.createElement('button');
      overlay.id = 'cleanbird-post-back-overlay';
      overlay.type = 'button';
      overlay.setAttribute('aria-label', 'Back');
      overlay.setAttribute('title', 'Back');
      overlay.dataset.cleanbirdPostBack = 'true';
      document.body.append(overlay);
    }
    if (nativeControl) positionBackOverlayOverControl(overlay, nativeControl);
    else positionPostBackOverlay(overlay, heading, arrow);
  }

  function updatePostBackControl() {
    ensurePostBackOverlay();
  }

  function installBackNavigationGuard() {
    const clickInternalRoute = route => {
      const link = [...document.querySelectorAll('a[href]')].find(candidate => {
        try {
          const url = new URL(candidate.href, location.href);
          return url.origin === location.origin && `${url.pathname}${url.search}` === route;
        } catch (_) {
          return false;
        }
      });
      if (!link) return false;
      link.click();
      return true;
    };

    document.addEventListener('click', event => {
      const route = `${location.pathname}${location.search}`;
      if (isPostRoute(route)) return;
      const target = event.target;
      const link = target?.closest?.('a[href]');
      const postCard = target?.closest?.('article[data-testid="tweet"]');
      let opensPost = Boolean(postCard);
      if (link) {
        try {
          const url = new URL(link.href, location.href);
          opensPost ||= url.origin === location.origin && isPostRoute(`${url.pathname}${url.search}`);
        } catch (_) {}
      }
      if (opensPost) rememberNonPostRoute(route);
    }, true);

    document.addEventListener('click', event => {
      const control = event.target?.closest?.('button, a, [role="button"]');
      if (!isLikelyPostBackControl(control)) return;

      const onPost = isPostRoute(`${location.pathname}${location.search}`);
      const fallback = loadBackFallbackRoute();
      const rememberedRoute = loadRememberedNonPostRoute();
      const currentRoute = `${location.pathname}${location.search}${location.hash}`;

      clearTimeout(backNavigationTimer);

      if (control.id !== 'cleanbird-post-back-overlay') {
        backNavigationTimer = setTimeout(() => {
          if (`${location.pathname}${location.search}${location.hash}` !== currentRoute) return;
          if (onPost && fallback !== currentRoute && clickInternalRoute(fallback)) return;
          if (history.length > 1) history.back();
        }, 650);
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      const { nativeControl } = findCurrentBackTarget();
      if (nativeControl) {
        nativeControl.click();
        return;
      }

      if (history.length > 1) history.back();
      else if (onPost && rememberedRoute) clickInternalRoute(fallback);

      backNavigationTimer = setTimeout(() => {
        const routeAfterAttempt = `${location.pathname}${location.search}${location.hash}`;
        if (routeAfterAttempt !== currentRoute) return;
        if (onPost && fallback !== currentRoute) clickInternalRoute(fallback);
      }, 650);
    }, true);
  }

  function isHomeSortMenuOpen() {
    return [...document.querySelectorAll('[role="menu"]')].some(menu => {
      if (!isVisibleElement(menu)) return false;
      const text = normalizedText(menu);
      return text.includes('sort by');
    });
  }

  function setManagedVisibility(selector, settingKey, attributeName) {
    const active = new Set();
    if (settings[settingKey]) {
      for (const element of document.querySelectorAll(selector)) {
        element.dataset[attributeName] = 'true';
        active.add(element);
        recordBlockedElement('clutter', element);
        hideElement(element);
      }
    }
    const cssAttr = attributeName.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`);
    for (const old of document.querySelectorAll(`[data-${cssAttr}=\"true\"]`)) {
      if (active.has(old)) continue;
      showElement(old);
      delete old.dataset[attributeName];
    }
  }

  function updateImportedTimelineControls() {
    // Home tab controls
    if (location.pathname === '/home') {
      for (const tab of document.querySelectorAll('[role="tab"]')) {
        const text = normalizeTabKey(tabLabel(tab));
        if (text === 'for you') {
          if (settings.hideForYouTab) {
            tab.dataset.cleanbirdForYouTab = 'true';
            const wrapper = tab.closest('[role="presentation"]');
            hideElement(wrapper && wrapper.querySelectorAll('[role="tab"]').length === 1 ? wrapper : tab);
          } else if (tab.dataset.cleanbirdForYouTab === 'true' || tab.closest('[data-cleanbird-for-you-tab="true"]')) {
            showElement(tab.closest('[role="presentation"]') || tab);
            delete tab.dataset.cleanbirdForYouTab;
          }
        }
      }
    }

    // "See new posts/tweets" floating controls
    for (const old of document.querySelectorAll('[data-cleanbird-see-new="true"]')) {
      showElement(old); delete old.dataset.cleanbirdSeeNew;
    }
    if (settings.hideSeeNewPosts) {
      for (const el of document.querySelectorAll('button, [role="button"]')) {
        const text = normalizedText(el);
        if (/^(?:see new (?:posts|tweets)|show \d+\+? (?:new )?(?:posts|tweets))$/i.test(text) && !el.closest(TWEET)) {
          el.dataset.cleanbirdSeeNew = 'true'; hideElement(el);
        }
      }
    }

    // Inline timeline prompts and algorithmic suggestion modules
    const promptPhrases = [
      'turn on notifications', 'subscribe to premium', 'get verified', 'follow some topics',
      'find people you know', 'who to follow', 'topics to follow'
    ];
    for (const cell of document.querySelectorAll('[data-testid="cellInnerDiv"]')) {
      if (cell.dataset.cleanbirdImportedPrompt === 'true' || cell.dataset.cleanbirdImportedDiscover === 'true') {
        showElement(cell);
        delete cell.dataset.cleanbirdImportedPrompt;
        delete cell.dataset.cleanbirdImportedDiscover;
      }
      const text = moduleLabel(cell);
      const hidePrompt = settings.hideInlinePrompts && promptPhrases.some(p => text.startsWith(p));
      const hideDiscover = (settings.hideDiscoverMore && (text.startsWith('discover more') || text.startsWith('you might like'))) ||
        (settings.hideMoreFromAuthor && text.startsWith('more from this author'));
      if (hidePrompt || hideDiscover) {
        if (hidePrompt) cell.dataset.cleanbirdImportedPrompt = 'true';
        if (hideDiscover) cell.dataset.cleanbirdImportedDiscover = 'true';
        recordBlockedElement('clutter', cell, `suggestion:${text.slice(0, 100)}`);
        hideElement(cell);
      }
    }

    // Explore/Search cleanup
    const onExplore = location.pathname.startsWith('/explore');
    for (const cell of document.querySelectorAll('[data-cleanbird-explore-content="true"]')) {
      showElement(cell); delete cell.dataset.cleanbirdExploreContent;
    }
    if (settings.hideExploreContents && onExplore) {
      const primary = getPrimaryColumn();
      for (const cell of primary?.querySelectorAll('[data-testid="cellInnerDiv"]') || []) {
        cell.dataset.cleanbirdExploreContent = 'true';
        hideElement(cell);
      }
    }

    if (settings.hideSearchSuggestions && location.pathname.startsWith('/search')) {
      for (const cell of document.querySelectorAll('[data-testid="cellInnerDiv"]')) {
        const text = moduleLabel(cell);
        if (text.startsWith('people to follow') || text.startsWith('you might like') || text.startsWith('topics')) {
          cell.dataset.cleanbirdImportedDiscover = 'true';
          hideElement(cell);
        }
      }
    }

    // Grok-authored posts and profile reposts
    for (const article of document.querySelectorAll(TWEET)) {
      if (article.dataset.cleanbirdGrokPost === 'true' || article.dataset.cleanbirdProfileRetweet === 'true') {
        showElement(article);
        delete article.dataset.cleanbirdGrokPost;
        delete article.dataset.cleanbirdProfileRetweet;
      }
      if (settings.hideGrokPosts) {
        const header = ownPostHeader(article);
        const authorLinks = [...(header?.querySelectorAll('a[href]') || [])];
        if (authorLinks.some(a => /^\/grok\/?$/i.test(a.getAttribute('href') || ''))) {
          article.dataset.cleanbirdGrokPost = 'true';
          recordBlockedElement('clutter', article, 'grok-authored-post');
          hidePost(article);
          continue;
        }
      }
      if (settings.hideProfileRetweets && /^\/[^/]+\/?$/.test(location.pathname) && location.pathname !== '/home') {
        const social = normalizedText(article.querySelector('[data-testid="socialContext"]'));
        if (/\breposted\b|\bretweeted\b/.test(social)) {
          article.dataset.cleanbirdProfileRetweet = 'true';
          hidePost(article);
        }
      }
    }
  }

  function updateImportedUiControls() {
    setManagedVisibility('[data-testid="SideNav_AccountSwitcher_Button"]', 'hideAccountSwitcher', 'cleanbirdImportedAccountSwitcher');
    setManagedVisibility('[data-testid="SideNav_NewTweet_Button"]', 'hideComposeButton', 'cleanbirdImportedCompose');

    // Timeline composer on Home (leave modal composers alone)
    for (const old of document.querySelectorAll('[data-cleanbird-timeline-composer="true"]')) {
      showElement(old); delete old.dataset.cleanbirdTimelineComposer;
    }
    if (settings.hideTimelineComposer && location.pathname === '/home') {
      const primary = getPrimaryColumn();
      for (const input of primary?.querySelectorAll('[data-testid="tweetTextarea_0"], [contenteditable="true"][role="textbox"]') || []) {
        if (input.closest(`${TWEET}, [role="dialog"], [aria-modal="true"]`)) continue;
        // Locate the smallest composer-only wrapper using structure, not current height.
        // A hidden composer has zero height; never use that to climb toward the feed.
        let block = input.parentElement;
        for (let depth = 0; depth < 12 && !isComposerBoundary(block, primary); depth++, block = block.parentElement) {
          if (!block.querySelector('[data-testid="tweetButtonInline"], [data-testid="tweetButton"], [data-testid="toolBar"]')) continue;
          block.dataset.cleanbirdTimelineComposer = 'true';
          hideElement(block);
          break;
        }
      }
    }

    // Verified tabs
    for (const tab of document.querySelectorAll('[role="tab"]')) {
      if (tab.dataset.cleanbirdVerifiedTab === 'true') { showElement(tab); delete tab.dataset.cleanbirdVerifiedTab; }
      if (settings.hideVerifiedTabs && normalizedText(tab) === 'verified') {
        tab.dataset.cleanbirdVerifiedTab = 'true'; hideElement(tab);
      }
    }

    // Hide specific nav/menu items by stable labels when hrefs are unavailable.
    const labelSettings = [
      ['hideListsNav', ['lists']], ['hideHistoryNav', ['history']], ['hideCreatorStudioNav', ['creator studio']],
      ['hideAdsNav', ['ads']], ['hideSpacesNav', ['create your space']], ['hideSubscriptions', ['subscriptions']],
      ['hidePremium', ['premium', 'premium business']], ['hideGrok', ['grok']], ['hideChat', ['chat', 'messages']],
      ['hideJobs', ['jobs']], ['hideCommunities', ['communities']], ['hideExploreNav', ['explore']]
    ];
    for (const root of new Set([getNavigationRoot(), ...document.querySelectorAll('[role="menu"]')].filter(Boolean))) {
      for (const item of root.querySelectorAll('a, [role="menuitem"], [role="link"]')) {
        const text = normalizedText(item);
        if (item.dataset.cleanbirdImportedMenu === 'true') { showElement(item); delete item.dataset.cleanbirdImportedMenu; }
        for (const [key, labels] of labelSettings) {
          if (settings[key] && labels.includes(text)) {
            item.dataset.cleanbirdImportedMenu = 'true'; hideElement(item); break;
          }
        }
      }
    }

    // Edit image controls without relying on generated classes.
    for (const old of document.querySelectorAll('[data-cleanbird-edit-image="true"]')) {
      showElement(old); delete old.dataset.cleanbirdEditImage;
    }
    if (settings.hideEditImage) {
      for (const el of document.querySelectorAll('button, [role="button"]')) {
        if (normalizedText(el) === 'edit image' || (el.getAttribute('aria-label') || '').toLowerCase().includes('edit image')) {
          el.dataset.cleanbirdEditImage = 'true'; hideElement(el);
        }
      }
    }
  }

  function semanticControlKind(control) {
    const label = (control.getAttribute('aria-label') || control.getAttribute('title') || '').trim().toLowerCase();
    const testId = (control.getAttribute('data-testid') || '').toLowerCase();
    if (/translat/.test(label + ' ' + testId)) return '';
    if (/grok/.test(testId) || /^(?:grok|ask grok|analyze with grok|explain with grok|grok analysis|enhance with grok)(?:\b|$)/.test(label)) return 'grok';
    if (/^(?:reply|replies|\d[\d,.]* repl(?:y|ies))(?:\b|$)/.test(label)) return 'reply';
    if (/^(?:repost|undo repost|retweet|\d[\d,.]* reposts?)(?:\b|$)/.test(label)) return 'repost';
    if (/^(?:like|unlike|\d[\d,.]* likes?)(?:\b|$)/.test(label)) return 'like';
    if (/^(?:bookmark|remove bookmark|\d[\d,.]* bookmarks?)(?:\b|$)/.test(label)) return 'bookmark';
    if (/^(?:share|share post|share this post)(?:\b|$)/.test(label)) return 'share';
    return '';
  }

  function updateSemanticPostControls() {
    const countSettings = { reply: 'hideReplyCounts', repost: 'hideRepostCounts', like: 'hideLikeCounts', bookmark: 'hideBookmarkCounts' };
    const active = new Set();
    for (const article of document.querySelectorAll(TWEET)) {
      for (const control of article.querySelectorAll('button, [role="button"]')) {
        if (control.closest(TWEET) !== article) continue;
        const kind = semanticControlKind(control);
        if ((kind === 'grok' && settings.hideGrok) ||
            (kind === 'bookmark' && settings.hideBookmarkButton) ||
            (kind === 'share' && settings.hideShareButton)) {
          hideElement(control);
          if (kind === 'grok') recordBlockedElement('clutter', control, 'grok-control');
        }
        if (!settings[countSettings[kind]]) continue;
        for (const span of control.querySelectorAll('span')) {
          if (!span.querySelector('svg') && /^\d[\d,.]*(?:[KMB])?$/i.test(span.textContent.trim())) active.add(span);
        }
      }
    }
    for (const old of document.querySelectorAll('[data-cleanbird-semantic-count]')) if (!active.has(old)) old.removeAttribute('data-cleanbird-semantic-count');
    for (const span of active) if (!span.hasAttribute('data-cleanbird-semantic-count')) span.setAttribute('data-cleanbird-semantic-count', 'true');
  }

  function updateImportedMetricControls() {
    const definitions = [
      ['reply', 'hideReplyCounts'], ['retweet', 'hideRepostCounts'], ['unretweet', 'hideRepostCounts'],
      ['like', 'hideLikeCounts'], ['unlike', 'hideLikeCounts'], ['bookmark', 'hideBookmarkCounts'], ['removeBookmark', 'hideBookmarkCounts']
    ];
    const active = new Set();
    for (const [testId, key] of definitions) {
      if (!settings[key]) continue;
      for (const control of document.querySelectorAll(`${TWEET} [data-testid="${testId}"]`)) {
        for (const span of control.querySelectorAll('span')) {
          if (/^(?:\d[\d,.]*|\d+(?:\.\d+)?[KMB])$/i.test((span.textContent || '').trim()) && !span.querySelector('svg')) {
            active.add(span);
          }
        }
      }
    }
    for (const old of document.querySelectorAll('[data-cleanbird-count-hidden]')) {
      if (!active.has(old)) old.removeAttribute('data-cleanbird-count-hidden');
    }
    for (const span of active) if (!span.hasAttribute('data-cleanbird-count-hidden')) span.setAttribute('data-cleanbird-count-hidden', 'true');
  }

  function getNavigationRoot() {
    const native = document.querySelector('header[role="banner"]');
    if (native && !getPrimaryColumn()?.contains(native)) return native;
    const marked = document.querySelector('[data-cleanbird-grid-slot="nav"]');
    if (marked) return marked;
    if (columnDiscovery.flatNav?.isConnected) return columnDiscovery.flatNav;
    const grid = columnDiscovery.grid || columnDiscovery.main || document.querySelector('main,[role="main"]');
    for (let p = grid?.parentElement; p && p !== document.body; p = p.parentElement) {
      const nav = [...p.children].find(n => !n.contains(grid) &&
        n.querySelector('a[href="/home"]') && n.querySelector('a[href="/notifications"], a[href="/explore"]'));
      if (nav) return nav;
    }
    return null;
  }

  function updateNavigation() {
    const header = getNavigationRoot();
    if (!header) return;
    for (const [key, paths] of Object.entries(NAV_RULES)) {
      for (const path of paths) {
        for (const link of header.querySelectorAll(`a[href^="${path}"]`)) {
          const href = link.getAttribute('href') || '';
          if (href !== path && !href.startsWith(path + '/') && !href.startsWith(path + '?')) continue;
          const item = link.closest('nav a, header a') || link;
          if (settings[key]) {
            if (key === 'hideGrok' || key === 'hideChat' || key === 'hidePremium') {
              recordBlockedElement('clutter', item, key === 'hideGrok' ? 'grok-control' : key === 'hideChat' ? 'chat-control' : 'premium-control');
            }
            hideElement(item);
          } else {
            showElement(item);
          }
        }
      }
    }
  }

  function updateMoreMenu() {
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      const items = [...menu.querySelectorAll('[role="menuitem"], a[href]')];
      for (const oldItem of menu.querySelectorAll('[data-cleanbird-premium-menu="true"]')) {
        showElement(oldItem);
        delete oldItem.dataset.cleanbirdPremiumMenu;
      }
      if (settings.hidePremium) {
        const menuEntries = [...new Set(items.map(item => item.closest('[role="menuitem"]') || item))];
        for (const item of menuEntries) {
          const link = item.matches('a[href]') ? item : item.querySelector('a[href]');
          const href = link?.getAttribute('href') || '';
          const text = normalizedText(item);
          if (href.startsWith('/i/premium') || href.startsWith('/i/verified-orgs') || text.includes('premium business')) {
            item.dataset.cleanbirdPremiumMenu = 'true';
            recordBlockedElement('clutter', item);
            hideElement(item);
          }
        }
      }

      const importedMenuRules = [
        ['hideListsNav', ['lists']],
        ['hideHistoryNav', ['history']],
        ['hideCreatorStudioNav', ['creator studio']],
        ['hideAdsNav', ['ads']],
        ['hideSpacesNav', ['create your space']],
        ['hideSubscriptions', ['subscriptions']]
      ];
      for (const item of items) {
        const row = item.closest('[role="menuitem"]') || item;
        const text = normalizedText(row);
        for (const [key, labels] of importedMenuRules) {
          if (settings[key] && labels.includes(text)) {
            row.dataset.cleanbirdImportedMenu = 'true';
            hideElement(row);
            break;
          }
        }
      }

      if (menu.querySelector('[data-cleanbird-menu-item="true"]')) continue;
      const settingsItem = items.find(item =>
        (item.textContent || '').trim().toLowerCase().includes('settings and privacy')
      );
      if (!settingsItem || !settingsItem.parentNode) continue;

      settingsItem.parentElement.dataset.cleanbirdMenuStack = 'true';

      const item = settingsItem.cloneNode(true);
      item.dataset.cleanbirdMenuItem = 'true';
      item.removeAttribute('href');
      item.setAttribute('role', 'menuitem');
      item.setAttribute('tabindex', '0');

      const label = [...item.querySelectorAll('span, div')]
        .filter(node => (node.textContent || '').trim().toLowerCase() === 'settings and privacy')
        .sort((first, second) => first.children.length - second.children.length)[0];
      if (label) label.textContent = 'Cleanbird settings';

      applyCustomMenuIcon(item);

      const open = event => {
        event.preventDefault();
        event.stopPropagation();
        const menu = item.closest('[role="menu"]');
        if (menu) {
          menu.dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Escape',
            code: 'Escape',
            bubbles: true,
            cancelable: true
          }));
        }
        openPanel();
      };
      item.addEventListener('click', open);
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') open(event);
      });
      settingsItem.parentNode.insertBefore(item, settingsItem);
    }
  }

  function updatePromotedPosts() {
    const active = new Set();
    if (settings.hideAds) {
      for (const article of document.querySelectorAll(TWEET)) {
        // A standalone post must remain accessible even if it was promoted in a feed.
        const currentId = location.pathname.match(/\/status\/(\d+)/)?.[1];
        if (currentId && getPostId(article) === currentId) continue;
        if (currentId && !getPostId(article)) continue;
        const row = postRow(article);
        const isContent = node => Boolean(node.closest('[data-testid="tweetText"], [data-testid="quoteTweet"], [data-testid="card.wrapper"], [data-testid="tweetPhoto"], [role="group"]'));
        const explicit = [...row.querySelectorAll('[data-testid="placementTracking"], [data-testid="promotedIndicator" i], [data-testid="promotedLabel" i], [data-testid="adBadge" i], [data-testid="adLabel" i]')]
          .some(node => !isContent(node) && (!node.closest(TWEET) || node.closest(TWEET) === article));
        const header = ownPostHeader(article);
        const badge = [...row.querySelectorAll('span, [aria-label], [title]')].some(node => {
          if (isContent(node) || node.closest('p, blockquote, a[href]') || (node.closest(TWEET) && node.closest(TWEET) !== article)) return false;
          const label = normalizedText(node);
          const aria = (node.getAttribute('aria-label') || node.getAttribute('title') || '').trim().toLowerCase();
          const adLabel = /^(ad|promoted|sponsored|advertisement)$/i;
          // Semantic posts have no tweetText marker. Only trust text badges
          // in the author header; an ordinary post containing "ad" isn't an ad.
          if (adLabel.test(aria)) return true;
          if (!header?.contains(node) && article.matches('[role="article"]:not([data-testid="tweet"])')) return false;
          return !node.querySelector('span, article, a, svg') && adLabel.test(label);
        });
        if (!explicit && !badge) continue;
        active.add(row);
        row.dataset.cleanbirdAd = 'true';
        recordBlockedElement('ads', article);
        hidePost(article);
      }
    }
    for (const old of document.querySelectorAll('[data-cleanbird-ad="true"]')) {
      if (!active.has(old)) delete old.dataset.cleanbirdAd;
    }
  }

  function updateSuggestionModules() {
    const phrases = [];
    if (settings.hideWhoToFollow) phrases.push('who to follow');
    if (settings.hideTopics) phrases.push('topics to follow', 'recommended topics');

    for (const cell of document.querySelectorAll('[data-testid="cellInnerDiv"]')) {
      if (cell.dataset.cleanbirdSuggestion === 'true') {
        showElement(cell);
        delete cell.dataset.cleanbirdSuggestion;
      }
      const text = moduleLabel(cell);
      if (phrases.some(phrase => text.startsWith(phrase))) {
        cell.dataset.cleanbirdSuggestion = 'true';
        recordBlockedElement('clutter', cell, `suggestion:${text.slice(0, 100)}`);
        hideElement(cell);
      }
    }
  }

  function updateFeedLayers() {
    const primary = getPrimaryColumn();
    const active = new Set();
    if (primary && settings.adaptiveWidth && document.documentElement.hasAttribute('data-cleanbird-layout-ready')) {
      if (columnDiscovery.method === 'semantic outer grid' &&
          /^\/[^/]+\/(?:followers|following|verified_followers|followers_you_follow)(?:\/|$)/i.test(location.pathname)) {
        // Followers pages contain user cards rather than posts. Release
        // the common list/tab wrappers, not the follow buttons themselves.
        for (const anchor of primary.querySelectorAll('[role="tablist"], [role="region"], [data-testid="UserCell"]')) {
          const start = anchor.matches('[data-testid="UserCell"]') ? anchor.parentElement : anchor;
          for (let layer = start; layer && layer !== primary; layer = layer.parentElement) {
            if (layer.matches('button,a,[role="button"],[role="dialog"]')) break;
            active.add(layer);
            if (layer.dataset.cleanbirdFeedLayer !== 'true') layer.dataset.cleanbirdFeedLayer = 'true';
          }
        }
      }
      const feedArticles = isPostRoute(location.pathname) ? TWEET + ', article' : TWEET;
      for (const article of primary.querySelectorAll(feedArticles)) {
        if (article.parentElement?.closest(feedArticles)) continue;
        for (let layer = article; layer && layer !== primary; layer = layer.parentElement) {
          active.add(layer);
          if (layer.dataset.cleanbirdFeedLayer !== 'true') layer.dataset.cleanbirdFeedLayer = 'true';
        }
      }
    }
    for (const old of document.querySelectorAll('[data-cleanbird-feed-layer]')) if (!active.has(old)) delete old.dataset.cleanbirdFeedLayer;
  }

  function updateCenteredFeedTweets() {
    for (const article of document.querySelectorAll('[data-cleanbird-feed-tweet="true"]')) {
      delete article.dataset.cleanbirdFeedTweet;
    }
    if (isPostRoute(`${location.pathname}${location.search}`)) return;

    const primary = getPrimaryColumn();
    if (!primary) return;
    for (const article of primary.querySelectorAll(TWEET)) {
      article.dataset.cleanbirdFeedTweet = 'true';
    }
  }

  function updateCenteredFeedMedia() {
    const centeredMedia = new Set();
    const centeredParents = new Set();

    const commonAncestor = elements => {
      let common = elements[0] || null;
      while (common && !elements.every(element => common.contains(element))) {
        common = common.parentElement;
      }
      return common;
    };

    if (settings.centerFeedImages) {
      const primary = getPrimaryColumn();
      for (const article of primary?.querySelectorAll('article[data-testid="tweet"]') || []) {
        const photos = [...article.querySelectorAll('[data-testid="tweetPhoto"]')]
          .filter(photo => photo.closest('article[data-testid="tweet"]') === article);
        let candidate = commonAncestor(photos);
        if (!candidate || candidate === article) continue;

        let node = candidate;
        let widerParent;
        for (let depth = 0; depth < 8; depth += 1) {
          const parent = node.parentElement;
          if (!parent || parent === article || parent.closest('article[data-testid="tweet"]') !== article) break;

          const nodeWidth = node.getBoundingClientRect().width;
          const parentWidth = parent.getBoundingClientRect().width;
          const containsPostContent = Boolean(parent.querySelector(
            '[data-testid="tweetText"], [data-testid="User-Name"], [role="group"]'
          ));
          if (nodeWidth > 0 && parentWidth > nodeWidth + 8) {
            widerParent = parent;
            if (!containsPostContent) centeredParents.add(parent);
            break;
          }

          if (containsPostContent) break;

          candidate = parent;
          node = parent;
        }

        if (!widerParent) continue;
        candidate.dataset.cleanbirdCenteredMedia = 'true';
        if (centeredParents.has(widerParent)) widerParent.dataset.cleanbirdCenteredMediaParent = 'true';
        centeredMedia.add(candidate);
      }
    }

    for (const oldMedia of document.querySelectorAll('[data-cleanbird-centered-media="true"]')) {
      if (!centeredMedia.has(oldMedia)) delete oldMedia.dataset.cleanbirdCenteredMedia;
    }
    for (const oldParent of document.querySelectorAll('[data-cleanbird-centered-media-parent="true"]')) {
      if (!centeredParents.has(oldParent)) delete oldParent.dataset.cleanbirdCenteredMediaParent;
    }
  }

  function updateNavLayout() {
    for (const oldStack of document.querySelectorAll('[data-cleanbird-nav-stack="true"]')) {
      delete oldStack.dataset.cleanbirdNavStack;
    }
    for (const oldHolder of document.querySelectorAll('[data-cleanbird-account-holder="true"]')) {
      delete oldHolder.dataset.cleanbirdAccountHolder;
    }
    if (!settings.stackAccount) return;

    const header = getNavigationRoot();
    if (!header) return;
    const controls = [...header.querySelectorAll('button, a, [role="button"]')];
    const postButton = header.querySelector('[data-testid="SideNav_NewTweet_Button"]') ||
      controls.find(el => /^(post|compose post|new post)$/i.test(normalizedText(el)) || /^(?:compose|new post)$/i.test(el.getAttribute('aria-label') || ''));
    const accountButton = header.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]') ||
      controls.find(el => /account (?:menu|switcher|options)|switch accounts|more account options/i.test(el.getAttribute('aria-label') || '') ||
        (el.matches('button,[role="button"]') && /(?:^|\s)@[a-z0-9_]{1,15}(?:\s|$)/i.test(el.textContent || '')));
    if (!postButton || !accountButton || postButton.contains(accountButton)) return;

    if (accountButton.parentElement && accountButton.parentElement !== header && !accountButton.parentElement.contains(postButton)) {
      accountButton.parentElement.dataset.cleanbirdAccountHolder = 'true';
    }

    let stack = postButton;
    while (stack && !stack.contains(accountButton)) stack = stack.parentElement;
    if (stack && stack !== document.body && stack !== document.documentElement) {
      stack.dataset.cleanbirdNavStack = 'true';
    }
  }

  function floatingLauncherKind(node) {
    const identity = [node.id, node.getAttribute('data-testid'), node.getAttribute('aria-label'), node.getAttribute('title'), node.getAttribute('href')].filter(Boolean).join(' ').toLowerCase();
    if (/translat/.test(identity)) return '';
    if (/grok/.test(identity)) return 'grok';
    if (/\b(?:chat|messages?|messaging|direct messages?)\b|dmdrawer|chatdrawer|messagedrawer/.test(identity)) return 'chat';
    return '';
  }

  function floatingLauncherShells() {
    const found = [];
    const main = document.querySelector('main, [role="main"]');
    // Inspect only small viewport-fixed launchers, outside posts and our UI.
    const seen = new Set();
    const roots = new Set();
    for (const control of document.querySelectorAll('button, [role="button"], [aria-label], [data-testid], a[href]')) {
      if (control.closest(OWN_UI) || control.closest(TWEET) || main?.contains(control)) continue;
      for (let n = control, depth = 0; n && n !== document.body && depth < 9; n = n.parentElement, depth++) roots.add(n);
    }
    for (const node of roots) {
      if (node.closest(OWN_UI) || node.closest(TWEET) || main?.contains(node)) continue;
      const css = getComputedStyle(node);
      if (css.position !== 'fixed') continue;
      const rect = node.getBoundingClientRect();
      if (rect.width < 30 || rect.width > 220 || rect.height < 30 || rect.height > 240 ||
          rect.right < innerWidth - 110 || rect.bottom < innerHeight - 230) continue;
      for (const el of [node, ...node.querySelectorAll('button, [role="button"], a, [aria-label], [title], [data-testid]')]) {
        if (seen.has(el) || el.closest(OWN_UI) || el.closest(TWEET)) continue;
        seen.add(el);
        const box = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        if (box.width < 30 || box.width > 90 || box.height < 30 || box.height > 90 ||
            Math.abs(box.width - box.height) > 10 || box.right < innerWidth - 100 || box.bottom < innerHeight - 210) continue;
        const radius = parseFloat(st.borderTopLeftRadius) || 0;
        if (radius < box.width * .35 && !st.borderTopLeftRadius.includes('%')) continue;
        const descendants = [el, ...el.querySelectorAll('[aria-label], [title], [data-testid], a[href]')];
        const kinds = [...new Set(descendants.map(floatingLauncherKind).filter(Boolean))];
        const ownKind = floatingLauncherKind(el);
        const kind = ownKind || (kinds.length === 1 ? kinds[0] : '');
        const visibleGlyph = [...el.querySelectorAll('svg, img, canvas')].some(glyph => {
          const g = getComputedStyle(glyph), r = glyph.getBoundingClientRect();
          return g.display !== 'none' && g.visibility !== 'hidden' && Number(g.opacity) !== 0 && r.width > 2 && r.height > 2;
        });
        const text = (el.innerText || '').trim();
        found.push({ node: el, kind, blank: !text && !visibleGlyph, x: Math.round(box.left), y: Math.round(box.top), w: Math.round(box.width), h: Math.round(box.height) });
      }
    }
    return found.filter(a => !found.some(b => a !== b && b.node.contains(a.node) && Math.abs(a.w-b.w)<8 && Math.abs(a.h-b.h)<8));
  }

  const orphanLauncherFingerprints = new WeakMap();
  function orphanLauncherFingerprint(node) {
    return JSON.stringify([normalizedText(node), ...[node, ...node.querySelectorAll('svg,img,canvas,[aria-label],[title],a[href]')].map(el =>
      [el.tagName, el.getAttribute('aria-label'), el.getAttribute('title'), el.getAttribute('href'), el.getAttribute('src')])]);
  }

  function orphanLauncherPair() {
    if (!settings.hideGrok || !settings.hideChat) return [];
    const excluded = OWN_UI + ', ' + TWEET + ', header, nav, aside, [role="dialog"], [aria-modal="true"], [role="menu"]';
    const nodes = new Set();
    // The shells can be plain DIVs inside a viewport-sized fixed layer.
    // Sample only the narrow lower-right region, including ancestors of the hit.
    for (const right of [28, 44, 60]) {
      for (let bottom = 22; bottom <= 176; bottom += 12) {
        for (const hit of document.elementsFromPoint(innerWidth - right, innerHeight - bottom)) {
          for (let n = hit, depth = 0; n && n !== document.body && depth < 9; n = n.parentElement, depth++) nodes.add(n);
        }
      }
    }
    // Hit-testing omits pointer-events:none shells. Include the local portal
    // subtree and inline-fixed layers used by the floating controls.
    for (const layer of document.querySelectorAll('#layers, [style*="position: fixed"], [style*="position:fixed"]')) {
      if (layer.closest(excluded)) continue;
      nodes.add(layer);
      for (const n of layer.querySelectorAll('div,button,[role="button"]')) nodes.add(n);
    }
    const candidates = [];
    for (const node of nodes) {
      if (node.closest(excluded) || node.matches('main,[role="main"]') || node.querySelector('main,[role="main"],' + TWEET)) continue;
      const r = node.getBoundingClientRect(), css = getComputedStyle(node);
      const right = innerWidth - r.right, bottom = innerHeight - r.bottom;
      if (r.width < 44 || r.width > 70 || r.height < 44 || r.height > 70 ||
          Math.abs(r.width - r.height) > 4 || right < 0 || right > 45 || bottom < 0 || bottom > 155 ||
          css.visibility === 'hidden' || css.display === 'none') continue;
      const radius = parseFloat(css.borderTopLeftRadius) || 0;
      if (radius < r.width * .4 && !css.borderTopLeftRadius.includes('%')) continue;
      // Retain visible/interactive unrelated controls, even icon-only controls.
      if (normalizedText(node) || node.querySelector('input,textarea,select,[contenteditable="true"]')) continue;
      const identities = [node, ...node.querySelectorAll('[aria-label],[title],[data-testid],a[href]')];
      if (identities.some(n => (n.getAttribute('aria-label') || n.getAttribute('title') || n.getAttribute('href')) && !floatingLauncherKind(n))) continue;
      const glyph = [...node.querySelectorAll('svg,img,canvas')].some(el => {
        const st = getComputedStyle(el), box = el.getBoundingClientRect();
        return st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity) !== 0 && box.width > 2 && box.height > 2;
      });
      if (glyph) continue;
      let fixed = null;
      for (let n = node; n && n !== document.body; n = n.parentElement) {
        if (getComputedStyle(n).position === 'fixed') { fixed = n; break; }
      }
      if (!fixed || fixed.closest(excluded)) continue;
      candidates.push({node, r, right, bottom, fixed, radius, background: css.backgroundColor, border: css.borderTopColor});
    }
    const distinct = candidates.filter(a => !candidates.some(b => a !== b && b.node.contains(a.node) && Math.abs(a.r.width - b.r.width) < 4 && Math.abs(a.r.height - b.r.height) < 4));
    for (const upper of distinct) for (const lower of distinct) {
      const gap = lower.r.top - upper.r.bottom;
      if (upper.node === lower.node || upper.node.contains(lower.node) || lower.node.contains(upper.node) ||
          lower.bottom > 40 || gap < 5 || gap > 26 || Math.abs(upper.right - lower.right) > 4 ||
          Math.abs(upper.r.width - lower.r.width) > 4 || upper.background !== lower.background || upper.border !== lower.border) continue;
      return [upper.node, lower.node];
    }
    return [];
  }

  function updateOrphanLaunchers(active) {
    // A geometry-based fallback requires both hide switches, a matched pair,
    // and no visible glyph or unrelated accessible name. Keep the exact nodes
    // while hidden so later scans do not oscillate between shown and hidden.
    const oldPair = [...document.querySelectorAll('[data-cleanbird-orphan-launcher]')];
    if (settings.hideGrok && settings.hideChat && oldPair.length === 2 && oldPair.every(old =>
      orphanLauncherFingerprints.get(old) === orphanLauncherFingerprint(old) &&
      !old.closest(OWN_UI + ', [role="dialog"], [aria-modal="true"]'))) {
      for (const old of oldPair) { active.add(old); hideElement(old); }
      return;
    }
    for (const old of oldPair) delete old.dataset.cleanbirdOrphanLauncher;
    for (const node of orphanLauncherPair()) {
      node.dataset.cleanbirdOrphanLauncher = 'true';
      orphanLauncherFingerprints.set(node, orphanLauncherFingerprint(node));
      active.add(node);
      recordBlockedElement('clutter', node, 'blank-corner-launcher');
      hideElement(node);
    }
  }

  function updateFloatingLauncherShells(active) {
    for (const old of document.querySelectorAll('[data-cleanbird-launcher-kind]')) {
      const kind = old.dataset.cleanbirdLauncherKind;
      if ((kind === 'grok' && settings.hideGrok) || (kind === 'chat' && settings.hideChat)) {
        if (floatingLauncherKind(old) === kind || [...old.querySelectorAll('[aria-label],[title],[data-testid],a[href]')].some(n => floatingLauncherKind(n) === kind)) {
          active.add(old); hideElement(old); continue;
        }
      }
      delete old.dataset.cleanbirdLauncherKind;
    }
    for (const item of floatingLauncherShells()) {
      // Do not infer identity from a blank circle alone. A matching label,
      // or a known descendant already suppressed by a cleanup rule, is required.
      const suppressed = [...active].filter(n => item.node.contains(n));
      const kind = item.kind || (suppressed.length ? floatingLauncherKind(suppressed[0]) : '');
      if ((kind === 'grok' && settings.hideGrok) || (kind === 'chat' && settings.hideChat)) {
        active.add(item.node);
        item.node.dataset.cleanbirdFloatingClutter = 'true';
        item.node.dataset.cleanbirdLauncherKind = kind;
        recordBlockedElement('clutter', item.node, kind + '-launcher');
        hideElement(item.node);
      }
    }
  }

  function updateFloatingClutter() {
    const active = new Set();
    const candidates = document.querySelectorAll('[data-testid*="grok" i], [data-testid="DMDrawer" i], [data-testid*="chat-drawer" i], [aria-label*="grok" i], [aria-label="chat" i], header a[href], [role="menu"] a[href]');
    for (const item of candidates) {
      if (item.closest(OWN_UI) || item.closest('[data-testid="tweetText"], [data-testid="User-Name"], [data-testid="quoteTweet"], [data-testid="card.wrapper"]')) continue;
      const testId = (item.getAttribute('data-testid') || '').toLowerCase();
      const aria = (item.getAttribute('aria-label') || '').toLowerCase();
      const href = (item.getAttribute('href') || '').toLowerCase();
      const article = item.closest(TWEET);
      const isControl = item.matches('button, a, [role="button"], [role="menuitem"], [role="link"]');
      const control = item.closest('button, [role="button"], [role="menuitem"], a[href]') || item;
      const isTranslateControl = /translat/.test(`${testId} ${aria} ${normalizedText(control)}`);
      const isNav = Boolean(item.closest('header[role="banner"], [role="menu"]'));
      const isGrok = settings.hideGrok && !isTranslateControl && (
        (!article && /^(grokdrawer|grok-drawer)$/.test(testId)) ||
        ((isControl || control !== item) && (/grok/.test(testId) || /grok/.test(aria))) ||
        (isNav && /^\/(?:i\/)?grok(?:[/?#]|$)/.test(href))
      );
      const isChat = settings.hideChat && !article && (
        testId === 'dmdrawer' || testId.includes('chat-drawer') ||
        (isControl && aria === 'chat') || (isNav && (href === '/i/chat' || href === '/messages'))
      );
      if (!isGrok && !isChat) continue;
      const target = (isControl || control !== item) ? control : item;
      if (target.matches(TWEET) || target.querySelector(TWEET) || target.closest(OWN_UI)) continue;
      if (active.has(target)) continue;
      active.add(target);
      target.dataset.cleanbirdFloatingClutter = 'true';
      recordBlockedElement('clutter', target, isGrok ? 'grok-control' : 'chat-control');
      hideElement(target);
    }
    updateFloatingLauncherShells(active);
    updateOrphanLaunchers(active);
    for (const old of document.querySelectorAll('[data-cleanbird-floating-clutter="true"]')) {
      if (!active.has(old)) delete old.dataset.cleanbirdFloatingClutter;
    }
  }

  function updateFooter() {
    for (const oldFooter of document.querySelectorAll('[data-cleanbird-footer="true"]')) {
      delete oldFooter.dataset.cleanbirdFooter;
    }
    for (const nav of document.querySelectorAll('[data-testid="sidebarColumn"] nav, [data-cleanbird-sidebar="true"] nav, nav[aria-label="Footer" i]')) {
      const text = (nav.textContent || '').toLowerCase();
      if (text.includes('terms') && text.includes('privacy') && text.includes('cookies')) {
        nav.dataset.cleanbirdFooter = 'true';
      }
    }
  }

  function installAutoplayGuard() {
    document.addEventListener('click', event => {
      if (!settings.stopAutoplay) return;
      for (const video of document.querySelectorAll('video')) {
        const rect = video.getBoundingClientRect();
        if (
          event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom
        ) {
          userStartedVideos.add(video);
          break;
        }
      }
    }, true);

    document.addEventListener('keydown', event => {
      if (!settings.stopAutoplay || !['Enter', ' '].includes(event.key)) return;
      const target = event.target;
      const player = target?.closest?.('[data-testid="videoPlayer"], [data-testid="videoComponent"]');
      const video = target?.tagName === 'VIDEO' ? target : player?.querySelector('video');
      if (video) userStartedVideos.add(video);
    }, true);

    document.addEventListener('play', event => {
      const video = event.target;
      if (!settings.stopAutoplay || video?.tagName !== 'VIDEO' || userStartedVideos.has(video)) return;
      video.autoplay = false;
      video.removeAttribute('autoplay');
      video.pause();
    }, true);

    document.addEventListener('pause', event => {
      if (event.target?.tagName === 'VIDEO') userStartedVideos.delete(event.target);
    }, true);
  }

  function stopAutoplay() {
    if (!settings.stopAutoplay) return;
    for (const video of document.querySelectorAll('video')) {
      if (userStartedVideos.has(video)) continue;
      video.autoplay = false;
      video.removeAttribute('autoplay');
      if (!video.paused) video.pause();
    }
  }

  function fitVideosToViewport() {
    const activePlayers = new Set();
    const maximumHeight = Math.max(320, window.innerHeight - 220);

    if (settings.fitVideos) {
      for (const video of document.querySelectorAll('video')) {
        if (!video.closest(TWEET) || document.fullscreenElement || video.closest('[role="dialog"]')) continue;
        const player = video.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"]') || video.parentElement;
        if (!player || player === video.closest(TWEET) || player.querySelectorAll('video').length !== 1) continue;

        if (!video.dataset.cleanbirdFitListener) {
          video.dataset.cleanbirdFitListener = 'true';
          video.addEventListener('loadedmetadata', queueScan, { once: true });
        }

        const bounds = player.getBoundingClientRect();
        const ratio = video.videoWidth > 0 && video.videoHeight > 0
          ? video.videoWidth / video.videoHeight
          : Number(player.dataset.cleanbirdVideoRatio) || 0;
        if (ratio) player.dataset.cleanbirdVideoRatio = String(ratio);

        const naturalHeight = ratio ? bounds.width / ratio : bounds.height;
        const shouldFit = naturalHeight > maximumHeight + 1 ||
          (!ratio && player.dataset.cleanbirdFitVideo === 'true');
        if (!shouldFit) continue;

        activePlayers.add(player);
        player.dataset.cleanbirdFitVideo = 'true';
        player.style.setProperty('--cleanbird-fit-video-height', `${Math.round(maximumHeight)}px`);
      }
    }

    for (const player of document.querySelectorAll('[data-cleanbird-fit-video="true"]')) {
      if (activePlayers.has(player)) continue;
      delete player.dataset.cleanbirdFitVideo;
      delete player.dataset.cleanbirdVideoRatio;
      player.style.removeProperty('--cleanbird-fit-video-height');
    }
  }

  function directColumn(node, parent) {
    for (let n = node; n && n !== parent; n = n.parentElement) {
      if (n.parentElement === parent) return n;
    }
    return null;
  }

  function isHorizontalColumnLayout(node) {
    const css = getComputedStyle(node);
    return /grid/.test(css.display) ||
      (/flex/.test(css.display) && /^row(?:-reverse)?$/.test(css.flexDirection));
  }

  function isNavigationColumn(node) {
    return Boolean(node?.querySelector('a[href="/home"]') &&
      node.querySelector('a[href="/notifications"], a[href="/explore"]'));
  }

  function isSubstantialColumn(node) {
    const rect = node.getBoundingClientRect();
    return getComputedStyle(node).display !== 'none' && rect.width > 40 && rect.height > 40;
  }

  function isExplicitSidebarColumn(node) {
    const selector = 'aside,[role="complementary"],[data-testid="sidebarColumn"]';
    return node.matches(selector) || Boolean(node.querySelector(selector));
  }

  function discoverColumns() {
    const route = location.pathname;
    const mains = [...document.querySelectorAll('main, [role="main"]')].filter(node => !node.closest('[role="dialog"],[aria-modal="true"]'));
    const main = mains.find(node => isVisibleElement(node)) || mains[0];
    const nativePrimary = main?.querySelector('[data-testid="primaryColumn"]') || (!main ? document.querySelector('[data-testid="primaryColumn"]') : null);
    const nativeSidebar = main?.querySelector('[data-testid="sidebarColumn"]') || document.querySelector('[data-testid="sidebarColumn"]');
    const root = main || nativePrimary?.closest('main, [role="main"]');
    const set = (primary, sidebar, method) => {
      columnDiscovery = { primary, sidebar, main: root, method, route };
      for (const [attr, node] of [['data-cleanbird-primary', primary], ['data-cleanbird-sidebar', sidebar]]) {
        for (const old of document.querySelectorAll('[' + attr + ']')) if (old !== node) old.removeAttribute(attr);
        if (node && node.getAttribute(attr) !== 'true') node.setAttribute(attr, 'true');
      }
    };
    if (!root) { set(null, null, 'no main landmark'); return; }
    const semanticPost = root.querySelector(TWEET + ', article');
    // On the semantic presentation MAIN and the complementary column are
    // siblings. X can switch grid/flex structures when opening a conversation.
    // Preserve the exact verified pair across SPA route changes, provided the
    // same nodes remain direct siblings and the sidebar is still a sidebar.
    if (!nativePrimary || !nativeSidebar || !root.contains(nativeSidebar)) {
      const homeTabs = route === '/home' ? root.querySelector('[role="tablist"]') : null;
      let primary = semanticPost?.parentElement || root;
      while (primary && primary !== root && homeTabs && !primary.contains(homeTabs)) primary = primary.parentElement;
      if (!primary || primary === root) primary = directColumn(semanticPost, root) || root;
      const semanticPrimary = route === '/home' ? primary : root;
      const prior = columnDiscovery;
      if (prior.method === 'semantic outer grid' && prior.main === root &&
          prior.sidebar?.isConnected && prior.grid?.isConnected && prior.feedSlot?.contains(root) &&
          prior.sidebar.parentElement === prior.grid && prior.feedSlot.parentElement === prior.grid &&
          (!prior.flatNav || (prior.flatNav.parentElement === prior.grid && isNavigationColumn(prior.flatNav))) &&
          (isExplicitSidebarColumn(prior.sidebar) || /relevant people|what.s happening|today.s news|subscribe to premium/.test(normalizedText(prior.sidebar)))) {
        const grid = prior.grid, feedSlot = prior.feedSlot, flatNav = prior.flatNav;
        const other = [...grid.children].filter(n => n !== prior.sidebar && n !== feedSlot && n !== flatNav &&
          !n.closest(OWN_UI) && isSubstantialColumn(n));
        if (!other.length) {
          set(semanticPrimary, prior.sidebar, prior.method);
          Object.assign(columnDiscovery, { grid, feedSlot, flatNav });
          return;
        }
      }
      for (let grid = root.parentElement; grid && grid !== document.body; grid = grid.parentElement) {
        if (!isHorizontalColumnLayout(grid)) continue;
        const feedSlot = directColumn(root, grid);
        const peers = [...grid.children].filter(n => n !== feedSlot && !n.closest(OWN_UI));
        const css = getComputedStyle(grid);
        const side = peers.find(n => {
          if (n.contains(root) || isNavigationColumn(n)) return false;
          const explicit = isExplicitSidebarColumn(n) || (nativeSidebar && n.contains(nativeSidebar));
          // A flex layout or an empty/people-only feed needs an actual
          // complementary landmark, never merely a search-related word.
          if (!explicit && (!semanticPost || !/grid/.test(css.display))) return false;
          const txt = normalizedText(n);
          if (!explicit && !/relevant people|what.s happening|today.s news|subscribe to premium/.test(txt) &&
              !n.querySelector('[role="search"], input[placeholder*="search" i], input[aria-label*="search" i]')) return false;
          if (!/grid/.test(css.display) && isSubstantialColumn(n) && isSubstantialColumn(feedSlot)) {
            const sideRect = n.getBoundingClientRect(), feedRect = feedSlot.getBoundingClientRect();
            if (sideRect.left < feedRect.right - 40) return false;
          }
          return true;
        });
        if (!side) continue;
        const flatNav = peers.find(n => n !== side && isNavigationColumn(n));
        const other = peers.filter(n => n !== side && n !== flatNav && isSubstantialColumn(n));
        if (other.length) continue;
        set(semanticPrimary, side, 'semantic outer grid');
        Object.assign(columnDiscovery, { grid, feedSlot, flatNav });
        return;
      }
      // Fall through to the internal-sidebar/native layout discovery. Never
      // give up just because a post was found but its outer ASIDE was not.
    }
    if (nativePrimary && root.contains(nativePrimary)) {
      set(nativePrimary, nativeSidebar && root.contains(nativeSidebar) ? nativeSidebar : null, 'native test id');
      return;
    }
    // X can omit its test IDs. Use only structural landmarks and separate
    // horizontally adjacent branches; never choose a tweet, tab or composer.
    const post = [...root.querySelectorAll('article, [role="article"]')].find(node =>
      node.querySelector('a[href*="/status/"]') && !node.closest('[role="dialog"]'));
    const timeline = [...root.querySelectorAll('[aria-label^="Timeline" i], [role="region"]')].find(node =>
      !node.closest('article, [role="article"], [role="dialog"]') && post && node.contains(post));
    const tabs = [...root.querySelectorAll('[role="tablist"]')].find(node =>
      [...node.querySelectorAll('[role="tab"]')].some(tab => /^(following|for you)$/i.test(tabLabel(tab))));
    const feedAnchor = timeline || post || semanticPost || (route === '/home' ? tabs : null);
    if (!feedAnchor) { set(null, null, 'no feed landmark'); return; }
    const common = (a, b) => {
      for (let n = a; n && root.contains(n); n = n.parentElement) if (n.contains(b)) return n;
      return null;
    };
    const branch = (node, ancestor) => {
      for (let n = node; n && n !== ancestor; n = n.parentElement) if (n.parentElement === ancestor) return n;
      return null;
    };
    const feedRect = feedAnchor.getBoundingClientRect();
    const sideCandidates = [...new Set([
      nativeSidebar,
      ...root.querySelectorAll('[role="complementary"], aside, [role="search"], input[placeholder="Search" i], input[aria-label*="search" i], [data-testid="SearchBox_Search_Input"]')
    ].filter(Boolean))];
    for (const side of sideCandidates) {
      if (!root.contains(side) || side.contains(feedAnchor) || feedAnchor.contains(side) || side.closest('article, [role="article"], [role="dialog"]')) continue;
      const rect = side.getBoundingClientRect();
      if (rect.width < 80 || feedRect.width < 100 || rect.left < feedRect.right - 40) continue;
      const parent = common(feedAnchor, side);
      if (!parent) continue;
      const primary = branch(feedAnchor, parent);
      const sidebar = branch(side, parent);
      if (!primary || !sidebar || primary === sidebar || primary.matches('article, [role="article"], [role="tablist"]')) continue;
      if (route === '/home' && tabs && !primary.contains(tabs)) continue;
      set(primary, sidebar, 'semantic side-by-side columns');
      return;
    }
    // Keep a proven sidebar while hidden, when its geometry is zero.
    if (columnDiscovery.main === root &&
        columnDiscovery.method === 'semantic side-by-side columns' &&
        columnDiscovery.primary?.isConnected && columnDiscovery.primary.contains(feedAnchor) &&
        columnDiscovery.sidebar?.isConnected && root.contains(columnDiscovery.sidebar) &&
        !columnDiscovery.primary.contains(columnDiscovery.sidebar)) {
      set(columnDiscovery.primary, columnDiscovery.sidebar, columnDiscovery.method);
      return;
    }
    // On a single-column layout use the nearest common wrapper of tabs
    // and the timeline, but only if it is not the entire main landmark.
    const candidate = tabs && timeline ? common(tabs, timeline) : null;
    if (candidate && candidate !== root && !candidate.matches('article, [role="article"], [role="tablist"]') &&
        !sideCandidates.some(side => candidate.contains(side))) {
      set(candidate, null, 'single-column landmarks');
      return;
    }
    set(null, null, 'no safe column pair');
  }

  function getPrimaryColumn() {
    return columnDiscovery.primary?.isConnected ? columnDiscovery.primary : document.querySelector('[data-testid="primaryColumn"]');
  }

  function getSidebarColumn() {
    return columnDiscovery.sidebar?.isConnected ? columnDiscovery.sidebar : document.querySelector('[data-testid="sidebarColumn"]');
  }

  function updateResponsiveLayout() {
    const root = document.documentElement;
    const primary = getPrimaryColumn();
    const sidebar = getSidebarColumn();
    const main = columnDiscovery.main || primary?.closest('main, [role="main"]');
    const semantic = columnDiscovery.method === 'semantic outer grid';
    const ready = Boolean(settings.adaptiveWidth && primary && main &&
      (semantic || columnDiscovery.method === 'native test id' || columnDiscovery.method === 'semantic side-by-side columns'));
    root.toggleAttribute('data-cleanbird-layout-ready', ready);
    root.toggleAttribute('data-cleanbird-semantic-grid', ready && semantic);
    const markGrid = new Map(), markSlot = new Map(), markShell = new Set();
    let viewportShell = null;
    if (ready && semantic) {
      const grid = columnDiscovery.grid;
      const flatNav = columnDiscovery.flatNav;
      markGrid.set(grid, flatNav ? 'flat' : 'inner');
      markSlot.set(columnDiscovery.feedSlot, 'feed');
      markSlot.set(sidebar, 'side');
      main.setAttribute('data-cleanbird-semantic-main', 'true');
      if (flatNav) {
        markSlot.set(flatNav, 'nav');
        for (let shell = grid.parentElement; shell && shell !== document.body && shell !== root; shell = shell.parentElement) {
          markShell.add(shell);
          viewportShell = shell;
        }
      } else {
        for (let p = grid.parentElement; p && p !== document.body; p = p.parentElement) {
          markShell.add(p);
          if (!isHorizontalColumnLayout(p)) continue;
          const content = directColumn(grid, p);
          const nav = [...p.children].find(n => n !== content && isNavigationColumn(n));
          if (nav) {
            const other = [...p.children].filter(n => n !== content && n !== nav && isSubstantialColumn(n));
            if (!other.length) {
              markGrid.set(p, 'outer'); markSlot.set(nav, 'nav'); markSlot.set(content, 'content');
              // Release the viewport-width wrapper above the verified layout.
              for (let shell = p.parentElement; shell && shell !== document.body && shell !== root; shell = shell.parentElement) {
                markShell.add(shell);
                viewportShell = shell;
              }
            }
            break;
          }
        }
      }
    }
    for (const [attr, marks] of [['data-cleanbird-grid', markGrid], ['data-cleanbird-grid-slot', markSlot]]) {
      for (const n of document.querySelectorAll('[' + attr + ']')) if (!marks.has(n)) n.removeAttribute(attr);
      for (const [n, val] of marks) if (n && n.getAttribute(attr) !== val) n.setAttribute(attr, val);
    }
    for (const n of document.querySelectorAll('[data-cleanbird-viewport-shell]')) if (n !== viewportShell) n.removeAttribute('data-cleanbird-viewport-shell');
    if (viewportShell && !viewportShell.hasAttribute('data-cleanbird-viewport-shell')) viewportShell.setAttribute('data-cleanbird-viewport-shell', 'true');
    for (const n of document.querySelectorAll('[data-cleanbird-semantic-main]')) if (!ready || !semantic || n !== main) n.removeAttribute('data-cleanbird-semantic-main');
    if (!primary || !main) return;

    const commonAncestor = (first, second) => {
      let node = first;
      while (node && second && !node.contains(second)) node = node.parentElement;
      return node;
    };
    const header = getNavigationRoot();
    const layout = sidebar && main.contains(sidebar) ? commonAncestor(primary, sidebar) : primary.parentElement;
    const marked = { cleanbirdLayout: new Set(), cleanbirdShell: new Set(), cleanbirdColumnPath: new Set() };
    const mark = (node, key, value = 'true') => {
      if (!node || node === root || node === document.body) return;
      marked[key].add(node);
      if (node.dataset[key] !== value) node.dataset[key] = value;
    };
    if (ready && semantic) {
      for (const node of markShell) mark(node, 'cleanbirdShell');
    } else if (ready && layout && main.contains(layout)) {
      // Release every intermediate width cap, not only the columns themselves.
      for (let node = layout; node && node !== main; node = node.parentElement) mark(node, 'cleanbirdLayout');
      for (let node = primary.parentElement; node && node !== layout && node !== main; node = node.parentElement) mark(node, 'cleanbirdColumnPath', 'feed');
      if (sidebar && main.contains(sidebar)) {
        for (let node = sidebar.parentElement; node && node !== layout && node !== main; node = node.parentElement) mark(node, 'cleanbirdColumnPath', 'sidebar');
      }
      const shell = header && commonAncestor(main, header);
      if (shell && shell !== root && shell !== document.body) {
        for (let node = main.parentElement; node; node = node.parentElement) {
          mark(node, 'cleanbirdShell');
          if (node === shell) break;
        }
        for (let node = shell.parentElement; node && node !== document.body && node !== root; node = node.parentElement) mark(node, 'cleanbirdShell');
      }
    }
    for (const [key, active] of Object.entries(marked)) {
      const attr = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
      for (const node of document.querySelectorAll('[data-' + attr + ']')) if (!active.has(node)) delete node.dataset[key];
    }

    const sidebarVisible = Boolean(!settings.hideRightSidebar && sidebar && getComputedStyle(sidebar).display !== 'none');
    root.toggleAttribute('data-cleanbird-right-visible', sidebarVisible);

    if (!ready) {
      if (responsiveLayoutSignature) {
        responsiveLayoutSignature = '';
        root.style.removeProperty('--cleanbird-feed-width');
        root.style.removeProperty('--cleanbird-sidebar-width');
        root.style.removeProperty('--cleanbird-left-width');
        root.style.removeProperty('--cleanbird-main-width');
      }
      return;
    }

    const viewport = Math.min(window.innerWidth, root.clientWidth || window.innerWidth);
    const scale = (minimum, fluid, maximum) => Math.max(minimum, Math.min(maximum, fluid));
    const viewportGutter = viewport >= 1200 ? scale(32, viewport * 0.025, 48) : 0;
    const leftWidth = viewport < 1050
      ? 88
      : settings.compactSidebars
        ? scale(225, viewport * 0.132, 285)
        : scale(260, viewport * 0.16, 340);
    const outerGrid = [...markGrid].find(([, kind]) => kind === 'outer' || kind === 'flat')?.[0];
    // Without a verified nav grid, leave its natural allocation intact.
    const gridBudget = semantic && !outerGrid ? Math.max(320, columnDiscovery.grid.parentElement?.getBoundingClientRect().width || 1024) : Infinity;
    const availableMain = Math.min(gridBudget, Math.max(320, viewport - leftWidth - viewportGutter - 16));
    root.style.setProperty('--cleanbird-viewport-gutter', Math.round(viewportGutter + 16) + 'px');
    const columnGap = sidebarVisible ? scale(16, viewport * 0.014, 30) : 0;
    const sidebarWidth = sidebarVisible
      ? (settings.compactSidebars
          ? scale(350, viewport * 0.2, 420)
          : scale(380, viewport * 0.22, 480))
      : 0;
    const feedWidth = sidebarVisible
      ? Math.max(0, availableMain - sidebarWidth - columnGap)
      : availableMain;
    const mainWidth = feedWidth + sidebarWidth + columnGap;
    root.style.setProperty('--cleanbird-grid-gap', Math.round(columnGap) + 'px');

    const nextSignature = [feedWidth, sidebarWidth, leftWidth, mainWidth]
      .map(value => Math.round(value))
      .join(':');
    if (nextSignature === responsiveLayoutSignature && root.style.getPropertyValue('--cleanbird-feed-width') === `${Math.round(feedWidth)}px` && root.style.getPropertyValue('--cleanbird-main-width') === `${Math.round(mainWidth)}px`) return;
    responsiveLayoutSignature = nextSignature;

    root.style.setProperty('--cleanbird-feed-width', `${Math.round(feedWidth)}px`);
    root.style.setProperty('--cleanbird-sidebar-width', `${Math.round(sidebarWidth)}px`);
    root.style.setProperty('--cleanbird-left-width', `${Math.round(leftWidth)}px`);
    root.style.setProperty('--cleanbird-main-width', `${Math.round(mainWidth)}px`);
  }

  function tabLabel(tab) {
    const aria = (tab.getAttribute('aria-label') || '').trim();
    const leaves = [...tab.querySelectorAll('span')].filter(span => !span.querySelector('span'))
      .map(span => (span.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (leaves.length > 1 && leaves.every(value => value === leaves[0])) return leaves[0];
    const raw = String(tab.textContent || '').replace(/\s+/g, ' ').trim();
    if (aria && (!raw || raw === aria + aria || raw === aria + ' ' + aria)) return aria;
    return raw || aria;
  }

  function normalizeTabKey(value) {
    return String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function getHomeTabState() {
    if (location.pathname !== '/home') return null;

    const primary = getPrimaryColumn();
    if (!primary) return null;
    const groups = [...primary.querySelectorAll('[role="tablist"]')]
      .map(container => {
        const tabs = [...container.querySelectorAll('[role="tab"]')]
          .filter(tab => normalizeTabKey(tabLabel(tab)));
        const keys = tabs.map(tab => normalizeTabKey(tabLabel(tab)));
        const score = tabs.length +
          (keys.includes('following') ? 100 : 0) +
          (keys.includes('for you') ? 100 : 0);
        return { container, tabs, score };
      })
      .filter(group => group.tabs.length > 1)
      .sort((first, second) => second.score - first.score);

    let container = groups[0]?.container;
    let tabs = groups[0]?.tabs || [];

    if (!container) {
      tabs = [...primary.querySelectorAll('[role="tab"]')]
        .filter(tab => normalizeTabKey(tabLabel(tab)));
      if (tabs.length < 2) return null;
      container = tabs[0].parentElement;
      while (container && !tabs.every(tab => container.contains(tab))) {
        container = container.parentElement;
      }
    } else {
      let common = tabs[0]?.parentElement;
      while (common && !tabs.every(tab => common.contains(tab))) common = common.parentElement;
      if (common && (common === container || container.contains(common))) container = common;
    }

    if (!container || container === document.body || container === document.documentElement) return null;

    const usedKeys = new Set();
    const usedItems = new Set();
    const entries = [];
    for (const tab of tabs) {
      const key = normalizeTabKey(tabLabel(tab));
      if (!key || usedKeys.has(key)) continue;
      let item = tab;
      while (item.parentElement && item.parentElement !== container) item = item.parentElement;
      if (item.parentElement !== container || usedItems.has(item)) continue;
      usedKeys.add(key);
      usedItems.add(item);
      entries.push({ key, label: tabLabel(tab), tab, item });
    }

    if (entries.length < 2 || !entries.some(entry => entry.key === 'following' || entry.key === 'for you')) return null;

    // Older builds stored duplicated responsive tab labels (e.g. FollowingFollowing).
    // Translate only aliases verified against tabs currently present, preserving custom order.
    const aliases = new Map(entries.map(entry => [normalizeTabKey(entry.tab.textContent), entry.key]));
    for (const entry of entries) {
      aliases.set(entry.key + entry.key, entry.key);
      aliases.set(`${entry.key} ${entry.key}`, entry.key);
    }
    const migratedOrder = [...new Set(tabOrder.map(key => aliases.get(key) || key))];
    if (migratedOrder.join('\u0000') !== tabOrder.join('\u0000')) saveTabOrder(migratedOrder);

    const route = `${location.pathname}${location.search}`;
    const currentOrder = entries.map(entry => entry.key);
    if (nativeTabRoute !== route) {
      nativeTabRoute = route;
      nativeTabOrder = currentOrder;
    } else {
      for (const key of currentOrder) {
        if (!nativeTabOrder.includes(key)) nativeTabOrder.push(key);
      }
    }

    return { container, entries, currentOrder };
  }

  function mergeTabOrder(discoveredOrder) {
    const present = new Set(discoveredOrder);
    const order = [
      ...tabOrder.filter(key => present.has(key)),
      ...discoveredOrder.filter(key => !tabOrder.includes(key))
    ];
    if (settings.forYouLast && order.includes('for you')) {
      return [...order.filter(key => key !== 'for you'), 'for you'];
    }
    return order;
  }

  function persistVisibleTabOrder(visibleOrder) {
    const visible = new Set(visibleOrder);
    saveTabOrder([...visibleOrder, ...tabOrder.filter(key => !visible.has(key))]);
  }

  function renderTabOrderEditor() {
    if (!panel) return;
    const list = panel.querySelector('.cleanbird-tab-list');
    if (!list) return;

    const state = getHomeTabState();
    if (!state) {
      const signature = `empty:${location.pathname}`;
      if (tabEditorSignature === signature) return;
      tabEditorSignature = signature;
      const empty = document.createElement('span');
      empty.className = 'cleanbird-tab-empty';
      empty.textContent = 'Open X Home to detect and arrange its current tabs.';
      list.replaceChildren(empty);
      return;
    }

    const order = mergeTabOrder(state.currentOrder);
    const byKey = new Map(state.entries.map(entry => [entry.key, entry]));
    const signature = `${location.pathname}|${order.join('|')}|${state.entries.map(entry => entry.label).join('|')}`;
    if (tabEditorSignature === signature) return;
    tabEditorSignature = signature;

    const rows = order.map((key, index) => {
      const entry = byKey.get(key);
      const row = document.createElement('div');
      row.className = 'cleanbird-tab-row';

      const position = document.createElement('span');
      position.className = 'cleanbird-tab-position';
      position.textContent = String(index + 1);

      const name = document.createElement('span');
      name.className = 'cleanbird-tab-name';
      name.textContent = entry?.label || key;

      const buttons = document.createElement('div');
      buttons.className = 'cleanbird-tab-buttons';
      const up = document.createElement('button');
      const down = document.createElement('button');
      up.type = down.type = 'button';
      up.textContent = '↑';
      down.textContent = '↓';
      up.title = `Move ${name.textContent} up`;
      down.title = `Move ${name.textContent} down`;
      up.setAttribute('aria-label', up.title);
      down.setAttribute('aria-label', down.title);
      up.dataset.tabKey = down.dataset.tabKey = key;
      up.dataset.tabMove = '-1';
      down.dataset.tabMove = '1';
      up.disabled = index === 0;
      down.disabled = index === order.length - 1;
      buttons.append(up, down);
      row.append(position, name, buttons);
      return row;
    });
    list.replaceChildren(...rows);
  }

  function moveTab(key, direction) {
    const state = getHomeTabState();
    if (!state || ![-1, 1].includes(direction)) return;
    const order = mergeTabOrder(state.currentOrder);
    const index = order.indexOf(key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= order.length) return;
    if (settings.forYouLast && (key === 'for you' || order[target] === 'for you')) {
      settings.forYouLast = false;
      try { GM_setValue('forYouLast', false); } catch (_) {}
      const input = panel?.querySelector('input[data-setting="forYouLast"]');
      if (input) input.checked = false;
    }
    [order[index], order[target]] = [order[target], order[index]];
    persistVisibleTabOrder(order);
    reorderHomeTabs();
    tabEditorSignature = '';
    renderTabOrderEditor();
  }

  function resetTabOrder() {
    settings.forYouLast = false;
    try { GM_setValue('forYouLast', false); } catch (_) {}
    restoreNativeTabOrder();
    const input = panel?.querySelector('input[data-setting="forYouLast"]');
    if (input) input.checked = false;
    applySettings();
  }

  function restoreNativeTabOrder() {
    const state = getHomeTabState();
    if (state && nativeTabOrder.length) {
      const present = new Set(state.currentOrder);
      const original = [
        ...nativeTabOrder.filter(key => present.has(key)),
        ...state.currentOrder.filter(key => !nativeTabOrder.includes(key))
      ];
      saveTabOrder(original);
      reorderHomeTabs();
    }
    saveTabOrder([]);
    tabEditorSignature = '';
    renderTabOrderEditor();
  }

  function selectFollowing() {
    if (location.pathname !== '/home' || (!settings.autoFollowing && !settings.hideForYouTab)) return;
    if (isHomeSortMenuOpen()) return;
    const state = getHomeTabState();
    if (!state) return;
    const following = state.entries.find(entry => entry.key === 'following')?.tab;
    const forYou = state.entries.find(entry => entry.key === 'for you')?.tab;
    if (!following) return;
    const routeKey = `${location.pathname}${location.search}`;
    const hiddenTabSelected = settings.hideForYouTab && forYou?.getAttribute('aria-selected') === 'true';
    if (!hiddenTabSelected && (!settings.autoFollowing || followingAttemptedFor === routeKey)) return;
    followingAttemptedFor = routeKey;
    if (following.getAttribute('aria-selected') !== 'true') following.click();
  }

  function reorderHomeTabs() {
    if ((!tabOrder.length && !settings.forYouLast) || location.pathname !== '/home') return;
    if (isHomeSortMenuOpen()) return;
    const state = getHomeTabState();
    if (!state) return;
    const order = mergeTabOrder(state.currentOrder);
    if (order.every((key, index) => key === state.currentOrder[index])) return;

    const byKey = new Map(state.entries.map(entry => [entry.key, entry.item]));
    const afterTabs = state.entries[state.entries.length - 1].item.nextSibling;
    for (const key of order) {
      const item = byKey.get(key);
      if (item) state.container.insertBefore(item, afterTabs);
    }
  }

  function scan() {
    scanQueued = false;
    const route = `${location.pathname}${location.search}`;
    if (route !== lastRoute) {
      observePremiumRoute(lastRoute, route);
      if (lastRoute && !isPostRoute(lastRoute) && !isPremiumRoute(lastRoute)) rememberNonPostRoute(lastRoute);
      if (!lastRoute && !isPostRoute(route) && !isPremiumRoute(route)) rememberNonPostRoute(route);
      lastRoute = route;
      followingAttemptedFor = '';
      setTimeout(queueScan, 120);
    }
    scanCount++;
    const run = (fn) => {
      try { fn(); scanErrors.delete(fn.name); }
      catch (error) {
        const message = String(error?.message || error);
        if (scanErrors.get(fn.name) !== message) console.warn('Cleanbird:', fn.name, message);
        scanErrors.set(fn.name, message);
      }
    };
    // Layout must run even if a cleanup selector encounters unexpected markup.
    run(discoverColumns);
    run(updateResponsiveLayout);
    pendingHidden = new Set();
    for (const fn of [
      updateNavigation, updateMoreMenu, updatePromotedPosts, updateSuggestionModules,
      updateImportedTimelineControls, updateImportedUiControls, updateImportedMetricControls, updateSemanticPostControls,
      updatePremiumNags, updateFloatingClutter
    ]) run(fn);
    run(commitHidden);
    pendingHidden = null;
    run(updatePremiumDialogs);
    for (const fn of [
      updateFeedLayers, updateCenteredFeedTweets, updateCenteredFeedMedia, updateNavLayout,
      updateAccountPopup, updateFooter, stopAutoplay, selectFollowing, reorderHomeTabs, updateOverlayState
    ]) run(fn);
    if (panel && !panel.hidden) run(renderTabOrderEditor);
    for (const fn of [fitVideosToViewport, updatePostBackControl, ensureControls]) run(fn);
  }

  function showDiagnostics() {
    const root = document.documentElement;
    const describe = node => {
      const css = getComputedStyle(node);
      return { tag: node.tagName, role: node.getAttribute('role'), testId: node.getAttribute('data-testid'),
        width: Math.round(node.getBoundingClientRect().width), cssWidth: css.width, maxWidth: css.maxWidth,
        display: css.display, flex: css.flex, layout: node.dataset.cleanbirdLayout || '',
        shell: node.dataset.cleanbirdShell || '', column: node.dataset.cleanbirdColumnPath || '', grid: node.dataset.cleanbirdGrid || '', slot: node.dataset.cleanbirdGridSlot || '' };
    };
    const path = node => {
      const out = [];
      for (; node && out.length < 12; node = node.parentElement) out.push(describe(node));
      return out;
    };
    const main = document.querySelector('main, [role="main"]');
    const post = main?.querySelector('article, [role="article"], a[href*="/status/"]');
    const search = main?.querySelector('[role="search"], input[placeholder="Search" i], input[aria-label*="search" i]');
    const tab = main?.querySelector('[role="tablist"], [role="tab"]');
    const ancestors = path(getPrimaryColumn());
    const gridPaths = [];
    for (let n = main?.parentElement; n && n !== document.body && gridPaths.length < 6; n = n.parentElement) {
      gridPaths.push({ ...describe(n), gridTemplate: getComputedStyle(n).gridTemplateColumns,
        children: [...n.children].slice(0, 8).map(child => ({...describe(child), x: Math.round(child.getBoundingClientRect().left),
          containsMain: !!main && child.contains(main), hasHome: !!child.querySelector('a[href="/home"]'),
          hasNews: /today.s news|what.s happening|subscribe to premium/.test(normalizedText(child)) })) });
    }
    const scrollState = node => {
      if (!node) return null;
      const css = getComputedStyle(node);
      return { position: css.position, overflowY: css.overflowY, overscrollY: css.overscrollBehaviorY,
        top: Math.round(node.getBoundingClientRect().top), height: node.clientHeight,
        scrollHeight: node.scrollHeight, scrollTop: Math.round(node.scrollTop) };
    };
    const data = { version: '1.6.1-test11', viewport: innerWidth, scanCount, errors: Object.fromEntries(scanErrors),
      premiumDialogsDismissed: premiumDismissed, premiumRouteReturns,
      independentScroll: settings.independentScroll,
      scrollRegions: {
        page: scrollState(document.scrollingElement),
        nav: scrollState(document.querySelector('[data-cleanbird-grid-slot="nav"]')),
        feed: scrollState(main),
        side: scrollState(document.querySelector('[data-cleanbird-grid-slot="side"]'))
      },
      orphanLaunchersHidden: document.querySelectorAll('[data-cleanbird-orphan-launcher]').length,
      routeType: isPostRoute(location.pathname) ? 'post' : location.pathname === '/home' ? 'home' : 'other',
      floatingLaunchers: floatingLauncherShells().map(({node, ...item}) => ({...item, tag: node.tagName, role: node.getAttribute('role'), label: node.getAttribute('aria-label'), title: node.getAttribute('title'), testId: node.getAttribute('data-testid')})),
      hideRightSidebar: settings.hideRightSidebar, viewportShell: document.querySelector('[data-cleanbird-viewport-shell]') ? describe(document.querySelector('[data-cleanbird-viewport-shell]')) : null,
      layoutReady: root.hasAttribute('data-cleanbird-layout-ready'), gridPaths,
      discovery: columnDiscovery.method,
      flatLayout: Boolean(columnDiscovery.flatNav),
      nativePrimary: !!document.querySelector('[data-testid="primaryColumn"]'),
      nativeSidebar: !!document.querySelector('[data-testid="sidebarColumn"]'),
      main: main ? describe(main) : null,
      sidebar: getSidebarColumn() ? describe(getSidebarColumn()) : null,
      fallbackPaths: ancestors.length ? undefined : { post: path(post), search: path(search), tab: path(tab) },
      stylesheet: Boolean(styleNode?.isConnected), adaptiveWidth: settings.adaptiveWidth,
      adaptiveFlag: root.hasAttribute('data-cleanbird-adaptiveWidth'),
      targetFeed: root.style.getPropertyValue('--cleanbird-feed-width'),
      targetMain: root.style.getPropertyValue('--cleanbird-main-width'), ancestors };
    window.prompt('Copy Cleanbird diagnostics (Ctrl+A, Ctrl+C)', JSON.stringify(data, null, 2));
  }

  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    setTimeout(() => requestAnimationFrame(scan), 150);
  }

  function start() {
    if (started) return;
    started = true;
    installPrivacyGuards();
    installFaviconGuard();
    installBackNavigationGuard();
    installPremiumNavigationGuard();
    installAutoplayGuard();
    applySettings();
    const observer = new MutationObserver(records => {
      const ownNode = node => {
        const el = node.nodeType === 1 ? node : node.parentElement;
        return Boolean(el?.closest(OWN_UI) || el?.id === 'cleanbird-styles' || el?.id?.startsWith('cleanbird-custom-favicon'));
      };
      const external = records.some(record => {
        if (ownNode(record.target)) return false;
        if (record.type !== 'childList') return true;
        const changed = [...record.addedNodes, ...record.removedNodes];
        return changed.some(node => !ownNode(node));
      });
      if (external) queueScan();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-testid', 'aria-label', 'aria-selected', 'href'] });
    window.addEventListener('popstate', queueScan);
    window.addEventListener('hashchange', queueScan);
    window.addEventListener('resize', queueScan, { passive: true });
    document.addEventListener('fullscreenchange', queueScan);
    setInterval(queueScan, 2500);
  }

  function startAfterXMount() {
    const pageShell = () => document.querySelector(
      'main, [role="main"], [data-testid="primaryColumn"]'
    );
    if (pageShell()) {
      start();
      return;
    }

    const startupObserver = new MutationObserver(() => {
      if (!pageShell()) return;
      startupObserver.disconnect();
      start();
    });
    startupObserver.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Open Cleanbird settings', openPanel);
    GM_registerMenuCommand('Reset Cleanbird settings', resetSettings);
    GM_registerMenuCommand('Cleanbird diagnostics', showDiagnostics);
  }

  if (document.documentElement) startAfterXMount();
  else document.addEventListener('readystatechange', startAfterXMount, { once: true });
})();
