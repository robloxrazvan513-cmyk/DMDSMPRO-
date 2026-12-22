# DMDSMPRO PvP FPS BOOST — Fabric

Client-side visual optimization and PvP coaching mod. The same source is built into two separate JARs:

- Minecraft Java **1.21.4**
- Minecraft Java **1.21.11**

## Commands

- `/dmdfps` — opens the in-game settings menu.
- `/dmdfps on` — enables the PvP FPS profile.
- `/dmdfps off` — disables the profile (it does not restore previous settings; change individual options in Minecraft settings if needed).
- `/dmdinfo` — shows mod information.
- `/dmdcoach` — shows a PvP practice tip.

## Settings changed by the profile

- Particles: Minimal
- Clouds: Off
- Entity shadows: Off
- Ambient occlusion / smooth lighting: Off

These are ordinary client graphics settings. The mod does not change reach, attack speed, knockback, movement, hit registration, packets, or server state. It does not replace Sodium, Lithium, FerriteCore, EntityCulling, or ImmediatelyFast.

## Build

Java 21 is required. GitHub Actions builds both Minecraft versions separately when files in `mod/` change or when the workflow is started manually.

Artifacts are named:

- `DMDSMPRO-Fabric-MC-1.21.4`
- `DMDSMPRO-Fabric-MC-1.21.11`

Each artifact contains the mod JAR. Download the matching artifact ZIP from the Actions run, extract the JAR, and put it in the launcher's `mods` folder together with Fabric API.

## Zalith and Mojo

Use the Minecraft Java profile with Fabric Loader matching the game version. Put the matching JAR in that profile's `mods` directory. Zalith/Mojo support depends on their version and renderer; the mod itself targets Fabric Java Edition, not Bedrock.

## Notes

The FPS profile changes visual settings only. It cannot guarantee a fixed FPS increase; results depend on device, renderer, shader packs, resource packs, and other mods.
