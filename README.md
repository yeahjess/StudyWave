# Studywave

Studywave is a student study-app prototype with a retro/Y2K interface, Clerk sign-in, first-time profile setup, a personalized welcome hub, an editable student profile, a focus timer, guided study techniques, and an NCERT learning-plan preview.

## Open the app

The public app link will be [https://yeahjess.github.io/StudyWave/](https://yeahjess.github.io/StudyWave/) after the first GitHub Pages deployment finishes. Visitors can open the site directly; they do not need Node.js or terminal commands.

## Run the preview

Requires Node.js 18 or newer. From this folder, run:

```sh
npm run dev
```

Then open the address printed by the server (normally [http://localhost:4173](http://localhost:4173)). Run Studywave through this server rather than opening `studywave.html` directly; Clerk needs a web origin instead of a `file://` URL.

## Current boundary

This is a browser demo, not a Play Store release. Profile preferences and self-entered student details are saved in Clerk user `unsafeMetadata` so they follow the account. Clerk describes this metadata as frontend-readable and frontend-writable; treat grades and marks as unverified personalization only, never as trusted academic records or authorization data. Birthday and marks are optional. There is no production Clerk instance, application API server, classroom database, native Android project, real app blocking, or connected AI service yet. Do not add a Clerk Secret Key to frontend code.

