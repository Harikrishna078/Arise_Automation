# Getting started — JavaScript

```powershell
cd packages/javascript
npm install
npx playwright install chromium
$env:AUTO_HEADLESS="true"
npm run test:smoke
```

Plain Node.js (no TypeScript compile step). Mirrors the TypeScript package structure.
