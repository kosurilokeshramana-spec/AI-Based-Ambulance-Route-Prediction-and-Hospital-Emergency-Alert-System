# Emergency Route Intelligence

A responsive project website and browser-only demo for a proposed AI assisted ambulance route prediction and hospital emergency alert system. The project explores how route estimates and arrival alerts could support coordination. It does not claim validated response-time improvements.

## Pages

- `index.html` — project overview
- `demo.html` — fictional, browser-only dispatch and hospital alert workflow
- `how-it-works.html` — proposed workflow
- `safety.html` — human oversight, privacy, and reliability principles
- `pilot.html` — phased evaluation and readiness measures

## Interactive demo

Open **Demo console** from the homepage. Create a fictional test incident, review the illustrative route estimate, then acknowledge or close the alert in the hospital panel. Demo records stay in that browser's local storage.

The route times are fixed examples. The demo does not use a trained AI model, live traffic, a map, GPS, real dispatch systems, or hospital systems. It sends no messages and cannot share updates across devices. Use fictional data only.

## GitHub Pages

The included GitHub Actions workflow deploys the static site on pushes to `main`. The initial deployment workflow completed successfully. The public site URL is:

https://kosurilokeshramana-spec.github.io/AI-Based-Ambulance-Route-Prediction-and-Hospital-Emergency-Alert-System/

## Run locally

Open `index.html` in a browser. The site uses no build step. Google Fonts are optional; system fonts provide a fallback.

## Before any live use

Real-time routing and hospital notifications require a secure backend, authenticated roles, approved location and traffic feeds, integration with dispatch and hospital systems, and operational, clinical, privacy, and cybersecurity review. GitHub Pages hosts static files only and is not a live emergency alert infrastructure.

This project is not an operational medical or dispatch service. For an emergency, contact your local emergency number.
