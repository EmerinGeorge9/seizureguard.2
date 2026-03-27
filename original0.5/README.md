# Intelligent Epilepsy Monitoring with Facial Recognition

An accessible, AI-powered web dashboard designed to run in Microsoft Edge or any modern browser without requiring Node.js. It leverages local webcam feeds and client-side machine learning to detect visual early warning signs of seizures (such as facial behaviors, blinks, emotional distress, and prolonged unresponsiveness) and trigger critical auditory, visual, and simulated SMS emergency alerts.

## Project Features
*   **No Node.js/NPM Required:** Built with standard HTML, CSS, and browser-native Javascript/React via CDN links.
*   **Local AI Processing:** Uses `face-api.js` to process facial expressions, landmarks, blinking, and movement directly in the browser. No video is ever sent to a remote server.
*   **Prolonged Staring & Unresponsive Detection:** Analyzes micro-movements to detect 10-second freezing spells (absence seizures).
*   **Emergency Contact Alerts:** Simulates notifying emergency contacts via text and voice calls when seizure risk escalates past normal thresholds.
*   **Interactive Safety Alarms:**
    *   **High Risk (100%)**: Triggers a loud bugle alarm, an un-missable screen-blocking red UI overlay, and an automated voice prompt asking "Are you okay?" The user must interact to dismiss the alert.
    *   **Moderate Risk (40%-74%)**: Silently logs the status and prepares the system for potential escalation.

## How to Run the App (Terminal)

Because this project is built directly with HTML and React via CDN (to support environments without Node), you simply need to serve the directory containing your project files over a local web server to avoid CORS (Cross-Origin Resource Sharing) restrictions when loading the AI models.

### Step 1: Open Your Terminal
Open PowerShell, Command Prompt, or your preferred terminal and navigate to the project folder. You can also open the terminal directly inside VS Code (`Terminal -> New Terminal`).

```bash
cd desktop\mini\p2,ori
```

### Step 2: Start a Local Web Server

**Option A: Using Python (Recommended if installed)**
If you have Python installed, this is the easiest way. Run the following command:
```bash
python -m http.server 8000
```

**Option B: Using standard NPM Server (If you have Node installed)**
If you have Node.js installed, you can launch a quick static server:
```bash
npx serve .
```

### Step 3: Open in Microsoft Edge
Once the server is running, the terminal will give you a local address.
1. Open **Microsoft Edge** (or Chrome).
2. Type `http://localhost:8000` (or `http://localhost:3000` if using `npx serve`) into the address bar.
3. Allow the browser to access your Camera when prompted.
4. Wait a few moments for the AI models (tinyFaceDetector, faceLandmark68Net, faceExpressionNet) to load completely.

## Usage Guide
*   **Start Monitoring:** Click "Start Camera". Face detection will overlay on your webcam feed.
*   **Testing Prolonged Staring (100% Risk):** Remain entirely still within the camera frame without blinking for *exactly 10 seconds*. The system will immediately elevate your risk to 100%, sound the alarms, and speak the emergency prompt.
*   **Testing Elevated Risk:** Display extreme facial emotions (Fear, Anger) while fidgeting or moving rapidly to raise the calculated risk score.
*   **Dismissing the Alarm:** During a High-Risk event, you must click the green **"YES, I AM OKAY"** button in the center of the pulsing red screen to verify responsiveness and reset the system.

## Troubleshooting
*  **Models not loading:** Ensure you are running through a local server (`http://localhost`) and not directly opening the `index.html` file via`file:///`. Browsers block local file access to external model weights for security reasons.
*  **Camera not showing:** Verify another app (like Zoom or Teams) isn't actively using your webcam. Ensure your browser has given permissions to the site.
