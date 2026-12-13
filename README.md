# Speak Up, Safe Child (குழந்தை குரல்)

**When a child is found alone, anyone can speak what they see in Tamil, Hindi or English, and a clear report is ready for an officer in about a minute.**

A voice-first web app built solo by Karthika K for the *India Runs on Voice* hackathon (Scaler × Wispr Flow).
**Theme:** Public infrastructure and civic services · **State:** Tamil Nadu

| | |
|---|---|
| **Live link** | https://speak-up-safe-child.onrender.com/ |
| **Backup live link** | https://karthikanandhini19-collab.github.io/speak-up-safe-child/ |
| **Status** | Pilot-ready prototype. Sending to authorities is simulated. |

---

## The problem

A person who finds a child alone is usually shocked, has their hands and attention on the child, and may not be able to type or read a form. They often do not know whom to call or what to say. Reports can reach responders without a clear place, ages or condition. Officers cannot easily tell which reports are urgent, duplicated or unusable, and the person who reported rarely hears what happened.

**A recent case (as reported):** on 25 Nov 2026 in Krishnagiri, Tamil Nadu, two siblings were reportedly found near a forest road after a night outside. According to Manorama News, locals recorded a video and tagged child welfare authorities online. The video helped, but a child's privacy matters too. Getting help should not mean exposing a child.

## The solution

Tap once, then just talk.

1. **Speak:** choose Tamil, Hindi or English and tap the microphone.
2. **Ask:** the app asks four short spoken questions: where are you, how many children and their ages, is anyone hurt, are they safe right now.
3. **Confirm:** it reads the summary back and takes yes or no by voice (or a large button). Nothing is sent unconfirmed.
4. **Report:** a structured report with place, number of children, ages, condition, time, a reference number, an urgency level with written reasons, and simple safety guidance.
5. **Hear back (demo):** officer status updates are spoken to the reporter's phone in their language.

No child's photo or name is collected. 112 and Childline 1098 stay one tap away on every screen.

## Features

**Voice and language**
- One tap, then the whole flow runs by voice, including the yes/no confirmation
- Tamil, Hindi and English speech input and output (`ta-IN`, `hi-IN`, `en-IN`)
- Typed answer box and Demo mode as fallbacks

**Own logic (no AI needed)**
- Parsing of the number of children and ages from messy speech, including Tamil and Hindi number words
- Explainable urgency score (Low, Medium, High) with a written reason for each point: injury words, young child, "not safe", night time, unclear location
- Danger-word alert with 112 / 1098 banner, with "no bleeding" handled in English
- Unclear answers are marked "unclear" and never guessed
- Duplicate-report flag (similar place within 30 minutes) and unusable-location flag

**Officer side (demo)**
- Dashboard sorted by urgency, with status buttons and "mark invalid"
- Live shared rooms: a report filed on one device appears on another within a second (Server-Sent Events)
- Spoken status updates back to the reporter

**Sharing and access**
- "Add my location" adds a Google Maps link, only when the user taps it
- Copy report and Share on WhatsApp (the user chooses the recipient)
- Installable on a phone, with the screens available offline (voice still needs internet)
- Privacy page linked from the footer

**Optional, off by default**
- AI layer (`/api/extract`, `/api/next`) that can read messy speech and ask one follow-up question. It needs `ANTHROPIC_API_KEY` and is switched off in the demo. The app works fully without it.
- Pilot send path: `CONFIG.reportWhatsApp` in `app.js` is empty by default. It must stay empty until a child welfare contact has agreed to receive reports.

## How it works

```
Browser                     My rules engine             Node server              Officer dashboard
speech in / out   ───►   parse · urgency ·    ───►   live rooms (SSE)   ───►   sorted by urgency,
3 languages               duplicates · safety          validates input           status buttons
                               ▲
                      optional AI (off by default)
```

**Fallback chain:** AI if a key is set → my rules → typed answer → button to call 112 or 1098.

Speech input and output are isolated in `listen()` and `speak()` in `app.js`, so the speech service can be swapped without changing the rest of the app.

## Tech stack

HTML, CSS and JavaScript (no framework) · Browser Web Speech API · Node.js with Server-Sent Events · Service worker and web app manifest · Docker

## Run it

**With Docker**

```
docker compose up --build
```

Open http://localhost:8080 in **Google Chrome**.

**With Node.js (no Docker)**

```
node server.js
```

Open http://localhost:3000 in Chrome. This runs the full app, including live rooms.

**Static only:** open `index.html` or use a live link. The core flow works; live rooms and the AI layer need the server.

No secret keys are needed to start. If you use environment variables, see `.env.example`; the app starts without a `.env` file.

### Try the live dashboard

1. Open the app on two devices (or two browser tabs) and type the same room code on both.
2. On one, open **Officer dashboard (demo)**.
3. On the other, run **Demo mode**, then **Yes, send**.
4. The report appears on the dashboard. Click **On the way** and the reporter hears the update.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Screens: language switch, microphone, confirmation, report, dashboards |
| `style.css` | Large touch targets, high contrast, urgency colours plus text |
| `app.js` | Question flow, speech, parsing, urgency, duplicates, report, dashboards |
| `server.js` | Serves the app, live rooms (SSE), optional AI endpoints |
| `Dockerfile`, `docker-compose.yml` | One-command start |
| `.env.example` | Placeholder settings (no real keys) |
| `privacy.html` | Plain-language privacy and data page |
| `manifest.json`, `sw.js`, `icon-*.png` | Installable app and offline screens |

## Privacy and safety

- The app **prepares a report. Officers decide what happens next.** It gives no medical advice.
- **No photos or names** of a child are collected or stored by this app.
- Location is added only when the user taps the button.
- Confirmation before sending, no guessing on unclear answers, emergency numbers always visible.
- **Voice recognition is provided by your browser.** Chrome may send audio to its own speech service. If the optional AI layer is enabled, the spoken answers are sent to the AI provider. See `privacy.html`.
- Live-room reports are demo data held in server memory and cleared after inactivity. Use fake data only.
- Never put API keys or a real person's phone number in this repository.

## Limits of this prototype

- **Sending to authorities is simulated.** A real connection needs an agreement with child protection offices.
- Voice needs an internet connection. Tamil speech output needs a Tamil voice on the device; otherwise text is shown on screen.
- Negation such as "no bleeding" is handled in English only. Tamil and Hindi err on the side of caution.
- The duplicate check compares words in the place name, so it can miss duplicates described differently.
- Urgency is a helper for officers, not a medical judgement.
- Live rooms work only where `server.js` runs, not on static hosting.
- The optional AI layer has not been tested with a live key.
- Not yet tested with officers or with large numbers of real users.

## Roadmap

1. **Validate:** test with 20 to 30 real users (auto drivers, shopkeepers, bus-stand staff) and measure time to a complete report.
2. **Partner:** agree report format and delivery with one district child protection unit; start with delivery to one agreed contact; complete a legal review of data protection.
3. **Scale:** more languages, district by district, through NGOs and child welfare networks.

## Acknowledgements

Built for *India Runs on Voice* by Scaler × Wispr Flow. Developed with the help of an AI coding assistant; design decisions, safety rules and testing are the author's. Incident details are as reported by Manorama News (25 Nov 2026) and have not been independently verified.

**Author:** Karthika K · Tamil Nadu · https://github.com/karthikanandhini19-collab/speak-up-safe-child
