# Speak Up, Safe Child (குழந்தை குரல்)
Voice-first tool: a bystander who finds a child alone speaks in Tamil, Hindi or English, answers four spoken questions, and gets a structured report plus spoken safety guidance. Sending to Childline 1098 / district office is SIMULATED.

## Run
    docker compose up
Open http://localhost:8080 in **Chrome** (needed for Tamil speech recognition). No keys or secrets needed.

## Notes
- Speech recognition and speech synthesis are the browser's built-in ones.
- Extraction is rule-based (no AI key). A typed fallback box works if the mic fails.
- "Demo mode" fills a sample case so the flow can be shown without a microphone.
- Nothing is stored or uploaded. No photos, no personal details.
