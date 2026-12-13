Publish production artifacts or change live update feeds only on explicit owner request.

## Storage on the Mac mini

Keep 40 GB (40,000,000,000 bytes) available on the Data volume, plus the job’s peak scratch usage before starting. Check `df -k "$HOME"` before installs, builds, simulator runs and packaging, and again at handoff. Multiply Available by 1,024. If space is tight, finish safe cleanup or use approved storage before starting another heavy job.

Reuse a verified clean workspace when possible. Keep each task’s scratch output in one named location. At closeout, remove only your own reproducible output after checking open files, symlinks, Git status and worktree references. Preserve unfinished work, customer data, signed artifacts, release evidence, backups and secrets. Report free space, retained paths and the reason for each exception. See [release instructions](DEPLOYMENT.md).
