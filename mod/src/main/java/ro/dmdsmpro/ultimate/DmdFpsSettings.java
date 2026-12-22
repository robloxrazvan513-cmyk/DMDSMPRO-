package ro.dmdsmpro.ultimate;

import net.minecraft.client.CloudStatus;
import net.minecraft.client.Minecraft;
import net.minecraft.server.level.ParticleStatus;

/** Safe client-only visual settings. No combat or network manipulation. */
public final class DmdFpsSettings {
    private static boolean enabled;
    private static boolean captured;
    private static ParticleStatus oldParticles;
    private static CloudStatus oldClouds;
    private static boolean oldEntityShadows;
    private static boolean oldAmbientOcclusion;
    private static boolean oldVsync;
    private static int oldRenderDistance;

    private DmdFpsSettings() {}

    public static boolean isEnabled() { return enabled; }

    public static void toggleProfile() { setEnabled(!enabled); }

    public static void setEnabled(boolean value) {
        Minecraft client = Minecraft.getInstance();
        if (client == null || client.options == null || enabled == value) return;

        if (value) {
            oldParticles = client.options.particles().get();
            oldClouds = client.options.cloudStatus().get();
            oldEntityShadows = client.options.entityShadows().get();
            oldAmbientOcclusion = client.options.ambientOcclusion().get();
            oldVsync = client.options.enableVsync().get();
            oldRenderDistance = client.options.renderDistance().get();
            captured = true;

            client.options.particles().set(ParticleStatus.MINIMAL);
            client.options.cloudStatus().set(CloudStatus.OFF);
            client.options.entityShadows().set(false);
            client.options.ambientOcclusion().set(false);
            client.options.enableVsync().set(false);
            client.options.renderDistance().set(Math.min(6, oldRenderDistance));
        } else if (captured) {
            client.options.particles().set(oldParticles);
            client.options.cloudStatus().set(oldClouds);
            client.options.entityShadows().set(oldEntityShadows);
            client.options.ambientOcclusion().set(oldAmbientOcclusion);
            client.options.enableVsync().set(oldVsync);
            client.options.renderDistance().set(oldRenderDistance);
            captured = false;
        }

        enabled = value;
        client.options.save();
    }

    public static void toggleParticles() {
        Minecraft client = Minecraft.getInstance();
        if (client == null) return;
        ParticleStatus current = client.options.particles().get();
        client.options.particles().set(current == ParticleStatus.MINIMAL
                ? ParticleStatus.ALL : ParticleStatus.MINIMAL);
        client.options.save();
    }

    public static void toggleClouds() {
        Minecraft client = Minecraft.getInstance();
        if (client == null) return;
        client.options.cloudStatus().set(client.options.cloudStatus().get() == CloudStatus.OFF
                ? CloudStatus.FANCY : CloudStatus.OFF);
        client.options.save();
    }

    public static void toggleEntityShadows() {
        Minecraft client = Minecraft.getInstance();
        if (client == null) return;
        client.options.entityShadows().set(!client.options.entityShadows().get());
        client.options.save();
    }

    public static void toggleSmoothLighting() {
        Minecraft client = Minecraft.getInstance();
        if (client == null) return;
        client.options.ambientOcclusion().set(!client.options.ambientOcclusion().get());
        client.options.save();
    }
}