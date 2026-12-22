package ro.dmdsmpro.ultimate;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.command.v2.ClientCommandRegistrationCallback;
import net.minecraft.client.Minecraft;
import net.minecraft.network.chat.Component;

import static net.fabricmc.fabric.api.client.command.v2.ClientCommandManager.literal;

/** Client-side DMDSMPRO FPS controls and PvP coaching. */
public final class DmdUltimateClient implements ClientModInitializer {
    private static final String[] TIPS = {
        "Sword PvP: exerseaza spacing-ul, hit timing-ul si sprint reset.",
        "Axe PvP: foloseste loviturile cu toporul pentru presiune pe scut.",
        "Mace PvP: combina wind charge cu lovitura din cadere.",
        "Elytra PvP: exerseaza controlul traiectoriei si tintirea in zbor.",
        "Crystal PvP: invata pozitionarea, plasarea sigura si retragerea.",
        "Bow PvP: anticipeaza directia adversarului, nu pozitia actuala.",
        "Shield PvP: urmareste cooldown-ul si momentul potrivit pentru contraatac.",
        "Trident PvP: exerseaza distanta si folosirea corecta a tridentului.",
        "UHC: gestioneaza mancarea, resursele si vindecarea inainte de fight.",
        "Netherite PvP: controleaza distanta si nu risipi loviturile."
    };
    private static int nextTip = 0;

    @Override
    public void onInitializeClient() {
        ClientCommandRegistrationCallback.EVENT.register((dispatcher, registryAccess) -> {
            dispatcher.register(literal("dmdfps").executes(context -> {
                Minecraft.getInstance().setScreen(new DmdFpsScreen());
                return 1;
            }).then(literal("on").executes(context -> {
                DmdFpsSettings.setEnabled(true);
                context.getSource().sendFeedback(Component.literal("§5[DMDSMPRO] §aProfilul PvP FPS BOOST este activ."));
                return 1;
            })).then(literal("off").executes(context -> {
                DmdFpsSettings.setEnabled(false);
                context.getSource().sendFeedback(Component.literal("§5[DMDSMPRO] §eProfilul PvP FPS BOOST este inactiv."));
                return 1;
            })));

            dispatcher.register(literal("dmdinfo").executes(context -> {
                context.getSource().sendFeedback(Component.literal("§5[DMDSMPRO] §fMod activ."));
                context.getSource().sendFeedback(Component.literal("§7Comenzi: §d/dmdfps §7- meniu; §d/dmdfps on|off; §d/dmdcoach §7- sfat PvP."));
                context.getSource().sendFeedback(Component.literal("§7Site: §bhttps://robloxrazvan513-cmyk.github.io/DMDSMPRO-/"));
                return 1;
            }));

            dispatcher.register(literal("dmdcoach").executes(context -> {
                String tip = TIPS[nextTip++ % TIPS.length];
                context.getSource().sendFeedback(Component.literal("§5[DMDSMPRO COACH] §f" + tip));
                return 1;
            }));
        });
    }
}
