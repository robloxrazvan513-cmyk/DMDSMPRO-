package ro.dmdsmpro.ultimate;

import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;

/** Small in-game settings menu opened with /dmdfps. */
public final class DmdFpsScreen extends Screen {
    private final Screen parent;

    public DmdFpsScreen() {
        this(null);
    }

    public DmdFpsScreen(Screen parent) {
        super(Component.literal("DMDSMPRO PvP FPS BOOST"));
        this.parent = parent;
    }

    @Override
    protected void init() {
        int center = this.width / 2;
        int y = this.height / 4;

        addRenderableWidget(Button.builder(profileLabel(), button -> {
            DmdFpsSettings.toggleProfile();
            button.setMessage(profileLabel());
        }).bounds(center - 105, y, 210, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Particule: Minimal / Toate"), button -> {
            DmdFpsSettings.toggleParticles();
        }).bounds(center - 105, y + 26, 210, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Nori: Oprit / Pornit"), button -> {
            DmdFpsSettings.toggleClouds();
        }).bounds(center - 105, y + 52, 210, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Umbre entitati: Pornit / Oprit"), button -> {
            DmdFpsSettings.toggleEntityShadows();
        }).bounds(center - 105, y + 78, 210, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Iluminare fina: Pornit / Oprit"), button -> {
            DmdFpsSettings.toggleSmoothLighting();
        }).bounds(center - 105, y + 104, 210, 20).build());

        addRenderableWidget(Button.builder(Component.literal("Inchide"), button -> onClose())
                .bounds(center - 105, y + 138, 210, 20).build());
    }

    private static Component profileLabel() {
        return Component.literal("Profil PvP FPS BOOST: " + (DmdFpsSettings.isEnabled() ? "ACTIV" : "INACTIV"));
    }

    @Override
    public void render(GuiGraphics graphics, int mouseX, int mouseY, float delta) {
        renderBackground(graphics, mouseX, mouseY, delta);
        graphics.drawCenteredString(this.font, this.title, this.width / 2, this.height / 4 - 22, 0xFFFFFF);
        graphics.drawCenteredString(this.font,
                Component.literal("Setari vizuale locale • fara avantaje de combat"),
                this.width / 2, this.height / 4 + 166, 0xAAAAAA);
        super.render(graphics, mouseX, mouseY, delta);
    }

    @Override
    public void onClose() {
        Minecraft.getInstance().setScreen(parent);
    }
}
