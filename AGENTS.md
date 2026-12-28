## LocalBiz application structure

- Keep marketplace queries and row conversions in `src/lib/localbiz-cloud.ts`, member session state in `src/lib/localbiz-auth.ts`, and signed private-media rendering in `src/components/localbiz/media-image.tsx`; this keeps shared views consistent while respecting owner access and private storage.
- Keep saved customer listings on the public `/saved` route and enforce ownership with database row policies, so one shareable page can show signed-out and signed-in states safely.
