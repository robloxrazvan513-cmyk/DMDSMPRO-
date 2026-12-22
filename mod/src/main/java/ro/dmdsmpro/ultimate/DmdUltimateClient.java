package ro.dmdsmpro.ultimate;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.minecraft.network.chat.Component;

import static net.fabricmc.fabric.api.client.command.v2.ClientCommandManager.literal;

public final class DmdUltimateClient implements ClientModInitializer {
    private static final String[] TIPS = {
        "Sword PvP: exerseaza spacing-ul si sprint reset.",
        "Mace PvP: foloseste wind charge pentru inaltime si loveste in cadere.",
        "Bow PvP: anticipeaza miscarea adversarului, nu trage doar spre pozitia actuala.",
        "Axe PvP: urmareste cooldown-ul si momentul potrivit pentru shield pressure.",
        "Elytra PvP: exerseaza controlul traiectoriei inainte de tintire."
    };
    private static int nextTip = 0;

    @Override
    public void onInitializeClient() {
        ClientCommandRegistrationCallback.EVENT.register((dispatcher, registryAccess) -> {
            dispatcher.register(literal("dmdinfo").executes(context -> {
                context.getSource().sendFeedback(Component.literal("DMDSMPRO ULTIMATE — antrenor PvP activ."));
                context.getSource().sendFeedback(Text.literal("Comanda /dmdcoach afiseaza un sfat de antrenament."));
                return 1;
            }));
            dispatcher.register(literal("dmdcoach").executes(context -> {
                String tip = TIPS[nextTip++ % TIPS.length];
                context.getSource().sendFeedback(Text.literal("[DMDSMPRO COACH] " + tip));
                return 1;
            }));
        });
    }
}
