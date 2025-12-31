# grabUI - AI Context Extractor

grabUI is a Chrome Extension designed to feed AI IDEs (Cursor, Windsurf, Copilot) with clean, formatted UI context.

## Installation
1. Download this folder.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (top right switch).
4. Click **Load unpacked**.
5. Select the `grabber-ui` folder.

## How to Use
1. **Open the Popup:** Click the GrabberUI icon in your browser toolbar.
2. **Select Format:** Choose "React + Tailwind" (or your preferred stack).
3. **Activate:** Click the blue "Activate Inspector" button.
4. **Grab:** Click on any element on the webpage.
5. **Paste:** Go to your AI IDE (Cursor, VS Code) and paste. The AI will read the embedded instructions and generate the code.

## Files
- `popup.html/js`: The UI for selecting formats.
- `content.js`: Handles the DOM inspection and "AI Packet" formatting.
- `styles.css`: Dark mode styles for the popup.
