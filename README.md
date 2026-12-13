# DMDSMPRO Android

Android companion app for DMDSMPRO. The app loads the existing DMDSMPRO website and shares its backend data.

## Build APK
Open GitHub Actions, select **Build DMDSMPRO APK**, press **Run workflow**, then download the `DMDSMPRO-Android-APK` artifact after a successful run.

The Android shell includes Romanian/English preference switching, light/dark preference switching, web navigation, file selection, and runtime camera/microphone permission handling. Full translation and styling of every website page require the website frontend to listen for the `dmdsmpro:preferences` event; this Android-only repository does not change the website.