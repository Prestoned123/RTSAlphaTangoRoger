# Hearthvale • The Sunward Vale

[Play solo](https://prestoned123.github.io/RTSAlphaTangoRoger/) or run the loopback co-op server below. The browser game is a separate Three.js client. The UE project is still the original six-plot prototype.

## Play

Walk with WASD. Hold Shift to sprint. Drag the camera and scroll to zoom. Touch users drag the left half for movement and the right for orbit. Hold Space to auto-target the closest slime within reach. Switch classes with 1–5 for cleave, longshot, starfire, flurry or healing radiance. Head north along the banners to find the large slime.

Hold E beside a tree or glowing rock. B spends three timber and two stone to add the next cottage. Keep the plot clear. Village funds and kills are shared in local co-op. Defeated enemies return after 24 seconds. Death returns you to the green.

## Local QA

With Node 22 run `npm ci`, `npm run build`, then `node Web/stream.mjs`. Open http://127.0.0.1:17632/ in two tabs for two players. The host runs the world at 20 Hz and sends snapshots at 10 Hz. It saves the village bank and cottage count to Saved/valley-17632.json. Player positions and enemies reset. The loopback server has no public authentication. Do not expose it directly to the internet.

Run `node Web/qa.mjs` with port 17639 free to check movement, collisions, gathering, combat, construction and a short 100-socket rehearsal. These are simulated clients on one host. This test cannot establish public capacity or frame rate.

Edit Web/valley.mjs for game logic and Web/main.js for rendering and controls. Rebuild and commit docs/game.js for Pages. Restart the local server after rebuilding. GitHub Pages hosts solo mode with browser-local storage.

## Unreal starter

- Hearthvale.uproject targets Unreal Engine 5.9. Build the HearthvaleEditor Win64 Development target and run the project with -game. The village camera and island are created at runtime on the engine Entry map. In a listen-server session, the player controller requests an action, the server checks cost and cooldown, saves ValeVillage, then replicates the shared counters. Only one server should write a given save. The Win64 client has a simpler scene and keyboard HUD. Multiplayer load and remote joins have not been verified.
- The browser demo is independent of the UE build. For a native UE web cook, install the matching Wasm target and SDK, then run RunUAT BuildCookRun -project=<absolute-path-to-uproject> -platform=Wasm -clientconfig=Development -build -cook -stage -package -archive -archivedirectory=<output-dir>. Keep these artifacts separate from docs. Test the resulting browser security headers, input and persistence before replacing the demo.

## Assets

The project looks for [Free Pack – Rocks Stylized](https://www.fab.com/listings/a0746c4b-428b-4556-b4c9-98f70c2a30d4) at /Game/FreePack-RocksStylized/Meshes/SM_Rock_01. Acquire it from Fab and add to Content locally. Without that optional mesh a basic sphere is used. No Fab or Unreal binaries are redistributed here.

## Streamer mode (Node 22+)

Run `node Web/stream.mjs` from the project root and open http://127.0.0.1:17632/ in one browser window. Capture it for the stream. Rehearse by entering !wood, !mine and !build in the terminal. Commands apply to the local server's shared village. The public Pages URL gives each visitor a separate save.

For live chat, supply TWITCH_USER_TOKEN as a private process environment variable before starting. Use a broadcaster user access token for your own Twitch app with user:read:chat, without an oauth: prefix. Never put tokens in the repository, URL or stream. See https://dev.twitch.tv/docs/chat/authenticating/ . The bridge validates the token and subscribes to channel.chat.message with EventSub. Look for "Twitch chat connected". Commands are limited to one every 1.8 seconds per chatter and four per second overall. Extra commands are dropped. Restart with a fresh token on expiry. No Twitch chat messages are sent or archived.