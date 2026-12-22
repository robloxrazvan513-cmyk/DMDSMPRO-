# DMDSMPRO ULTIMATE — Fabric mod

The same client mod is built as two separate JAR files:

- Minecraft Java **1.21.4**
- Minecraft Java **1.21.11**

## Included commands

- `/dmdinfo` — shows the mod status, commands and DMDSMPRO website.
- `/dmdcoach` — cycles through PvP training tips for Sword, Axe, Mace, Elytra, Crystal, Bow, Shield, Trident, UHC and Netherite.

This is a client-side training companion. It does not automate combat, change reach, or provide cheats.

## Build

Use Java 21. From this folder:

```bash
gradle build
```

To build the 1.21.4 variant manually:

```bash
gradle -Pminecraft_version=1.21.4 -Ploom_version=1.9.2 -Ploader_version=0.16.9 -Pfabric_version=0.115.1+1.21.4 build
```

The CI workflow builds both versions and publishes each JAR as a separate downloadable artifact.
