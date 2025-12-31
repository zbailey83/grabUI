let inspectorEnabled = false;
let lastHighlightedElement = null;
let currentSettings = {
    format: 'react_tailwind',
    includeComputed: true,
    stripSvgs: false
};

// 1. LISTEN FOR MESSAGES
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "toggle_inspector") {
        currentSettings = request.settings; // Update settings from popup
        inspectorEnabled = !inspectorEnabled;

        if (inspectorEnabled) {
            activateInspector();
            showToast("GrabberUI Active: Click any element to copy.", "info");
        } else {
            deactivateInspector();
        }
        sendResponse({ status: inspectorEnabled ? "active" : "inactive" });
    }
});

// 2. INSPECTOR MODE LOGIC
function activateInspector() {
    document.body.style.cursor = "crosshair";
    document.addEventListener("mouseover", handleHover, true);
    document.addEventListener("click", handleClick, true);
}

function deactivateInspector() {
    document.body.style.cursor = "default";
    document.removeEventListener("mouseover", handleHover, true);
    document.removeEventListener("click", handleClick, true);
    if (lastHighlightedElement) lastHighlightedElement.style.outline = "";
}

function handleHover(e) {
    if (!inspectorEnabled) return;
    e.stopPropagation();
    e.preventDefault();

    const target = e.target;
    if (lastHighlightedElement && lastHighlightedElement !== target) {
        lastHighlightedElement.style.outline = "";
    }

    target.style.outline = "2px dashed #38bdf8"; // Cyan Highlight
    lastHighlightedElement = target;
}

function handleClick(e) {
    if (!inspectorEnabled) return;
    e.stopPropagation();
    e.preventDefault();

    // Visual Flash Feedback
    const target = e.target;
    target.style.transition = "background-color 0.2s";
    const originalBg = target.style.backgroundColor;
    target.style.backgroundColor = "rgba(56, 189, 248, 0.3)";

    setTimeout(() => {
        target.style.backgroundColor = originalBg;
        target.style.outline = "";
    }, 300);

    // Execute Copy
    copyForAI(target);

    // Disable inspector after one click (Workflow preference)
    inspectorEnabled = false;
    deactivateInspector();
}

// 3. EXTRACTION & FORMATTING
async function copyForAI(element) {
    try {
        const cleanHTML = cleanElement(element, currentSettings.stripSvgs);
        const styles = currentSettings.includeComputed ? getTailwindAwareStyles(element) : "/* Computed Styles Disabled */";

        // Dynamic Prompt based on Popup Selection
        let formatInstruction = "Refactor this into semantic HTML/CSS.";
        switch (currentSettings.format) {
            case 'react_tailwind':
                formatInstruction = "Refactor this into a clean React Functional Component using Tailwind CSS.";
                break;
            case 'vue_tailwind':
                formatInstruction = "Refactor this into a Vue 3 component using Tailwind CSS.";
                break;
            case 'svelte':
                formatInstruction = "Refactor this into a Svelte component.";
                break;
        }

        const aiPayload = `
/* GRABBER_UI_START */
/* TARGET FORMAT: ${currentSettings.format} */
/* INSTRUCTION: ${formatInstruction} */
/* TASK:
   1. Analyze the structure and computed styles below.
   2. Recreate the component visually using the requested framework.
   3. Map the computed pixel values to the nearest Tailwind utility classes (if applicable).
*/

${cleanHTML}

/* VITAL STYLES (Computed Reference) */
${styles}
/* GRABBER_UI_END */
`;

        await navigator.clipboard.writeText(aiPayload);
        showToast("✅ Copied! Paste into AI IDE.", "success");

    } catch (err) {
        console.error("GrabberUI Error:", err);
        showToast("❌ Copy Failed.", "error");
    }
}

// 4. HELPER: CLEAN HTML
function cleanElement(el, stripSvgs) {
    const clone = el.cloneNode(true);

    // Remove garbage
    clone.querySelectorAll('script, style, iframe, noscript, input[type="hidden"]').forEach(n => n.remove());

    // Optional: Strip SVG paths to save tokens
    if (stripSvgs) {
        clone.querySelectorAll('svg').forEach(svg => {
            svg.innerHTML = '';
            svg.setAttribute('width', '24'); // Keep dimensions if possible
            svg.setAttribute('height', '24');
        });
    }
    return clone.outerHTML;
}

// 5. HELPER: GET STYLES
function getTailwindAwareStyles(el) {
    const s = window.getComputedStyle(el);
    const rawClass = el.getAttribute('class') || '';

    // Helper to convert RGB to Hex
    const rgbToHex = (rgb) => {
        if (!rgb || !rgb.startsWith('rgb')) return rgb;
        // Simple RGB parsing logic would go here, simplified for brevity:
        return rgb;
    };

    return \`
.element-context {
  /* Raw Classes from Source */
  @apply \${rawClass.replace(/\\s+/g, ' ').trim()};

  /* Computed Layout */
  display: \${s.display};
  flex-direction: \${s.flexDirection};
  align-items: \${s.alignItems};
  justify-content: \${s.justifyContent};
  gap: \${s.gap};
  padding: \${s.padding};
  margin: \${s.margin};

  /* Visuals */
  background-color: \${rgbToHex(s.backgroundColor)};
  color: \${rgbToHex(s.color)};
  border-radius: \${s.borderRadius};
  box-shadow: \${s.boxShadow};
  
  /* Typography */
  font-family: "\${s.fontFamily}";
  font-size: \${s.fontSize};
  font-weight: \${s.fontWeight};
  line-height: \${s.lineHeight};
}\`;
}

// 6. HELPER: TOAST NOTIFICATION
function showToast(msg, type) {
  const t = document.createElement("div");
  t.innerText = msg;
  Object.assign(t.style, {
    position: "fixed", bottom: "20px", right: "20px",
    padding: "12px 20px", background: type === "success" ? "#10B981" : "#1e293b",
    color: "#fff", borderRadius: "8px", zIndex: 9999999,
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)", fontFamily: "sans-serif", fontSize: "14px"
  });
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 500); }, 2500);
}
