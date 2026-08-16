document.addEventListener('DOMContentLoaded', () => {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const countDisplay = document.getElementById('countDisplay');
    const timeSavedEl = document.getElementById('timeSaved');
    const statusPill = document.getElementById('statusPill');
    const statusText = document.getElementById('statusText');
    const resetButton = document.getElementById('resetButton'); // NEW

    // Rough average seconds saved per skipped ad — adjust to taste.
    const SECONDS_PER_SKIP = 8;

    const formatDuration = (totalSeconds) => {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = Math.floor(totalSeconds % 60);
        if (h > 0) return `${h}h ${m}m saved`;
        if (m > 0) return `${m}m ${s}s saved`;
        return `${s}s saved`;
    };

    const setStatus = (enabled) => {
        statusPill.classList.toggle('is-paused', !enabled);
        statusText.textContent = enabled ? 'Active' : 'Paused';
    };

    const setCount = (count, animate = false) => {
        countDisplay.textContent = count;
        timeSavedEl.textContent = `≈ ${formatDuration(count * SECONDS_PER_SKIP)}`;
        if (animate) {
            countDisplay.classList.remove('pulse');
            void countDisplay.offsetWidth; // restart the animation
            countDisplay.classList.add('pulse');
        }
    };

    // Load initial data
    chrome.storage.local.get(['extensionEnabled', 'skipCount'], (result) => {
        const enabled = result.extensionEnabled !== false; // Default true
        toggleSwitch.checked = enabled;
        setStatus(enabled);
        setCount(result.skipCount || 0);
    });

    // Handle toggle
    toggleSwitch.addEventListener('change', (e) => {
        chrome.storage.local.set({ extensionEnabled: e.target.checked });
        setStatus(e.target.checked);
    });

    // NEW: Handle Reset Button
    resetButton.addEventListener('click', () => {
        chrome.storage.local.set({ skipCount: 0 });
        setCount(0, true);
    });

    // Live update while the popup is open
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace !== 'local') return;
        if (changes.skipCount) {
            setCount(changes.skipCount.newValue, true);
        }
        if (changes.extensionEnabled) {
            const enabled = changes.extensionEnabled.newValue !== false;
            toggleSwitch.checked = enabled;
            setStatus(enabled);
        }
    });
});