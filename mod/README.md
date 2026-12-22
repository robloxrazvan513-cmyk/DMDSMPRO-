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


## Instalare
1. Instalează Fabric Loader pentru versiunea Minecraft dorită și Fabric API.
2. Copiază JAR-ul DMDSMPRO ULTIMATE în folderul `mods` al jocului.
3. Pornește Minecraft.
4. În chat folosește `/dmdinfo` sau `/dmdcoach`.

Notă: această versiune este un companion client-side pentru sfaturi PvP. Asocierea contului Minecraft cu site-ul, XP-ul și statisticile PvP online nu sunt încă implementate în acest JAR.
