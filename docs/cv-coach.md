# Job-seeker CV Coach
The dashboard card checks the candidate's latest saved application CV against the
Software Engineering starter track. It runs only after the candidate chooses the
track and clicks Compare my CV. Other tracks require their own reviewed criteria.

- Django endpoint `GET /access/cv-coach/resume/` checks the signed-in job seeker's
  ownership server-side, does not accept application or storage identifiers, and
  returns only a supported file under 5 MiB with private/no-store headers.
- React loads the file parsers on demand. Files and results aren't sent to any
  analysis provider, stored by the coach, or included in a hiring decision.
- The checklist distinguishes evidence in the document from an actual absence of
  skill. It neither scores nor ranks the person. Scanned PDFs and files above
  the reader limits do not receive guesses.
- The optional Word download is ThinkGreen's sanitized, placeholder-only template;
  the original example is not part of the app or repository change.

## Verify and release
1. Compare the exact running frontend/backend source with the review branch. Preserve
   any live-only layout, notification, avatar and mail changes before building.
   Never package runtime files, CV records, credentials, databases or environment files.
2. Run `python manage.py test applications.test_cv_coach` using a disposable test DB
   and `node --test Application-analyzer/src/features/cv-coach/suggestions.test.mjs`.
3. Build with `npm ci` and `npm run build` in Application-analyzer. In staging, check
   phone and desktop widths, no request before opt-in, a saved PDF and DOCX, a scanned
   PDF, a missing CV, two accounts, and existing dashboard/profile/notification flows.
4. Release backend route first and verify unauthenticated access is denied, then
   publish the frontend built from the reviewed commit. No database migration required.
5. Roll back the frontend first, then revert the route and its view if needed. Keep
   a prior build and record the deployed commit and health-check evidence.
