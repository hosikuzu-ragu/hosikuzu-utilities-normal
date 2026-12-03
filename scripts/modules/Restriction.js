//@ts-check
import { CommandPermissionLevel, EntityComponentTypes, GameRuleChangeAfterEvent, Player, world, ExplosionBeforeEvent } from "@minecraft/server";
import { PlayerUtil } from "../libs/PlayerUtil.js";
import { allPlayersForEach, messageBuilder } from "../utils/others.js";
import { CustomCommandBuilder } from "../libs/CustomCommand/CustomCommandManager.js";

const set = {
    DynamicPropertyTypes: {
        worldBorderRadius: 'worldBorderRadius',
        banList: 'banList'
    },
    defaultWorldBorderRadius: 1000,
    worldBorderExclusionPlayerTags: ['admin'],
    exclusionPlayerTags: ['admin']
};

const BORDER_WARNING_UI = `${'-'.repeat(15)}\n§cプレイエリア外です§r\n${'-'.repeat(15)}`;

new CustomCommandBuilder()
    .details(
        {
            name: 'ban',
            description: 'ban player',
            permissionLevel: CommandPermissionLevel.Admin
        }
    )
    .enum('action', ['ban', 'unban', 'list'])
    .string('playerName', true)
    .handler(
        (origin, ...args) => {
            if (!(origin.sourceEntity instanceof Player)) return;
            const player = origin.sourceEntity;
            const [action, targetName] = args;

            switch (action) {
                case 'ban':
                    if (targetName) {
                        if (!methods.ban.isBanned(targetName)) {
                            methods.ban.ban(targetName);
                            player.sendMessage(messageBuilder(`${targetName}をbanListに追加しました`));
                        } else {
                            player.sendMessage(messageBuilder(`${targetName}は既にbanListに存在します`));
                        }
                    } else {
                        player.sendMessage(messageBuilder(`プレイヤーを指定してください`));
                    }
                    break;
                case 'unban':
                    if (targetName) {
                        if (methods.ban.isBanned(targetName)) {
                            methods.ban.pardon(targetName);
                            player.sendMessage(messageBuilder(`${targetName}をbanListから削除しました`));
                        } else {
                            player.sendMessage(messageBuilder(`${targetName}はbanListに存在しないため削除できません`));
                        }
                    } else {
                        player.sendMessage(messageBuilder(`プレイヤーを指定してください`));
                    }
                    break;
                case 'list':
                    const banList = methods.ban.getBanList();
                    const listMessage = banList.length ? banList.join('\n') : 'banListは空です';
                    player.sendMessage(messageBuilder(`\n${'-'.repeat(12)}\n${listMessage}\n${'-'.repeat(12)}`, 'banList'));
                    break;
            }
            return undefined
        }
    )
    .register();

const methods = {
    /**
     * @param {Player} player
     * @returns {boolean}
     */
    isExclusionPlayer: (player) => {
        return set.exclusionPlayerTags.some(tag => player.hasTag(tag));
    },
    worldBorder: {
        /**
         * @param {number} radius
         */
        setWorldBorderRadius: (radius) => {
            world.setDynamicProperty(set.DynamicPropertyTypes.worldBorderRadius, radius);
        },
        getWorldBorderRadius: () => {
            const value = Number(world.getDynamicProperty(set.DynamicPropertyTypes.worldBorderRadius));
            return isNaN(value) ? set.defaultWorldBorderRadius : value;
        },
        /**
         * @param {Player} player
         * @returns {boolean}
         */
        isBorderExclusionPlayer: (player) => {
            return set.worldBorderExclusionPlayerTags.some(tag => player.hasTag(tag));
        }
    },
    ban: {
        /**
         * @returns {string[]}
         */
        getBanList: () => {
            const data = world.getDynamicProperty(set.DynamicPropertyTypes.banList);
            try {
                return data ? JSON.parse(String(data)) : [];
            } catch {
                return [];
            }
        },
        /**
         * @param {string} name
         * @returns {boolean}
         */
        isBanned: (name) => {
            return methods.ban.getBanList().includes(name);
        },
        /**
         * @param {string} name
         */
        ban: (name) => {
            const list = methods.ban.getBanList();
            if (!list.includes(name)) {
                list.push(name);
                world.setDynamicProperty(set.DynamicPropertyTypes.banList, JSON.stringify(list));
            }
        },
        /**
         * @param {string} name
         */
        pardon: (name) => {
            const list = methods.ban.getBanList().filter(value => value !== name);
            world.setDynamicProperty(set.DynamicPropertyTypes.banList, JSON.stringify(list));
        }
    }
};

const eventHandler = {
    /**
     * @param {ExplosionBeforeEvent} ev
     */
    explosionBeforeEventHandler: (ev) => {
        ev.setImpactedBlocks([]);
    },
    /**
     * @param {GameRuleChangeAfterEvent} ev
     */
    gameRuleChangeAfterEventHandler: (ev) => {
        const content = `§l${ev.rule} §rwas changed to §l${ev.value}`;
        world.sendMessage(messageBuilder(content));
    }
};

const loop = () => {
    allPlayersForEach(player => {
        // BAN
        if (methods.ban.isBanned(player.name)) {
            PlayerUtil.disconnect(player, 'you were banned');
            return;
        }

        if (methods.worldBorder.isBorderExclusionPlayer(player) || methods.isExclusionPlayer(player)) {
            return;
        }

        // worldBorder
        const radius = methods.worldBorder.getWorldBorderRadius();
        const { x, z } = player.location;
        const distance = Math.hypot(x, z);

        if (distance > radius) {
            player.applyKnockback(
                { x: -(player.location.x / radius) * 5, z: -(player.location.z / radius) * 5 },
                0.5
            );
            player.onScreenDisplay.setTitle(
                BORDER_WARNING_UI,
                { fadeInDuration: 0, fadeOutDuration: 0, stayDuration: 40 }
            );
            /**
             * 
             * @param {import("@minecraft/server").Vector3 | null} blockLocation 
             */
            const search_border_block = (blockLocation = null) => {
                
            }

            const riding = player.getComponent(EntityComponentTypes.Riding);
            if (riding?.entity) {
                riding.entity.kill();
            }
        }
        if (distance > radius + 20) {
            player.teleport(world.getDefaultSpawnLocation());
            player.camera.fade({
                fadeColor: { red: 0, green: 0, blue: 0 },
                fadeTime: { fadeInTime: 0, fadeOutTime: 5, holdTime: 2 }
            });
        }

        // Invisible Visibility Processing
        const hasInvisibility = player.getEffect('minecraft:invisibility')?.isValid;
        const isSpectator = PlayerUtil.isSpectator(player);

        if (hasInvisibility || isSpectator) {
            player.dimension.spawnParticle('minecraft:small_flame_particle', player.location);
        }
    });
};

export const Restriction = {
    set,
    methods,
    eventHandler,
    loop
};
