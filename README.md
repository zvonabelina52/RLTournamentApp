# Rocket League Tournament Notifier

A React Native mobile app that displays real-time Rocket League tournament schedules. No more tabbing out of the game to check when the next tournament starts.

## What This Does

This mobile app connects to a live tournament data source and shows you all of today's Rocket League tournaments in one clean interface. You can see:

- Tournament times
- Game modes (Soccar, Heatseeker, Rumble, Hoops, etc.)
- Team sizes (2v2, 3v3)
- Live updates synced from the game

## The Problem

If you play Rocket League tournaments, you know the frustration of constantly checking the in-game carousel to see the schedule. This app solves that by putting all tournament info on your phone, so you can check without interrupting your gameplay.

## How It Works

This app is part of a larger system:

1. **Scanner** (separate project) - Reads the schedule from Rocket League (PsyNet API or OCR), available as a separate GitHub repo at: https://github.com/zvonabelina52/rocket-league-tracker
2. **Backend API** - Stores and serves tournament data (Express.js on Render)
3. **This App** - Displays tournaments on your phone

The scanner runs on your PC and automatically updates the backend whenever it detects new tournaments. The app fetches this data and displays it with a clean, game-inspired UI.

## Features

- Next tournament highlighted, with a live countdown
- Filters for today/tomorrow, mode and team size
- Times shown in the phone's own timezone
- Refreshes every 5 minutes, when you return to the app, and on pull-to-refresh
- Works offline with the last saved schedule, and shows how old the scan is
- Game-themed dark UI with color-coded modes

## Tech Stack

- React Native / Expo
- TypeScript
- Expo Router
- AsyncStorage for the offline schedule
- Express backend

## Setup

You need Node.js 22.18 or newer. The app and the backend are separate projects,
each with its own `npm install`.

**App:**
```bash
cd RLTournamentAppFrontend
npm install
npx expo start
```
Scan the QR code with Expo Go, or press `a` (Android emulator) / `i` (iOS simulator).
It uses the live Render backend unless you tell it otherwise.

**Backend (only for local development):**
```bash
cd RLTournamentAPI
npm install
npm run dev
```
To point the app at it, create `RLTournamentAppFrontend/.env.local` and restart Expo:
```
EXPO_PUBLIC_API_URL=http://192.168.X.X:3000/api
```
Use your PC's IP address for a real phone, `10.0.2.2` for the Android emulator,
or `localhost` for the iOS simulator.

## Project Structure

```
RLTournamentApp/
├── RLTournamentAppFrontend/     # Expo app
│   ├── app/                     # Routes only (Expo Router)
│   ├── src/
│   │   ├── screens/             # Schedule, loading screen
│   │   ├── components/          # Countdown gauge, rows, filters
│   │   ├── hooks/               # Loading, refreshing, offline fallback
│   │   ├── services/            # API client and cache
│   │   └── utils/schedule.ts    # Dates, filters, countdowns (tested)
│   └── tests/
└── RLTournamentAPI/             # Express backend, deployed on Render
    ├── server.js                # Routes
    ├── schedule.js              # Validation and time logic
    ├── store.js                 # Memory + disk storage
    └── test/
```

## Backend API

```
GET  /health
GET  /api/tournaments
GET  /api/tournaments/today       # Whole latest scan, about the next 24 hours
GET  /api/tournaments/upcoming    # Not started yet
GET  /api/tournaments/next        # Next one, with a countdown
GET  /api/tournaments/mode/:mode
POST /api/tournaments/update      # Called by the tracker
```

Environment variables:

| Variable | Meaning |
|---|---|
| `UPDATE_API_KEY` | Secret the tracker must send to update the schedule. **If unset, anyone can overwrite it.** Set the same value as `SYNC_API_KEY` in the tracker's `.env`. |
| `DATA_FILE` | Where the latest schedule is saved (default `data/latest.json`) |
| `PORT` | Default `3000` |

Render's free tier wipes the disk when it sleeps or redeploys. The tracker's
`keep_server_alive.py` re-sends the last scan when it finds the server empty.

## Development

### Tests and checks

```bash
cd RLTournamentAppFrontend && npm test && npm run typecheck && npm run lint
cd RLTournamentAPI && npm test
```

## Deployment

### Web app (computers, iPhone and Android)

Host it for free as a Render **Static Site** from this repository:

| Setting | Value |
|---|---|
| Root Directory | `RLTournamentAppFrontend` |
| Build Command | `npm ci && npx expo export --platform web` |
| Publish Directory | `dist` |

It rebuilds on every push. On a phone, open the address and choose
**Add to Home Screen** to use it like an app.

### Android app

In `RLTournamentAppFrontend`:
```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```
This gives a link to an APK that you can send to other people. Version 1.1.0 added
native modules, so it needs a new build; an over-the-air update isn't enough.

An installable iPhone build needs a paid Apple Developer account. Use the web app instead.

### Keeping the schedule available

Render's free backend sleeps after 15 minutes without traffic and then loses the
schedule. To avoid that, have a free uptime monitor request `/health` every 10 minutes,
and run the tracker on a schedule.

## Troubleshooting

### Cannot connect to backend

**Problem:** App shows "Offline"

**Solutions:**
1. Check backend is running (visit health endpoint in browser)
2. If you set `EXPO_PUBLIC_API_URL`, check it matches your backend
3. For physical devices, ensure same WiFi network
4. Check device firewall isn't blocking connections
5. For Render backend, first request may take 30-60 seconds (cold start)

### App shows no tournaments

**Problem:** Connection works but no tournaments display

**Solutions:**
1. Verify backend has data: `curl YOUR_BACKEND_URL/api/tournaments/today`
2. Check scanner has run and synced data
3. Look at React Native debugger console for errors
4. The app hides tournaments that have finished, so an old scan can look empty

### iOS Simulator issues

**Problem:** App crashes or doesn't load on iOS

**Solutions:**
1. Reset simulator: Device → Erase All Content and Settings
2. Clear Expo cache: `npx expo start -c`
3. Reinstall dependencies: `rm -rf node_modules && npm install`

### Android Emulator issues

**Problem:** Slow performance or connection issues

**Solutions:**
1. Use `10.0.2.2` instead of `localhost` for API calls
2. Increase emulator RAM in AVD Manager
3. Enable hardware acceleration

## UI/UX Design

The countdown is modelled on the boost meter in the game:

- **Hours away:** blue, one segment per 15 minutes
- **Final hour:** orange, one segment per minute
- **Team sizes** are drawn as blue and orange players
- **Each game mode** has its own icon and color
- **From 900px wide**, the countdown stays beside the schedule while it scrolls

Colors, fonts and the breakpoint are in `src/theme.ts`. The typeface is Saira.

## Screenshots

(Add screenshots here showing the loading screen, tournament list, and connection status)

## Limitations & Known Issues

- Schedules cover about the next 24 hours, for the region the tracker is set to
- Render's free tier can take about a minute to wake up
- No push notifications yet

## Future Improvements

- Push notifications before tournaments
- Favorite game modes
- Schedule history

## Related Projects

This app is part of a larger tournament tracking system:

- **Tournament Scanner** - Python OCR tool that captures data from Rocket League
- **Backend API** - Express.js REST API (this repo's backend folder or separate repo)

## Contributing

Found a bug or want to add a feature? Contributions are welcome!

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/cool-thing`)
3. Make your changes
4. Test on both iOS and Android if possible
5. Submit a pull request

## Acknowledgments

- Built with React Native and Expo
- UI inspired by Rocket League's visual style
- Backend powered by Express.js and Render

## License

MIT License - feel free to use this for your own projects.

## Contact

Questions or suggestions? Open an issue on GitHub.

---

**Note:** This is a fan-made tool and is not affiliated with Psyonix or Epic Games.
