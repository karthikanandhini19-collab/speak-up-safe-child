# Speak Up, Safe Child 

A voice-first prototype that helps anyone report a child found alone, in Tamil, Hindi or English, in about a minute.

**Theme:** Public infrastructure and civic services
**State:** Tamil Nadu
**Built by:** Karthika K (solo), extension of my Round 1 idea

**Live link:** https://speak-up-safe-child.onrender.com/  
**Backup live link:** https://karthikanandhini19-collab.github.io/speak-up-safe-child/

## The problem

When an ordinary person finds a child alone, such as an auto driver, shopkeeper or passerby, they are shocked, their attention is on the child, and they often do not know whom to call or what to say. Many cannot comfortably read or type a form. On 25 Nov 2026 in Krishnagiri, Tamil Nadu, two children were reportedly found near a forest road after a night in the woods, and locals had to post a video online and tag the authorities to get attention. Reporting should not depend on luck.

## What the app does

1. The user picks Tamil, Hindi or English and taps one large microphone button.
2. The app asks four short spoken questions: where are you, how many children and about how old, is any child hurt or unwell, are the children safe right now.
3. If an answer is not heard, the app asks once more, then marks it as "unclear". It never guesses.
4. Danger words (for example blood, hurt, fever, and their Tamil and Hindi equivalents) show a red banner telling the user to call 112 or 1098.
5. The app reads the summary back and asks the user to confirm by voice or button, so a mishearing is never sent unchecked.
6. It shows a structured report with a reference number, a simulated "sent to Childline 1098 / District Child Protection Office" message, and spoken guidance: stay with the children, keep them warm and calm, do not take them far, do not give medicine, wait for officials.

**Demo mode** fills in a sample case so the whole flow can be shown without a microphone. A **typed answer box** works if the microphone fails.

## Run with Docker

```
docker compose up --build
```

Then open http://localhost:8080 in **Google Chrome**.

- No secret keys are needed.
- No environment variables are used, so no `.env` file is needed.
- The app shows its main screen immediately.

## Run without Docker

Open `index.html` in Chrome, or use the live link above.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Page structure: language buttons, microphone, confirmation and report screens |
| `style.css` | Large text, high contrast, large buttons for easy use |
| `app.js` | Question flow, speech input and output, danger-word check, rule-based extraction, report builder, Demo mode |
| `Dockerfile` | Copies the app into an nginx web server container |
| `docker-compose.yml` | Starts the app on port 8080 with one command |

## How it works

- **Speech to text:** the browser's built-in Web Speech API (`ta-IN`, `hi-IN`, `en-IN`).
- **Text to speech:** the browser's built-in speech synthesis.
- **Understanding answers:** simple rules and keyword matching. No AI model and no API key.
- **Data:** everything stays in the browser's memory. Nothing is stored, uploaded or sent anywhere.

## Limits of this prototype

- **Sending to authorities is simulated.** A real connection to Childline or district child protection offices needs their agreement.
- **Use Chrome.** Speech recognition for Tamil works best there, and it needs an internet connection.
- **Spoken Tamil needs a Tamil voice on the device.** If the device has none, the questions and guidance still appear on screen in Tamil, and the typed answer box still works.
- Extraction of the number of children and age is basic. It reads numbers and a few number words, and the full answer is always shown for confirmation.
- Accuracy depends on accent, noise and the device microphone.

## Safety and privacy

- The app prepares a report. Officials decide what happens next.
- No photos, names or personal details are collected or stored.
- The app gives no medical advice.
- In danger, the user is told to call **112** or **1098**.

## If a service stops working

Speech recognition and synthesis are isolated in the `listen()` and `speak()` functions in `app.js`, so they can be replaced with another speech service, including an open-source one, without changing the rest of the app. If speech fails, users can type their answers.

## Next steps

- Pilot with auto drivers and shopkeepers in one Tamil Nadu district.
- Agree report format and delivery with child protection offices before any real sending.
- Add more Indian languages.
- Add an optional AI model for messy mixed-language speech, with the rule-based version as a fallback.
