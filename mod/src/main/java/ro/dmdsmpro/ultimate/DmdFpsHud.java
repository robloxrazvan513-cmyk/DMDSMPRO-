package ro.dmdsmpro.ultimate;

import net.fabricmc.fabric.api.client.rendering.v1.HudLayerRegistrationCallback;
import net.fabricmc.fabric.api.client.rendering.v1.IdentifiedLayer;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.resources.ResourceLocation;

/** Lightweight FPS counter overlay with selectable color and corner. */
public final class DmdFpsHud {
    private static final int[] COLORS = {0xFF55FF55, 0xFFFFFF55, 0xFF55FFFF, 0xFFFF55FF, 0xFFFFFFFF, 0xFFFF5555};
    private static final String[] COLOR_NAMES = {"Verde", "Galben", "Cyan", "Mov", "Alb", "Rosu"};
    private static final String[] POSITION_NAMES = {"Stanga sus", "Dreapta sus", "Stanga jos", "Dreapta jos"};
    private static boolean visible = true;
    private static int colorIndex = 0;
    private static int positionIndex = 0;

    private DmdFpsHud() {}

    public static void register() {
        HudLayerRegistrationCallback.EVENT.register(drawer ->
            drawer.attachLayerAfter(IdentifiedLayer.MISC_OVERLAYS,
                ResourceLocation.fromNamespaceAndPath("dmdsmpro_ultimate", "fps_counter"),
                DmdFpsHud::render));
    }

    private static void render(GuiGraphics graphics, net.minecraft.client.DeltaTracker tickCounter) {
        Minecraft client = Minecraft.getInstance();
        if (!visible || client.player == null || client.options.hideGui) return;

        String label = "DMD FPS: " + client.getFps();
        int width = client.font.width(label);
        int height = client.getWindow().getGuiScaledHeight();
        int screenWidth = client.getWindow().getGuiScaledWidth();
        int x = (positionIndex == 1 || positionIndex == 3) ? screenWidth - width - 6 : 6;
        int y = (positionIndex == 2 || positionIndex == 3) ? height - 14 : 6;
        graphics.drawString(client.font, label, x, y, COLORS[colorIndex], true);
    }

    public static boolean isVisible() { return visible; }
    public static void toggleVisible() { visible = !visible; }
    public static void nextColor() { colorIndex = (colorIndex + 1) % COLORS.length; }
    public static void nextPosition() { positionIndex = (positionIndex + 1) % POSITION_NAMES.length; }
    public static String colorName() { return COLOR_NAMES[colorIndex]; }
    public static String positionName() { return POSITION_NAMES[positionIndex]; }
}