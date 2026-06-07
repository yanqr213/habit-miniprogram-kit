# Contributing

Thanks for helping improve `habit-miniprogram-kit`.

## Development Rules

- Keep the project dependency-free unless a feature clearly needs a build step.
- Keep `utils/habitStore.js` usable from Node.js smoke tests and WeChat Mini Program pages.
- Preserve the browser preview as a directly openable HTML file.
- Update both Chinese and English README sections when behavior changes.
- Do not commit private AppIDs, tokens, analytics keys, or user data.

## Local Checks

Run:

```bash
node scripts/smoke-test.js
```

The smoke test checks required project files, core habit state functions, storage cloning, README coverage, Mini Program markers, and browser preview markers.

## Suggested Pull Request Checklist

- The Mini Program still compiles in WeChat DevTools.
- `web-preview/index.html` still opens directly in a browser.
- CRUD, check-in, undo, delete, and reset sample data still work.
- New user-facing behavior is documented in both Chinese and English.
- `node scripts/smoke-test.js` passes.
