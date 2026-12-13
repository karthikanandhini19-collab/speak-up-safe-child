# Speak Up, Safe Child

> When a child is found alone, anyone can speak what they see in Tamil, Hindi or English, and a clear report is ready for an officer in about a minute.

**Status:** pilot-ready MVP. It works end to end by voice. Sending to authorities is **simulated**, and the optional AI layer is **built but switched off** and untested with a key.

---

## 1. The problem

A person who finds a child alone is shocked, has busy hands, and often does not know whom to call or what to say. Many cannot type a form. Reports arrive incomplete (no place, no ages, no mention of injury), nothing tells an officer which report is urgent, and the person who reported rarely hears back.

In Krishnagiri (25 Nov 2026), two children were reportedly found near a forest road and the finders posted a video to get attention (source: Manorama News; details as reported). Acting was right, but a child's privacy matters too. Speak Up gives finders a private way to report.

Speak Up does **not** replace Childline 1098 or 112. It prepares the person before and during the call, in their own language.

## 2. What it does

- One tap on the mic, then hands-free: four short spoken questions in Tamil, Hindi or English
- Read-back of the summary and a spoken yes or no before anything is sent
- A structured report: place, number of children, ages, condition, urgency with written reasons
- An officer dashboard that sorts by urgency and flags duplicates and unusable reports
- Spoken status updates back to the person who reported (demo)
- Fallbacks: typed answer, then buttons to call 112 or 1098

## 3. High-level architecture (HLD)

```mermaid
flowchart LR
    U["Finder<br/>(speaks Tamil / Hindi / English)"]
    subgraph B["Browser: installable web app (HTML, CSS, JavaScript)"]
        S["Speech in and out<br/>(browser Web Speech API)"]
        R["Rules engine<br/>parse, urgency, safety, duplicates"]
        UI["Screens<br/>language, mic, read-back, report"]
    end
    N["Node.js server<br/>live rooms (Server-Sent Events)<br/>demo data in memory"]
    D["Officer dashboard<br/>sorted by urgency, status buttons"]
    AI["Optional AI layer<br/>(OFF by default)"]
    H["Call 112 / 1098<br/>(phone network)"]
    W["Pilot send path:<br/>WhatsApp to one agreed contact<br/>(OFF until a partner agrees)"]

    U --> S --> R --> UI
    R -. "only if key exists" .-> AI
    UI --> N
    N --> D
    D -- "status update" --> N
    N -- "spoken update" --> UI
    UI --> H
    UI -. "pilot only" .-> W
```

**In one line:** the browser does the listening, understanding and safety checks; a small Node server shares the finished report with the officer dashboard live; the person can always call 112 or 1098 directly.

### End-to-end flow

```mermaid
sequenceDiagram
    actor F as Finder
    participant B as Browser (voice + rules)
    participant S as Node server
    actor O as Officer

    F->>B: Taps mic once, speaks answer 1
    B->>F: Asks next question aloud
    F->>B: Answers (place, children, ages, condition)
    B->>F: Reads summary back
    F->>B: Says "yes" (or corrects)
    B->>B: Scores urgency, checks safety and duplicates
    B->>S: Sends confirmed report (no photo, no child name)
    S->>O: Pushes it live, urgent cases first
    O->>S: Taps "On the way" or "Mark invalid"
    S->>B: Status update
    B->>F: Speaks the update
```

## 4. Low-level architecture (LLD)

### 4.1 Browser components

```mermaid
flowchart TB
    subgraph Voice["Voice layer"]
        L["listen()<br/>speech to text"]
        SP["speak()<br/>text to speech"]
    end
    subgraph Logic["Rules engine (my code)"]
        P["parseChildren()<br/>counts and ages:<br/>Tamil, Hindi, English"]
        T["triage()<br/>urgency score with reasons"]
        SF["Safety rules<br/>no guessing, mark 'unclear',<br/>confirm before sending"]
        DU["Duplicate check<br/>similar place within 30 min"]
    end
    subgraph Flow["Conversation flow"]
        Q["Question list<br/>per language"]
        C["Read-back and<br/>yes / no confirmation"]
    end
    subgraph Shell["App shell"]
        PWA["manifest.json + sw.js<br/>installable, cached screens"]
        PR["privacy.html"]
        CFG["CONFIG<br/>(WhatsApp number empty by default)"]
    end

    Q --> SP
    L --> P --> T
    P --> SF
    T --> C
    SF --> C
    C --> DU
    C --> SP
```

*Function names are those used in the app's JavaScript; check them against `app.js` if you rename anything.*

### 4.2 Urgency scoring (explainable)

Points are added by rules, and **each point carries a written reason** shown to the officer. The score is never a black box.

| Signal | Example reason shown |
|---|---|
| Injury or illness words | "Injury or illness mentioned" |
| Young child (aged 4 or younger) | "Child aged 4 or younger" |
| "Not safe" or alone | "Children may not be safe" |
| Night time | "Reported at night" |
| Location unclear | "Location unclear" |

The total maps to an urgency label (for example MEDIUM or HIGH). High urgency or injury shows a banner telling the person to call 112 or 1098.

### 4.3 Duplicate and false-report handling

```mermaid
flowchart TD
    A["New confirmed report"] --> B{"Similar place words<br/>within 30 minutes?"}
    B -- "No" --> C["Show as new"]
    B -- "Yes" --> D["Flag: possible duplicate of [reference]"]
    D --> E["Officer sees both reports"]
    C --> F{"Location missing?"}
    F -- "Yes" --> G["Flag: location missing"]
    F -- "No" --> H["Normal"]
    E --> I["Officer decides:<br/>status buttons or Mark invalid"]
    G --> I
    H --> I
```

Nothing is deleted or merged automatically. A wrong merge could hide a second child in need, so a person makes the final call. A "link as duplicate" button is planned, not built.

### 4.4 Fallback chain

```mermaid
flowchart LR
    A["Optional AI layer<br/>(off in demo)"] -->|"fails or no key"| B["My rules<br/>(always available)"]
    B -->|"speech fails"| C["Typed answer"]
    C -->|"anything fails"| D["Buttons: call 112 / 1098"]
```

No paid service is needed to run the app.

### 4.5 Server (Node.js)

| Part | Role |
|---|---|
| Live rooms | Each room is a dashboard session; updates are pushed with Server-Sent Events |
| In-memory store | Demo reports are held in server memory only (lost on restart) |
| Status updates | Officer actions (such as "On the way") are pushed back so the reporter's phone can speak them |

### 4.6 Report object (typical fields)

`reference` · `location` · `children (count, ages)` · `condition` · `urgency + reasons` · `status` · `duplicateOf` · `invalid flag` · `timestamp`

*No photo and no child name are collected or stored.*

## 5. Tech stack

HTML, CSS and JavaScript · browser Web Speech API (listening and speaking) · Node.js · Server-Sent Events · installable web app (manifest and service worker) · Docker (optional) · no paid services.

## 6. Run it

```bash
# Node
node server.js          # open http://localhost:3000

# Docker (optional)
docker build -t speak-up .
docker run -p 8080:80 speak-up    # open http://localhost:8080
```

*Check the ports and commands against your own files before committing.*

Use Chrome for voice. Tamil speech output needs a Tamil voice installed on the device. If the mic fails, use **Demo mode** or type.

## 7. Privacy and safety

- No photos or names of children are collected or stored by the app.
- Location is added only when the user taps for it.
- Chrome's speech service may process audio. This is stated on `privacy.html`.
- The app gives basic guidance only (stay with the children, keep them warm, wait for officials). It gives no medical advice. Officers decide.
- Do not put a real person's WhatsApp number in the public code unless they agreed.

## 8. Known limits (honest list)

- Sending to authorities is **simulated**. The WhatsApp path is off until a child welfare contact agrees.
- The AI layer is built but off, and untested with a key.
- Listening needs internet. The 112 and 1098 call buttons still work on the phone network.
- Negation such as "no bleeding" is handled in English only.
- Hinglish and Tanglish partly work through keyword rules and are not widely tested.
- Tested so far with 3 people in Tamil and English (about 40 seconds to finish). Hindi, noisy places and officers are not yet tested.
- The live dashboard runs from a server; the static link has no live rooms.
- Spoken Tamil and Hindi lines were drafted with AI and need a native-speaker check.

## 9. Roadmap

1. **Validate:** test with 20 to 30 adult users in one district (teachers, parents, shopkeepers, auto drivers).
2. **Partner:** agree a report format with one child protection office, start with delivery to one agreed contact, complete a legal and data-protection review.
3. **Scale:** add languages district by district, an offline speech option, and a "link as duplicate" button.

## 10. Acknowledgements

Built by Karthika K (solo builder), Tamil Nadu. An AI coding assistant helped write code; the problem choice, safety rules, urgency design and testing decisions are mine. Incident details are from Manorama News (25 Nov 2026), as reported. National context: NCRB, *Crime in India 2024*.
