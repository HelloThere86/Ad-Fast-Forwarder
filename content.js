let isEnabled = true;
let observer = null;
let recentlySkipped = false;

// 1. Safe storage initialization
if (chrome.runtime?.id) {
    chrome.storage.local.get(['extensionEnabled'], (result) => {
        isEnabled = result.extensionEnabled !== false;
        if (isEnabled) startObserving();
    });

    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local' && changes.extensionEnabled !== undefined) {
            isEnabled = changes.extensionEnabled.newValue;
            if (isEnabled) {
                startObserving();
            } else {
                stopObserving();
            }
        }
    });
}

// 2. THE ULTIMATE CLICKER: Spoofs exact screen coordinates to beat YouTube's bot-check
function smashButton(element) {
    if (!element) return;
    
    // Calculate the exact physical center of the element on the user's screen
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return; // Skip if hidden
    
    const clickX = rect.left + (rect.width / 2);
    const clickY = rect.top + (rect.height / 2);

    // Sequence: Hover -> Press -> Release -> Click (Spoofing exact coordinates)
    const events = ['pointerenter', 'pointerover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
    
    events.forEach(type => {
        try {
            // TWEAK: Use PointerEvent for pointer events to appease YouTube's modern framework
            const EventClass = type.startsWith('pointer') ? PointerEvent : MouseEvent;
            
            element.dispatchEvent(new EventClass(type, { 
                bubbles: true, 
                cancelable: true, 
                view: window,
                buttons: 1,
                clientX: clickX,
                clientY: clickY,
                screenX: clickX,
                screenY: clickY,
                pointerId: 1,          // Only matters for PointerEvent
                pointerType: 'mouse'   // Only matters for PointerEvent
            }));
        } catch(e) {}
    });
}

// 3. Main Ad-Skipping Logic
function skipAdViaVideo() {
    if (!isEnabled) return; 

    const videoPlayer = document.querySelector('.html5-video-player');
    const isAdShowing = videoPlayer && (videoPlayer.classList.contains('ad-showing') || videoPlayer.classList.contains('ad-interrupting'));
    
    let adActedUpon = false;

    // A. Fast-forward the ad video instantly
    if (isAdShowing) {
        const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
        if (video && isFinite(video.duration) && video.currentTime < video.duration - 0.1) {
            video.currentTime = video.duration - 0.1; 
            video.playbackRate = 16; 
            adActedUpon = true;
        }
    }

    // B. Expanded skip selectors - NOW INCLUDES SURVEY & INTERSTITIAL CARDS [1, 2]
    const skipSelectors = [
        '.ytp-ad-skip-button-modern',    
        '.ytp-ad-skip-button',           
        '.ytp-skip-ad-button',
        '.videoAdUiSkipButton',
        '.ytp-ad-overlay-close-button',  
        '.ytp-ad-overlay-close-container',
        // THE MISSING CLASSES FOR YOUR SPONSOR SCREENSHOT:
        '.ytp-ad-survey-skip-button',
        '.ytp-ad-survey-skip-button-modern',
        '.ytp-ad-survey-answer-button',
        'button[class*="ytp-ad-survey-skip"]',
        // FALLBACK CATCH-ALLS:
        'button[class*="ytp-ad-skip"]',  
        'button[class*="ad-skip"]',
        'button[aria-label^="Skip ad"]',
        'button[aria-label^="Skip Ad"]',
        'button[aria-label^="Skip ads"]',
        '.ytp-ad-preview-container' 
    ];

    // C. Destroy any button found on the screen using the coordinate-spoofed smash logic
    skipSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (element && (element.offsetWidth > 0 || element.offsetHeight > 0)) {
                
                // 1. Attack the main container
                smashButton(element);
                
                // 2. Attack the inner SVG/Text children (Crucial for modern buttons)
                element.querySelectorAll('*').forEach(el => smashButton(el));
                
                // 3. Fallback native click
                try { element.click(); } catch(e) {}
                
                adActedUpon = true;
            }
        });
    });

    // D. Handle the statistics counter safely
    if (adActedUpon && !recentlySkipped) {
        recentlySkipped = true;
        incrementCounter();
        setTimeout(() => { recentlySkipped = false; }, 2000);
    }
}

// 4. Update the statistics counter safely
function incrementCounter() {
    if (!chrome.runtime?.id) return; 
    
    try {
        chrome.storage.local.get(['skipCount'], (result) => {
            let count = result.skipCount || 0;
            chrome.storage.local.set({ skipCount: count + 1 });
        });
    } catch (err) {
        console.warn("Auto-Skip: Could not update counter.", err);
    }
}

// 5. Manage the MutationObserver
function startObserving() {
    if (observer) return;
    
    observer = new MutationObserver(() => skipAdViaVideo());
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    setInterval(skipAdViaVideo, 1000); 
    skipAdViaVideo();
}

function stopObserving() {
    if (observer) {
        observer.disconnect();
        observer = null;
    }
}