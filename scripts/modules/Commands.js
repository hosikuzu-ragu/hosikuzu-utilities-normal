// @ts-check
import { CommandPermissionLevel, CustomCommandStatus, EntityComponentTypes, GameMode, ItemStack, Player, system, world } from "@minecraft/server"
import { getPlayerSkin, spawnSimulatedPlayer } from '@minecraft/server-gametest'

import { getTPS } from "../utils/getTps.js"
import { TimeUtil } from "../libs/TimeUtil.js"
import { Restriction } from "./Restriction.js"
import { mainform } from "./Form.js"
import { CustomCommandBuilder } from "../libs/CustomCommand/CustomCommandManager.js"
import { VectorUtils } from "../libs/VectorUtils.js"

const errorMessage = {
    prefix: "§cExecution failed due to ",
    invalidExecution: "invalid execution"
}

/*
new CustomCommandBuilder()
    .details(
        {
            name: 'tps',
            description: 'return world tps',
            permissionLevel: CommandPermissionLevel.Any
        }
    )
    .handler(
        () => {
            return { message: `current TPS : ${getTPS()}`, status: CustomCommandStatus.Success }
        }
    )
    .register()
*/
/*
new CustomCommandBuilder()
    .details(
        {
            name: "now",
            description: "return current JST",
            permissionLevel: CommandPermissionLevel.Any
        }
    )
    .handler(
        () => {
            return { message: `current time : ${new TimeUtil().getFormattedTime()}`, status: CustomCommandStatus.Success }
        }
    )
    .register()
*/
new CustomCommandBuilder()
    .details(
        {
            name: "mainform",
            description: "open mainForm",
            permissionLevel: CommandPermissionLevel.Any
        }
    )
    .handler(
        (origin) => {
            const { sourceEntity } = origin

            if (sourceEntity instanceof Player) {
                const player = sourceEntity

                system.run(() => {
                    mainform(player)
                })
                return { status: CustomCommandStatus.Success }
            } else {
                return { message: errorMessage.invalidExecution, status: CustomCommandStatus.Failure }
            }
        })
    .register()

new CustomCommandBuilder()
    .details(
        {
            name: "setavailablearea",
            description: "set available area range",
            permissionLevel: CommandPermissionLevel.Admin,
        }
    )
    .float('range', true)
    .handler(
        (origin, range) => {
            if (range) {
                range = Math.abs(range)
                Restriction.methods.worldBorder.setWorldBorderRadius(Number(range))
                return { message: `set availableAreaRange to ${range}`, status: CustomCommandStatus.Success }
            } else {
                return { message: `current availableAreaRange is ${Restriction.methods.worldBorder.getWorldBorderRadius()}`, status: CustomCommandStatus.Success }
            }
        }
    )
    .register()

new CustomCommandBuilder()
    .details(
        {
            name: 'advancedtp',
            description: 'advancedtp',
            permissionLevel: CommandPermissionLevel.Admin,
        }
    )
    .entitySelector('victim')
    .location('destination')
    .enum('dimension', ['overworld', 'nether', 'the_end'], true)
    .handler(
        (origin, ...args) => {
            const [targets, location, dimArg] = args

            let dimension = dimArg ? world.getDimension(dimArg) : origin.sourceBlock?.dimension ?? origin.sourceEntity?.dimension
            if (!dimension) {
                return { message: 'dimension must be set', status: CustomCommandStatus.Failure }
            }

            /**
             * @type {string[]}
             */
            const names = []
            for (const target of targets) {
                names.push(target.name ?? target.nameTag ?? 'unknown')
                system.run(() => {
                    target.teleport(location, { dimension })
                })
            }
            return {
                message: `${names.join(', ')} teleport to ${dimension.id.replace('minecraft:', '')} ${VectorUtils.Vector3.toIntString(location)}`,
                status: CustomCommandStatus.Success
            }
        }
    )
    .register()

new CustomCommandBuilder()
    .details(
        {
            name: 'advancedgive',
            description: 'advancedgive',
            permissionLevel: CommandPermissionLevel.Admin,
        }
    )
    .playerSelector('player')
    .string('itemid')
    .handler(
        (origin, ...args) => {
            const [targets, itemId] = /** @type {any[]} */ (args)
            let item
            try {
                item = new ItemStack(itemId)
            } catch (error) {
                return { message: 'invalid typeid', status: CustomCommandStatus.Failure }
            }
            /**
             * @type {string[]}
             */
            const names = []
            for (const player of targets) {
                names.push(player.name)
                system.run(() => {
                    player.getComponent(EntityComponentTypes.Inventory)?.container.addItem(item)
                })
            }
            return { message: `Gave ${item.typeId} to ${names.join(', ')}`, status: CustomCommandStatus.Success }

        }
    )
    .register()

new CustomCommandBuilder()
    .details(
        {
            name: 'summonsimpl',
            description: 'none',
            permissionLevel: CommandPermissionLevel.Admin
        }
    )
    .handler(
        (origin) => {
            if (origin.sourceEntity instanceof Player) {
                const player = origin.sourceEntity
                const dimensionLocation = {
                    dimension: player.dimension,
                    x: player.location.x,
                    y: player.location.y,
                    z: player.location.z,
                }
                const name = 'test'
                const gameMode = GameMode.Survival

                system.run(() => {
                    const skinData = getPlayerSkin(player)
                    const simPl = spawnSimulatedPlayer(dimensionLocation, name, gameMode)
                    simPl.chat('hi')
                    simPl.setSkin(skinData)
                })

            }
            return undefined
        }
    )
    .register()
/*
new CustomCommandBuilder()
    .details(
        {
            name: 'flyspeed',
            description: 'change fly speed',
            permissionLevel: CommandPermissionLevel.Any
        }
    )
    .integer('speed')
    .handler(
        (origin, flyspeed) => {
            if (origin.sourceEntity instanceof Player) {
                const player = origin.sourceEntity
                player.setDynamicProperty('flyspeed', flyspeed)
                return { message: `set flyspeed to ${flyspeed ? flyspeed : 'default'}`, status: CustomCommandStatus.Success }
            }
        }
    )
    .register()
*/