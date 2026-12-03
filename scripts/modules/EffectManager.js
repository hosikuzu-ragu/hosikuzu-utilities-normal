// @ts-check

import { EffectTypes, Player } from '@minecraft/server'
import { ModalFormData } from '@minecraft/server-ui'

const EFFECT_CONFIG_KEY = 'effectConfig'

/**
 * @param {Player} player
 * @param {string} key
 * @returns {number|undefined}
 */
const getConfig = (player, key) => {
    const raw = player.getDynamicProperty(EFFECT_CONFIG_KEY)
    if (!raw) return undefined
    try {
        return JSON.parse(String(raw))[key]
    } catch {
        return undefined
    }
}

/**
 * @param {Player} player
 * @param {string} key
 * @param {number | undefined} value
 */
const setConfig = (player, key, value) => {
    /** @type {{ [key: string]: number | undefined }} */
    let config = {}
    const raw = player.getDynamicProperty(EFFECT_CONFIG_KEY)
    if (raw) {
        try {
            config = JSON.parse(String(raw))
        } catch { }
    }
    if (value !== undefined) {
        config[key] = value
    } else {
        delete config[key]
    }
    player.setDynamicProperty(EFFECT_CONFIG_KEY, JSON.stringify(config))
}

/**
 * @param {Player} player
 * @returns {Promise<void>}
 */
const form = async (player) => {
    /**
     * @type {any[]}
     */
    const effectNames = []
    EffectTypes.getAll().forEach(effect => {
        effectNames.push(effect.getName())
    })
    effectNames.sort()
    const modal = new ModalFormData().title('§leffect manager')
    effectNames.forEach(effect => {
        modal.slider(
            effect.split(':')[1],
            0, 255,
            { defaultValue: getConfig(player, effect) ?? 0, valueStep: 1 }
        )
    })

    const res = await modal.show(player)
    if (res.formValues) {
        for (let i = 0; i < res.formValues.length; i++) {
            const value = res.formValues[i];
            const effectName = effectNames[i];
            player.removeEffect(effectName);

            const level = isNaN(Number(value)) ? 0 : Number(value);
            setConfig(player, effectName, level);
            if (value && effectName.split(':')[1] != 'empty') player.runCommand(`effect ${player.name} ${effectName.split(':')[1]} infinite ${level} true`);
        }
    }
}

/**
 * @namespace EffectManager
 * @property {typeof form} form
 * @property {typeof loop} loop
 */
export const EffectManager = {
    form
}