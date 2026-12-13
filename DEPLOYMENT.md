# Website build and recovery

The public site tracks the direct desktop channel in src/lib/siteRelease.json. Store versions and the collaboration host have their own schedules. Keep the summary, history, metadata, translations and drawing kit in sync. Use trunk and a clean checkout. Credentials and signing material stay outside this public repository.

## Local verification

Use the Node version in .nvmrc and Python 3.12 in a virtual environment. Install requirements-test.txt for the regional drawing checks.

```sh
npm ci --include=dev
npm audit --omit=dev
CI=true npm test -- --watchAll=false --runInBand
node --test test/*.test.cjs test/*.test.mjs
python3 test/deploy-static.test.py
python3 test/robots.test.py
npm run test:regional-takeoff
npm run test:regional-geometry
npm run test:pdf-tools
npm run build
npm run verify:navigation
python3 scripts/deploy-static.py --inspect --source-sha "$(git rev-parse HEAD)"
```

If page dates change, review the content differences and record the intended publication date with PAGE_DATES_RECORD. Commit all generated source inputs, rebuild and verify the working tree is clean. A manual GitHub check covers portable tests only.

## Publication and recovery

The desktop release coordinator prepares and verifies the site, requires owner authorization, checks both public desktop feeds, then stages and activates this exact build over SSH. Configure POLYPDF_SITE_HOST privately with a restricted deployment account and a previously verified host key. Keep the previous immutable release directory through public verification. The website release never replaces /downloads or /api.

On failure, inspect the private deployment manifest and activation receipt. An interrupted upload leaves the old site selected. A failed public hash check switches back only while the candidate is still current. Verify the previous homepage digest and the live desktop feeds before retrying the same approved candidate. Stop on a changed predecessor, missing receipt or differing inventory. Keep the release incomplete until both desktop channels and all public site resources verify.
