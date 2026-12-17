# Restoring the previous profile

The profile README as it was before the December 2026 redesign is kept in three places:

| Where | What |
|---|---|
| `backup/README.pre-redesign.md` | A plain copy of the old README, in this folder |
| Tag `backup/pre-redesign-2026-12-18` | The whole repository exactly as it was |
| Branch `backup/original-profile` | Same commit as the tag, as a branch |

The old banner image (`Black Minimal Motivation Quote LinkedIn Banner.png`) was left untouched in the repository root, so the old README still renders.

## Go back to the old profile

Restore only the README and keep everything else:

```bash
git checkout backup/pre-redesign-2026-12-18 -- README.md
git commit -m "Restore the previous profile README"
git push
```

To stop the daily stats refresh as well, delete `.github/workflows/profile-stats.yml` in the same commit.
