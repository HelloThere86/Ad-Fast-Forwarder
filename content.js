let isEnabled = true;
let observer = null;
let recentlySkipped = false;

// 1. Safe storage initialization
if (chrome.runtime?.id) {
    chrome.storage.local.get(['extensionEnabled'], (result) => {
        isEnabled = result.extensionEnabled !== false;
        if (isEnabled) startObserving();
    });
}

// 2. THE CLOAKER: Hides the ad UI visually
function cloakElement(element) {
    if (!element) return;
    try {
        element.style.setProperty('display', 'none', 'important');
        element.style.setProperty('visibility', 'hidden', 'important');
        element.style.setProperty('opacity', '0', 'important');
        element.style.setProperty('pointer-events', 'none', 'important'); 
    } catch(e) {}
}

// 3. THE SPOOFER: Fires realistic pointer events to satisfy YouTube's backend
function smashButton(element) {
    if (!element || element.offsetWidth === 0) return;
    
    const rect = element.getBoundingClientRect();
    const clickX = rect.left + (rect.width / 2);
    const clickY = rect.top + (rect.height / 2);

    const events = ['pointerenter', 'pointerover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
    
    events.forEach(type => {
        try {
            const EventClass = type.startsWith('pointer') ? PointerEvent : MouseEvent;
            element.dispatchEvent(new EventClass(type, { 
                bubbles: true, cancelable: true, view: window, buttons: 1,
                clientX: clickX, clientY: clickY, screenX: clickX, screenY: clickY,
                pointerId: 1, pointerType: 'mouse' 
            }));
        } catch(e) {}
    });
}

// 4. Main Ad-Skipping Logic
function skipAdViaVideo() {
    if (!isEnabled) return; 

    const videoPlayer = document.querySelector('.html5-video-player');
    const isAdShowing = videoPlayer && (videoPlayer.classList.contains('ad-showing') || videoPlayer.classList.contains('ad-interrupting'));
    
    if (!isAdShowing) return; 

    let adActedUpon = false;

    // A. Fast-forward the video ad
    const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
    if (video && isFinite(video.duration) && video.currentTime < video.duration - 0.1) {
        video.currentTime = video.duration - 0.1; 
        video.playbackRate = 16; 
        adActedUpon = true;
    }

    // B. ATTACK THE BUTTONS FIRST (While they still have width/height)
    const skipSelectors = [
        '.ytp-ad-skip-button-modern', '.ytp-ad-skip-button', '.ytp-skip-ad-button',
        '.videoAdUiSkipButton', '.ytp-ad-survey-skip-button', '.ytp-ad-survey-skip-button-modern',
        '.ytp-ad-overlay-close-button', '.ytp-ad-overlay-close-container',
        'button[class*="ytp-ad-skip"]', 'button[class*="ad-skip"]'
    ];

    skipSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(btn => {
            smashButton(btn); // Hit the container
            btn.querySelectorAll('*').forEach(child => smashButton(child)); // Hit internal SVGs
            try { btn.click(); } catch(e) {}
            adActedUpon = true;
        });
    });

    // C. CLOAK THE SPONSOR SCREENS SECOND
    const screenDestroyers = [
        '.ytp-ad-player-overlay',               
        '.ytp-ad-player-overlay-instream-info', 
        'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"]',
        '.ytp-ad-survey',
        '.ytp-ad-preview-container',
        '#masthead-ad'
    ];

    screenDestroyers.forEach(selector => {
        document.querySelectorAll(selector).forEach(element => {
            if (element && element.style.opacity !== '0') { 
                cloakElement(element);
                adActedUpon = true;
            }
        });
    });

    // D. Counter Logic & Relentless Background Attacking
    if (adActedUpon && !recentlySkipped) {
        recentlySkipped = true;
        incrementCounter();
        
        const checkInterval = setInterval(() => {
            const player = document.querySelector('.html5-video-player');
            const stillStuckInAdState = player && (player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting'));
            
            if (!stillStuckInAdState) {
                // YouTube has officially moved on! Cleanup.
                clearInterval(checkInterval);
                recentlySkipped = false; 
                
                screenDestroyers.forEach(selector => {
                    document.querySelectorAll(selector).forEach(el => {
                        el.style.removeProperty('display');
                        el.style.removeProperty('visibility');
                        el.style.removeProperty('opacity');
                        el.style.removeProperty('pointer-events');
                    });
                });
            } else {
                // Relentlessly force play. 
                // Note: We skip `smashButton` here because the buttons are now cloaked and have 0 offsetWidth.
                if (video && video.paused) video.play().catch(() => {});
            }
        }, 1000);
    }
}

// 5. Counter and Observer functions (Unchanged)
function incrementCounter() {
    if (!chrome.runtime?.id) return; 
    try {
        chrome.storage.local.get(['skipCount'], (result) => {
            chrome.storage.local.set({ skipCount: (result.skipCount || 0) + 1 });
        });
    } catch (err) {}
}

function startObserving() {
    if (observer) return;
    observer = new MutationObserver(() => skipAdViaVideo());
    observer.observe(document.body, { childList: true, subtree: true });
    setInterval(skipAdViaVideo, 1000); 
    skipAdViaVideo();
}