package ro.dmdsmpro.ultimate;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;

/** Small in-game settings menu opened with /dmdfps. */
public final class DmdFpsScreen extends Screen {
    private final Screen parent;

    public DmdFpsScreen() { this(null); }
    public DmdFpsScreen(Screen parent) {
        super(Component.literal("DMD FPS • PvP BOOST"));
        this.parent = parent;
    }

    @Override
    protected void init() {
        int center = this.width / 2;
        int y = Math.max(34, this.height / 4 - 5);

        addRenderableWidget(Button.builder(profileLabel(), button -> {
            DmdFpsSettings.toggleProfile();
            button.setMessage(profileLabel());
        }).bounds(center - 112, y, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Particule: Minimal / Toate"), button ->
            DmdFpsSettings.toggleParticles()
        ).bounds(center - 112, y + 25, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Nori: Oprit / Pornit"), button ->
            DmdFpsSettings.toggleClouds()
        ).bounds(center - 112, y + 50, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Umbre entitati: Pornit / Oprit"), button ->
            DmdFpsSettings.toggleEntityShadows()
        ).bounds(center - 112, y + 75, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Iluminare fina: Pornit / Oprit"), button ->
            DmdFpsSettings.toggleSmoothLighting()
        ).bounds(center - 112, y + 100, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Afisaj FPS: " + (DmdFpsHud.isVisible() ? "PORNIT" : "OPRIT")), button -> {
            DmdFpsHud.toggleVisible();
            button.setMessage(Component.literal("Afisaj FPS: " + (DmdFpsHud.isVisible() ? "PORNIT" : "OPRIT")));
        }).bounds(center - 112, y + 125, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Culoare FPS: " + DmdFpsHud.colorName()), button -> {
            DmdFpsHud.nextColor();
            button.setMessage(Component.literal("Culoare FPS: " + DmdFpsHud.colorName()));
        }).bounds(center - 112, y + 150, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Pozitie FPS: " + DmdFpsHud.positionName()), button -> {
            DmdFpsHud.nextPosition();
            button.setMessage(Component.literal("Pozitie FPS: " + DmdFpsHud.positionName()));
        }).bounds(center - 112, y + 175, 224, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Inchide"), button -> onClose())
            .bounds(center - 112, y + 200, 224, 20).build());
    }

    private static Component profileLabel() {
        return Component.literal("Profil PvP FPS BOOST: " + (DmdFpsSettings.isEnabled() ? "ACTIV" : "INACTIV"));
    }

    @Override
    public void render(GuiGraphics graphics, int mouseX, int mouseY, float delta) {
        renderBackground(graphics, mouseX, mouseY, delta);
        graphics.drawCenteredString(this.font, this.title, this.width / 2, Math.max(12, this.height / 4 - 22), 0xFFFFFF);
        super.render(graphics, mouseX, mouseY, delta);
    }

    @Override
    public void onClose() { Minecraft.getInstance().setScreen(parent); }
}