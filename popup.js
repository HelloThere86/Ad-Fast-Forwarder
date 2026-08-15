document.addEventListener('DOMContentLoaded', () => {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const countDisplay = document.getElementById('countDisplay');

    // Load initial data
    chrome.storage.local.get(['extensionEnabled', 'skipCount'], (result) => {
        toggleSwitch.checked = result.extensionEnabled !== false; // Default true
        countDisplay.textContent = result.skipCount || 0;
    });

    // Handle Toggle
    toggleSwitch.addEventListener('change', (e) => {
        chrome.storage.local.set({ extensionEnabled: e.target.checked });
    });

    // Live update the counter while the popup is open
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local' && changes.skipCount) {
            countDisplay.textContent = changes.skipCount.newValue;
        }
    });
});