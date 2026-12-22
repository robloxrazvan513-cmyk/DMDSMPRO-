package ro.dmdsmpro.ultimate;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.minecraft.text.Text;

import static net.fabricmc.fabric.api.client.command.v2.ClientCommandManager.literal;

public final class DmdUltimateClient implements ClientModInitializer {
    @Override
    public void onInitializeClient() {
        ClientCommandRegistrationCallback.EVENT.register((dispatcher, registryAccess) ->
            dispatcher.register(literal("dmdinfo").executes(context -> {
                context.getSource().sendFeedback(Text.literal("DMDSMPRO ULTIMATE — PvP training companion loaded."));
                return 1;
            }))
        );
    }
}
