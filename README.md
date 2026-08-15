# YouTube Ad Fast-Forwarder

A lightweight browser extension that automatically fast-forwards YouTube video advertisements so you don't have to wait for the ad duration to finish.

## 🚀 How It Works

When a YouTube advertisement starts, the extension detects the ad and automatically moves the ad playback forward.

Instead of waiting for an advertisement such as:

> **Ad — 5 seconds**

the extension fast-forwards through the available ad playback, allowing the actual video to continue as quickly as possible.

The extension does **not** block YouTube ads or remove them from the page. It simply automates the playback controls to reduce the amount of time spent waiting for an advertisement.

## ✨ Features

* ⚡ Automatically fast-forwards YouTube advertisements
* 🎥 Works while watching normal YouTube videos
* 🪶 Lightweight and simple
* 🔄 Automatically detects advertisements as they appear
* 🚫 No need to manually click anything
* 🛠️ Designed as a simple browser-extension project for learning and experimentation

## 📦 Installation

### Chrome / Chromium-based browsers

1. Clone or download this repository.

```bash
git clone https://github.com/YOUR-USERNAME/youtube-ad-fast-forwarder.git
```

2. Open your browser and navigate to:

```text
chrome://extensions/
```

3. Enable **Developer mode**.

4. Click **Load unpacked**.

5. Select the extension's project folder.

6. Open YouTube and play a video.

The extension should automatically activate when an advertisement is detected.

## 🧠 How It Works Technically

The extension runs a content script on YouTube pages and monitors the video player for changes indicating that an advertisement is currently playing.

When an advertisement is detected, the extension interacts with the video playback controls to accelerate the advertisement rather than waiting for its normal duration.

The project uses standard browser-extension technologies such as:

* JavaScript
* HTML
* CSS
* Chrome Extension APIs
* DOM manipulation
* Video element controls

## 📁 Project Structure

```text
youtube-ad-fast-forwarder/
│
├── manifest.json
├── content.js
├── popup.html
├── popup.js
├── popup.css
└── README.md
```

> The exact files may differ depending on the current implementation.

## ⚠️ Limitations

YouTube frequently changes its website and video-player implementation. Because of this, the extension may stop working or behave differently after future YouTube updates.

The extension also depends on being able to interact with YouTube's video player through the browser.

## 🎯 Project Goal

This project was created as a small browser-extension experiment to explore:

* Browser extension development
* JavaScript DOM manipulation
* Detecting dynamically changing web pages
* Working with HTML5 video elements
* Automating browser interactions

## 📜 Disclaimer

This project is provided for educational and experimental purposes.

It does not remove advertisements from YouTube. It only automates video playback while an advertisement is playing.

## 🤝 Contributing

Contributions, improvements, and bug reports are welcome.

If YouTube changes its player and the extension stops working, feel free to open an issue or submit a pull request.

## ⭐ Support

If you find the project useful, consider giving the repository a ⭐ on GitHub.
