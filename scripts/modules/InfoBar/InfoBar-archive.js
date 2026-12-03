// @ts-check

import { Player } from "@minecraft/server"
import { ActionFormData } from "@minecraft/server-ui"
import { allPlayersForEach } from "../../utils/others.js"
import { PlayerUtil } from "../../libs/PlayerUtil.js"
import {} from "./Elements.js"

const INFO_BAR_CONFIG_KEY = 'InfoBarConfigKey'

/**
 * @enum {any}
 */
const dynamicPropertyTypes = {
    show: 'show', // boolean
    itemsToHide: 'itemsToHide' // array
}

export const InfoBar = class {
    /**
     * @param {Player} player
     */
    constructor(player) {
        this.player = player
    }

    /**
     * @returns {object | undefined}
     */
    #getAllConfig() {
        try {
            return JSON.parse(String(this.player.getDynamicProperty(INFO_BAR_CONFIG_KEY)))
        } catch {
            return undefined
        }
    }

    /**
     * @param {String} key
     * @returns
     */
    getConfig(key) {
        const config = this.#getAllConfig()
        if (config) {
            return config[key]
        } else {
            return undefined
        }
    }

    /**
     * @param {String} key
     * @param {*} value
     */
    setConfig(key, value = undefined) {
        const config = this.#getAllConfig()
        if (config) {
            if (value !== undefined) {
                config[key] = value
            } else {
                delete config[key]
            }
            this.player.setDynamicProperty(INFO_BAR_CONFIG_KEY, JSON.stringify(config))
        }
    }

    async mainForm() {
        const form = new ActionFormData()
            .title('§lInfoBar Settings')
            .button('show\n' + `${this.getConfig('show') ? '§aTrue' : '§cFalse'}`)
            .button('lineChangeInterval\n' + `§a${this.getConfig('lineChangeInterval') ?? 0}`)
            .button('items to hide')
            .button('elements')

        // @ts-ignore
        const res = await form.show(this.player)

        if (res.canceled) {
            return
        }
        switch (res.selection) {
            case 0:

        }
    }

    async elementForm() {
        const form = new ActionFormData()
            .title('$lInfoBar Element Setting')

        for (const element in InfoBarOptions.element){
        
        }
    }

    static updateInfoBar() {
        allPlayersForEach(player => {
            const infoBarInstance = new InfoBar(player)
            const content = []

            if (!infoBarInstance.getConfig(dynamicPropertyTypes.show)) return
            if (infoBarInstance.getConfig(dynamicPropertyTypes.itemsToHide).includes(new PlayerUtil(player).getSlectedSlotItem()?.typeId)) return
        })
    }
}