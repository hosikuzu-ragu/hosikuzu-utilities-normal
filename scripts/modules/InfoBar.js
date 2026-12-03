// @ts-check
import { CommandPermissionLevel, CustomCommandParamType, Player, system } from "@minecraft/server"
import { ActionFormData, ModalFormData, } from "@minecraft/server-ui"
import { CustomCommandNameSpace } from "../libs/CustomCommand/CustomCommandManager.js"
import { allPlayersForEach, messageBuilder } from "../utils/others.js"
import { PlayerUtil } from "../libs/PlayerUtil.js"
import { TimeUtil } from "../libs/TimeUtil.js"
import { getTPS } from "../utils/getTps.js"

const customCommandPrefix = CustomCommandNameSpace + ':'

const CHUNK_LENGTH = 16

/**
 * @type {string[]}
 */
const infoQueue = []

/*
DP memo
id
elementId

value
hid: 0
show: 1
strict: 2
*/

const hideItem = [
    'minecraft:wooden_axe',
    'mc:debug_stick'
]

/**
 * @enum {String}
 */
const elementId = ["all", "info", "jst", "tps", "itemid", "location", "chunk"]
/**
 * @enum {String}
 */
const elementIdType = { all: 'all', info: 'info', jst: 'jst', tps: 'tps', itemid: 'itemid', location: 'location', chunk: 'chunk' }

/**
 * @enum {String}
 */
const elementModeH = ["hide", "show", "strict"]

/**
 * This is InfoBar Class
 */
export const InfoBarOld = class {
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    constructor(player) {
        this.player = player
    }

    /**
     * @param {import ("@minecraft/server").StartupEvent} ev
     */
    static loadCommand = (ev) => {
        ev.customCommandRegistry.registerEnum(`${customCommandPrefix}infobar_element_id`, elementId);
        ev.customCommandRegistry.registerEnum(`${customCommandPrefix}infobar_element_mode`, elementModeH)
        ev.customCommandRegistry.registerCommand({
            name: `${customCommandPrefix}infobar`,
            description: "open infobar settings form or change info bar settings",
            permissionLevel: CommandPermissionLevel.Any,
            optionalParameters: [
                {
                    type: CustomCommandParamType.Enum,
                    name: `${customCommandPrefix}infobar_element_id`
                },
                {
                    type: CustomCommandParamType.Enum,
                    name: `${customCommandPrefix}infobar_element_mode`
                }
            ]
        }, (origin, ...args) => {
            if (origin.sourceEntity instanceof Player) {
                const player = origin.sourceEntity
                if (!args.length) {
                    system.run(() => {
                        new InfoBarOld(player).showSettingForm()
                    })
                    return
                }

                const targetElement = args[0]
                const setto = args[1]
                if (elementId.includes(targetElement) && elementModeH.includes(setto)) {
                    player.setDynamicProperty(targetElement, elementModeH.indexOf(setto))
                } else {
                    player.sendMessage(messageBuilder("§cExecution failed due to unknown arguments"))
                }
            }
            return undefined
        })

        ev.customCommandRegistry.registerCommand({
            name: `${customCommandPrefix}setinfo`,
            description: "set info content",
            permissionLevel: CommandPermissionLevel.GameDirectors,
            mandatoryParameters: [{
                type: CustomCommandParamType.String,
                name: "content"
            }]
        }, (origin, ...args) => {
            InfoBarOld.pushInfo(args[0])
            return undefined
        })
    }

    /**
     * @param {String} content
     */
    static pushInfo(content) {
        content = content.replace(/\r?\n/g, ' ')
        infoQueue.push(content)
        if (infoQueue[0] === null) {
            infoQueue[0] = content ?? null;
        }
        system.runTimeout(() => {
            infoQueue.shift()
        }, 20 * 5)
    }

    static UpdateInfoBar() {
        allPlayersForEach(player => {
            new InfoBarOld(player).#updateInfoBar()
            elementId.forEach(id => {
                if (player.getDynamicProperty(id) === undefined) player.setDynamicProperty(id, 1)
            })
        })
    }

    /**
     * @param {String} content
     * @param {String} title
     */
    static #elementBuilder(content, title) {
        return `§r[ §6${title}§r : ${content}§r ]`
    }

    /**
     * @param {"all" | "info" | "jst" | "tps" | "itemid" | "location" | "chunk"} elementId
     * @returns {Number}
     */
    #getCurrentValue(elementId) {
        return Number(this.player.getDynamicProperty(elementId))
    }

    #updateInfoBar() {
        if (hideItem.includes(String(PlayerUtil.getSlectedSlotItem(this.player)?.typeId))) {
            return
        }
        if (!this.#getCurrentValue("all")) return
        const element = []
        // element 0
        {
            const tempElement = []
            if (this.#getCurrentValue("tps")) {
                const title = "TPS"
                const content = String(Math.round(getTPS()))
                tempElement.push(InfoBarOld.#elementBuilder(content, title))
            }
            if (this.#getCurrentValue("info")) {
                const title = "info"
                const content = infoQueue[0] ?? "none"
                tempElement.push(InfoBarOld.#elementBuilder(content, title))
            }
            element.push(tempElement.join(" "))
        }
        // element 1
        {
            const tempElement = []
            if (this.#getCurrentValue("jst")) {
                const title = "JST"
                const content = new TimeUtil().getFormattedTimeLight("hour")
                tempElement.push(InfoBarOld.#elementBuilder(content, title))
            }
            if (this.#getCurrentValue("itemid")) {
                const title = "itemId"
                let content = PlayerUtil.getSlectedSlotItem(this.player)?.typeId ?? 'minecraft:air'
                if (this.#getCurrentValue("itemid") == 1) {
                    content = content.split(":")[1]
                }
                tempElement.push(InfoBarOld.#elementBuilder(content, title))
            }
            element.push(tempElement.join(" "))
        }
        // element 2
        {
            const tempElement = []
            if (this.#getCurrentValue("location")) {
                const { x, y, z } = this.player.location

                const title = "location"
                let content = `§aX§r:§a${Math.floor(x)}§r, §bY§r:§b${Math.floor(y)}§r, §cZ§r:§c${Math.floor(z)}`
                if (this.#getCurrentValue("location") == 2) {
                    const rx = this.player.getRotation().x
                    const ry = this.player.getRotation().y
                    content = `§aX§r:§a${x.toFixed(2)}§r, §bY§r:§b${y.toFixed(2)}§r, §cZ§r:§c${z.toFixed(2)}§r, §dXRot§r:§d${rx.toFixed(2)}§r, §eYRot§r:§e${ry.toFixed(2)}`
                }
                tempElement.push(InfoBarOld.#elementBuilder(content, title))
            }
            if (this.#getCurrentValue("chunk")) {
                const { x, y, z } = this.player.location
                const title = "chunk"
                let content = `§acX§r:§a${Math.floor(x / CHUNK_LENGTH)}§r, §ccZ§r:§c${Math.floor(z / CHUNK_LENGTH)}§r, §dx§r:§d${(CHUNK_LENGTH + (Math.floor(x) % CHUNK_LENGTH)) % CHUNK_LENGTH}§r, §ez§r:§e${(CHUNK_LENGTH + (Math.floor(z) % CHUNK_LENGTH)) % CHUNK_LENGTH}§r`
                tempElement.push(InfoBarOld.#elementBuilder(content, title))
            }
            element.push(tempElement.join(" "))
        }
        this.player.onScreenDisplay.setActionBar(element.join('\n'))
    }

    showSettingForm() {
        settingForm.main(this.player)
    }
}

/*
[info] ---------
[JST] | [TPS] | [itemId]
[location] or [location strict]
*/

const titlePrefix = "§l§6InfoBarSettings"
const settingForm = {
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    async main(player) {
        const hideAllButtonText = Number(player.getDynamicProperty(elementIdType.all)) ? "hide all" : "§8hide all"
        const form = new ActionFormData()
            .title(titlePrefix)
            .button(hideAllButtonText)
            .button("allShow")
            .button("info")
            .button("JST")
            .button("TPS")
            .button("itemId")
            .button("location")

        //@ts-ignore
        const res = await form.show(player)

        if (res.canceled) {
            switch (res.cancelationReason) {
                case "UserBusy":
                    settingForm.main(player);
                    return;
                case "UserClosed":
                    return;
            }
        }
        switch (res.selection) {
            case 0:
                player.setDynamicProperty(elementIdType.all, player.getDynamicProperty(elementId[0]) ? 0 : 1)
                break;
            case 1:
                elementId.forEach(id => {
                    player.setDynamicProperty(id, 1)
                })
                break;
            case 2:
                this.info(player)
                break;
            case 3:
                this.jst(player)
                break;
            case 4:
                this.tps(player)
                break;
            case 5:
                this.itemid(player)
                break;
            case 6:
                this.location(player)
                break;
        }
    },
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    async info(player) {
        const currentMode = (player.getDynamicProperty(elementIdType.info) == true)
        const form = new ModalFormData()
            .title(titlePrefix + "-info")
            .toggle("show", { defaultValue: currentMode })

        //@ts-ignore
        const res = await form.show(player)
        if (res.canceled) {
            switch (res.cancelationReason) {
                case "UserBusy":
                    settingForm.info(player);
                    return;
                case "UserClosed":
                    settingForm.main(player);
                    return;
            }
        }
        if (res.formValues?.length && res.formValues[0] !== currentMode) {
            player.setDynamicProperty(elementIdType.info, res.formValues[0])
        }
        await settingForm.main(player);
    },
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    async jst(player) {
        const currentMode = (player.getDynamicProperty(elementIdType.jst) == true)
        const form = new ModalFormData()
            .title(titlePrefix + "-JST")
            .toggle("show", { defaultValue: currentMode })

        //@ts-ignore
        const res = await form.show(player)
        if (res.canceled) {
            switch (res.cancelationReason) {
                case "UserBusy":
                    settingForm.jst(player);
                    return;
                case "UserClosed":
                    settingForm.main(player);
                    return;
            }
        }
        if (res.formValues?.length && res.formValues[0] !== currentMode) {
            player.setDynamicProperty(elementIdType.jst, res.formValues[0])
        }
        await settingForm.main(player);
    },
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    async tps(player) {
        const currentMode = (player.getDynamicProperty(elementIdType.tps) == true)
        const form = new ModalFormData()
            .title(titlePrefix + "-TPS")
            .toggle("show", { defaultValue: currentMode })

        //@ts-ignore
        const res = await form.show(player)
        if (res.canceled) {
            switch (res.cancelationReason) {
                case "UserBusy":
                    settingForm.tps(player);
                    return;
                case "UserClosed":
                    settingForm.main(player);
                    return;
            }
        }
        if (res.formValues?.length && res.formValues[0] !== currentMode) {
            player.setDynamicProperty(elementIdType.tps, res.formValues[0])
        }
        await settingForm.main(player);
    },
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    async itemid(player) {
        const currentMode = Number(player.getDynamicProperty(elementIdType.itemid)) ?? 0
        const form = new ModalFormData()
            .title(titlePrefix + "-itemId")
            .dropdown("mode", elementModeH, { defaultValueIndex: currentMode })

        //@ts-ignore
        const res = await form.show(player)
        if (res.canceled) {
            switch (res.cancelationReason) {
                case "UserBusy":
                    settingForm.itemid(player);
                    return;
                case "UserClosed":
                    settingForm.main(player);
                    return;
            }
        }
        if (res.formValues?.length && res.formValues[0] !== currentMode) {
            player.setDynamicProperty(elementIdType.itemid, res.formValues[0])
        }
        await settingForm.main(player);
    },
    /**
     * @param {import ("@minecraft/server").Player} player
     */
    async location(player) {
        const currentMode = player.getDynamicProperty(elementIdType.location)
        const form = new ModalFormData()
            .title(titlePrefix + "-location")
            // @ts-ignore
            .dropdown("mode", elementModeH, { defaultValueIndex: currentMode })

        //@ts-ignore
        const res = await form.show(player)
        if (res.canceled) {
            switch (res.cancelationReason) {
                case "UserBusy":
                    settingForm.location(player);
                    return;
                case "UserClosed":
                    settingForm.main(player);
                    return;
            }
        }
        if (res.formValues?.length && res.formValues[0] !== currentMode) {
            player.setDynamicProperty(elementIdType.location, res.formValues[0])
        }
        await settingForm.main(player);
    }
}
