package ro.dmdsmpro.ultimate;

import net.minecraft.client.CloudStatus;
import net.minecraft.client.Minecraft;
import net.minecraft.client.ParticleStatus;

/** Safe client-only visual settings. No combat or network manipulation. */
public final class DmdFpsSettings {
    private static boolean enabled;

    private DmdFpsSettings() {}

    public static boolean isEnabled() {
        return enabled;
    }

    public static void toggleProfile() {
        enabled = !enabled;
        apply();
    }

    public static void setEnabled(boolean value) {
        enabled = value;
        apply();
    }

    public static void apply() {
        Minecraft client = Minecraft.getInstance();
        if (client == null || client.options == null) return;

        if (enabled) {
            client.options.particles().set(ParticleStatus.MINIMAL);
            client.options.cloudStatus().set(CloudStatus.OFF);
            client.options.entityShadows().set(false);
            client.options.ambientOcclusion().set(false);
        }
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
