// background.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "hardwareClick" && sender.tab) {
        const tabId = sender.tab.id;
        const { x, y } = message.coordinates;

        const target = { tabId: tabId };

        // 1. Attach the debugger to the YouTube tab
        chrome.debugger.attach(target, "1.3", () => {
            if (chrome.runtime.lastError) {
                console.warn("Debugger attach failed:", chrome.runtime.lastError.message);
                return;
            }

            // 2. Simulate physical mouse press DOWN
            chrome.debugger.sendCommand(target, "Input.dispatchMouseEvent", {
                type: "mousePressed",
                x: x,
                y: y,
                button: "left",
                clickCount: 1
            }, () => {
                
                // 3. Simulate physical mouse press UP (Completes the click)
                chrome.debugger.sendCommand(target, "Input.dispatchMouseEvent", {
                    type: "mouseReleased",
                    x: x,
                    y: y,
                    button: "left",
                    clickCount: 1
                }, () => {
                    
                    // 4. Detach the debugger immediately so the yellow warning bar disappears fast
                    chrome.debugger.detach(target);
                });
            });
        });
    }
    return true;
});