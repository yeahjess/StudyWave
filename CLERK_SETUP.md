# Clerk setup for Studywave

Studywave uses Clerk's JavaScript SDK for sign-in and the account menu. After a first sign-in, students set a preferred name, grade, board, birthday (optional), subject marks (optional), and study preferences. They then land on a personalized “What would you like to do today?” screen. The in-app **My profile** page lets them edit these details later.

## Connect your Clerk app

1. In Clerk, create a Studywave application and choose the sign-in methods you want students to use.
2. Copy the **Publishable key** from the Clerk dashboard. It begins with `pk_test_` during development or `pk_live_` in production.
3. The development Publishable Key for the Studywave Clerk app is already in `studywave.html`. Replace it only when switching to another Clerk instance.

   ```html
   <meta name="clerk-publishable-key" content="">
   ```

4. Serve Studywave on `http://localhost` for development or your deployed HTTPS domain. Clerk will not initialize from a `file://` URL.
5. Add the development and production domains in Clerk's domain settings, then test sign-up, email verification, sign-in, account management, and sign-out.

The publishable key is intended for frontend use. **Never put a Clerk Secret Key in this HTML file or in a browser script.** A production API or data service must verify Clerk session tokens on the server before exposing student, classroom, or assignment data. This project currently contains no such backend.

## Current integration boundary

- The prebuilt Clerk sign-in UI is loaded from the Frontend API domain encoded in the publishable key.
- Clerk colors are set to Studywave's ink, lilac, and paper palette.
- A confirmed Clerk session populates the welcome screen and mounts Clerk's user menu.
- The student profile is saved to Clerk `unsafeMetadata` with `user.updateMetadata()` so it follows the account. This field is user-editable and must not be used as a trusted academic record or authorization source.
- Birthday and marks are optional. Keep production privacy disclosures and data-retention choices aligned with the audience and applicable requirements.
- The current key is for Clerk development, not production. Production requires a production instance, verified domain, and production Publishable Key.
- Classroom data, student roles, saved progress, and the AI helper still need a backend and access rules.