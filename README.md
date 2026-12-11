# MindStreak — Your Daily Brain Arena

Six original daily brain challenges built for Reddit's Game of the Day Hackathon.

[Play the web edition](https://giri2412.github.io/daily-arcade/)

| Game | Challenge |
| --- | --- |
| ECHO | Choose preferences and predict community majorities |
| GLITCH | Identify corrupted symbols |
| FRACTURE | Restore a binary pattern |
| CHROMASHIFT | Match a color mosaic |
| ZERO SIGNAL | Decode a shifted message |
| INFINITE DESCENT | Navigate a seven-layer path |
| NEXUS (web edition) | Solve a unique 4×4 daily Latin-square puzzle |

## Architecture
Daily puzzles use UTC dates and deterministic generation. The web edition uses Supabase anonymous authentication, an authenticated Edge Function that calculates scores from moves, and shared rankings. The Reddit edition uses Devvit Web and Redis with Reddit user identity. The two editions maintain separate results.

## Development
Requires Node.js and npm.
```sh
npm install
npm test
npm run build
```

## Reddit deployment
Authenticate with the Devvit CLI, then use `npx devvit playtest r/YOUR_TEST_SUBREDDIT` to test in a subreddit you moderate. Use the moderator menu to create a game post. Verify all six games, repeat submissions, community results and rankings before uploading with `npx devvit upload`. Follow the Reddit developer portal's publishing and installation instructions.

## Release verification
All six web games have been gameplay-tested by the project owner. Live authenticated score persistence, voting and Reddit installation still require verification. The web edition can retain local results when online synchronization fails. Server validation rejects invalid moves and direct client score writes, but does not prevent automated solving or multiple accounts.

GitHub Pages publishes the public directory through GitHub Actions. Set Pages source to GitHub Actions.

## Nexus expansion
Nexus is a seventh, web-only daily challenge. Its unique puzzles, hint penalties, daily completion and personal best are stored locally. Practice does not alter daily results. Nexus is not yet part of the Reddit edition or shared Supabase leaderboard.
