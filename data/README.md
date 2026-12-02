# Daily updates file

The live site reads this file at runtime:

`/professor-gta6/data/updates.json`

A daily job may replace this file and push the static repo. No app rebuild is required. The service worker loads it from the network first and uses the cached copy only when the phone is offline.

## Schema

```json
{
  "schemaVersion": 1,
  "updatedAt": "YYYY-MM-DD",
  "items": [
    {
      "id": "unique-slug",
      "date": "YYYY-MM-DD",
      "category": "updates|side-missions|secrets|player-discoveries|trophies|videos|story",
      "status": "confirmed|rumor",
      "titleEn": "",
      "titleAr": "",
      "summaryAr": "",
      "detailsAr": "(optional, longer, steps/location)",
      "location": "(optional, English in-game names)",
      "unlock": "(optional, e.g. After Chapter 3)",
      "chapterGate": "(optional int; spoiler shield hides it until the player reaches that chapter)",
      "spoiler": false,
      "missable": false,
      "reward": "(optional)",
      "sources": [{ "label": "", "url": "" }]
    }
  ]
}
```

Rules:

- `schemaVersion` must be `1`.
- `updatedAt` and every `date` are `YYYY-MM-DD`.
- `id` is unique, lowercase, and uses letters, numbers, and hyphens.
- `category` and `status` must be one of the values above. Do not invent new ones.
- `titleEn`, `titleAr`, and `summaryAr` are required non-empty strings.
- `spoiler` and `missable` are booleans, not strings.
- `chapterGate`, when present, is an integer from 1 to 5.
- `sources` is an array. Each entry needs a non-empty `label` and an `http` or `https` `url`.
- Optional strings may be omitted. Do not send `null`.
- Do not add facts that are not in the day's sources. In-game names stay in English.
- `summaryAr` is neutral Arabic. Put each English name in its own sentence or wrap it so it can sit in an LTR chip. The app treats text inside `« »` as an English chip.

Check the file before pushing:

```bash
node public/data/validate.mjs public/data/updates.json
```

Exit code `0` means the file is valid. Any other exit code prints the errors and the file must not be published.
