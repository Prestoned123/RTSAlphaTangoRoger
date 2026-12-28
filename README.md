# Hearthvale • Seabell Isle

A small settlement game for building on stream. [Play the browser prototype](https://prestoned123.github.io/RTSAlphaTangoRoger/).

Chop three timber (W), mine two stone (S), then build a cottage (B). Finish six cottages. Select Warrior, Ranger, Mage, Rogue or Cleric with 1–5. Classes are identifiers for future abilities. Drag to orbit in the browser and scroll to zoom.

## Two clients

- docs is a self-contained WebGL demo. Browser progress is per origin and profile. No account, shared backend or live chat is required. The Three.js scene is original procedural geometry.
- Hearthvale.uproject targets Unreal Engine 5.9. Build the HearthvaleEditor Win64 Development target and run the project with -game. The village camera and island are created at runtime on the engine Entry map. In a listen-server session, the player controller requests an action, the server checks cost and cooldown, saves ValeVillage, then replicates the shared counters. Only one server should write a given save. The Win64 client has a simpler scene and keyboard HUD. Multiplayer load and remote joins have not been verified.
- The browser demo is independent of the UE build. For a native UE web cook, install the matching Wasm target and SDK, then run RunUAT BuildCookRun -project=<absolute-path-to-uproject> -platform=Wasm -clientconfig=Development -build -cook -stage -package -archive -archivedirectory=<output-dir>. Keep these artifacts separate from docs. Test the resulting browser security headers, input and persistence before replacing the demo.

## Assets

The project looks for [Free Pack – Rocks Stylized](https://www.fab.com/listings/a0746c4b-428b-4556-b4c9-98f70c2a30d4) at /Game/FreePack-RocksStylized/Meshes/SM_Rock_01. Acquire it from Fab and add to Content locally. Without that optional mesh a basic sphere is used. No Fab or Unreal binaries are redistributed here.

## Build on stream

Edit Web/main.js for the scene, costs, actions and local state. The interface and vector icons are in docs/index.html and Web/main.js. Run npm ci then npm run build. Serve docs over HTTP. Commit docs/game.js with source changes for Pages. Mirror rule changes in AValeState::Apply in Source/Hearthvale/Vale.cpp. Keep trusted resource changes on the host. The current cap is six plots.

Suggested first change: vote on the next building, then add a new recipe and a matching model. Do not put tokens, private saves or purchased content into this repository.
