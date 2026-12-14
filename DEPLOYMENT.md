# Website build and recovery

The public site tracks the direct desktop channel in src/lib/siteRelease.json. Store versions and the collaboration host have their own schedules. Keep the summary, history, metadata, translations and drawing kit in sync. Use trunk and a clean checkout. Credentials and signing material stay outside this public repository.

## Storage on the Mac mini

1. Before installing tools or freezing a candidate, record the host, commit, working tree and available bytes on each volume holding source, scratch or evidence. Use `df -k "$HOME"` and multiply the Available column by 1,024 for the mini’s Data volume.
2. Reserve 20 GB (20,000,000,000 bytes, about 18.63 GiB) plus the estimated peak for concurrent jobs, native builds, simulators and staging. Serialize large jobs or move completed runs to approved private storage if needed. Recheck before packaging, retries and handoff. Stop new heavy work if the reserve is at risk.
3. Reuse a clean checkout and one scratch directory per job. Reference existing verified inputs by hash. Keep durable receipts, signed outputs and recovery material separate from disposable files.
4. On success, failure or cancellation, check active files, symlinks, Git status, unpushed commits and worktree links. Retire only task-owned, reproducible outputs. Preserve unfinished work, customer inputs, credentials and rollback evidence. Verify checksums and a test restore before retiring archived originals. Never purge system or shared folders by age alone.
5. Record free bytes before and after cleanup, retained paths and their owners in the private handoff. If the mini remains below 20 GB, report the shortfall before another release.

The desktop coordinator rechecks the site volume before installing dependencies. The 3 GiB serial site budget requires 23,221,225,472 free bytes including the reserve. The December 14, 2026 rehearsal measured about 1.42 GB from a clean checkout through the multilingual build and its dependency setup. Check the same budget before running the manual commands below and increase the estimate for larger jobs.

## Local development

After installing dependencies, use `npm start` for local development. It listens on `127.0.0.1` by default. Set `PORT` to select a different port or `BROWSER=none` to skip opening a tab. The launcher uses the React application compiler with webpack-dev-server 5. Only `/api/` and `/downloads/` go to the proxy in package.json. The default proxy connects to the live site. Use the local fixture in `node --test test/start-browser.test.cjs` for request tests.

When upgrading build tools, check `npm audit --include=dev`, run the local verification below and compare the complete deployment inventories from two independent builds. Check hot reload and the development proxy after a server change.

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
