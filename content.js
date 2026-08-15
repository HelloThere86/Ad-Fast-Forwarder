// content.js
let isEnabled = true;
let observer = null;
let recentlySkipped = false;

if (chrome.runtime?.id) {
    chrome.storage.local.get(['extensionEnabled'], (result) => {
        isEnabled = result.extensionEnabled !== false;
        if (isEnabled) startObserving();
    });

    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local' && changes.extensionEnabled !== undefined) {
            isEnabled = changes.extensionEnabled.newValue;
            if (isEnabled) startObserving();
            else stopObserving();
        }
    });
}

// THE HARDWARE CLICKER
function triggerHardwareClick(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return; 
    
    // Calculate the exact center of the button relative to the viewport
    const clickX = Math.round(rect.left + (rect.width / 2));
    const clickY = Math.round(rect.top + (rect.height / 2));

    // Send the exact coordinates to our background worker to perform the hardware click
    chrome.runtime.sendMessage({
        action: "hardwareClick",
        coordinates: { x: clickX, y: clickY }
    });
}

function skipAdViaVideo() {
    if (!isEnabled) return; 

    const videoPlayer = document.querySelector('.html5-video-player');
    const isAdShowing = videoPlayer && (videoPlayer.classList.contains('ad-showing') || videoPlayer.classList.contains('ad-interrupting'));
    let adActedUpon = false;

    // Fast-forward video ad
    if (isAdShowing) {
        const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
        if (video && isFinite(video.duration) && video.currentTime < video.duration - 0.1) {
            video.currentTime = video.duration - 0.1; 
            video.playbackRate = 16; 
            adActedUpon = true;
        }
    }

    // Check for the survey/sponsor buttons
    const skipSelectors = [
        '.ytp-ad-skip-button-modern',    
        '.ytp-ad-skip-button',           
        '.ytp-ad-survey-skip-button-modern',
        'button[class*="ytp-ad-survey-skip"]',
        'button[class*="ad-skip"]'
    ];

    skipSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (element && (element.offsetWidth > 0 || element.offsetHeight > 0)) {
                // Execute hardware-level click
                triggerHardwareClick(element);
                adActedUpon = true;
            }
        });
    });

    if (adActedUpon && !recentlySkipped) {
        recentlySkipped = true;
        incrementCounter();
        setTimeout(() => { recentlySkipped = false; }, 2000);
    }
}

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

function stopObserving() {
    if (observer) { observer.disconnect(); observer = null; }
}