// @ts-check
import { CommandPermissionLevel, EntityComponentTypes, ItemStack, ItemType, Player, StartupEvent, system } from '@minecraft/server'

class ItemUtilityManager {
    constructor() {
        /** @type {ItemUtility[]} */
        this.utilities = [];
    }

    /**
     * @param {ItemUtility} utility
     */
    register(utility) {
        this.utilities.push(utility);
    }

    /**
     * @param {StartupEvent} ev
     */
    loadAllCommands(ev) {
        this.utilities.forEach(utility => {
            if (utility.enableCommand) {
                utility.loadCommand(ev);
            }
        });
    }
}
export const itemUtilityManager = new ItemUtilityManager();

export class ItemUtility {
    /**
     * @param {string} name
     * @param {string | ItemType} itemId
     * @param {any} eventSignal
     * @param {(ev: any) => any} handler
     * @param {(string | import('@minecraft/server').RawMessage)[]} [lore = []]
     * @param {boolean} [enableCommand=true]
     */
    constructor(name, itemId, eventSignal, handler, lore = [], enableCommand = true) {
        this.name = name;
        this.lore = lore;
        this.itemId = itemId;
        this.handler = handler;
        this.enableCommand = enableCommand;

        system.run(() => {
            this.item = new ItemStack(this.itemId, 1);
            this.item.nameTag = '§6' + this.name;
            this.lore.unshift(this.name);
            this.item.setLore(this.lore);
        });

        if (eventSignal) {
            eventSignal.subscribe(this.handler);
        }

        itemUtilityManager.register(this);
    }

    /**
     * @param {Player} player
     */
    give(player) {
        const inventory = player.getComponent(EntityComponentTypes.Inventory);
        inventory?.container.addItem(this.item);
    }

    /**
     * @param {ItemStack | undefined} itemStack
     * @returns {boolean}
     */
    is(itemStack) {
        return !!itemStack?.getLore().includes(this.name);
    }

    /**
     * @param {StartupEvent} ev
     */
    loadCommand(ev) {
        ev.customCommandRegistry.registerCommand({
            name: 'hkutil:' + 'itemutil.' + this.name.toLowerCase(),
            description: 'give ' + this.name,
            permissionLevel: CommandPermissionLevel.Any
        }, (origin, ...args) => {
            system.run(() => {
                if (origin.sourceEntity instanceof Player) {
                    this.give(origin.sourceEntity);
                }
            });
            return undefined;
        });
    }
}
