// @ts-check

import { EntityComponentTypes, Player } from '@minecraft/server'
import { ActionFormData, FormCancelationReason, ModalFormData } from '@minecraft/server-ui'
import { EffectManager } from './EffectManager.js'

const util = {

}

/**
 * @enum {String}
 */
const iconPath = {
    cancel: 'textures/ui/realms_red_x',
    check: 'textures/ui/realms_green_check'
}

export const Form = {
    util: util,
    iconPath: iconPath
}

/**
 * @param {Player} player
 */
export const mainform = async (player) => {
    const form = new ActionFormData()
        .title('§lmain form')
        .button('§cclose', iconPath.cancel)
        .button('Effect Manager')
        .button('movement Manager')

    // @ts-ignore
    const res = await form.show(player)

    switch (res.cancelationReason) {
        case FormCancelationReason.UserBusy:
            break
        case FormCancelationReason.UserClosed:
            break
    }

    switch (res.selection) {
        case 0:
            break
        case 1:
            EffectManager.form(player)
            break
        case 2:
            change_movements(player)
            break
    }
}

/**
 * @param {Player} player
 */
const dev_tool_form = async (player) => {
    const form = new ActionFormData()
        .title('§ldev tool')
        .button('player dp clear (self)')

    const res = await form.show(player)

    switch (res.cancelationReason) {
        case FormCancelationReason.UserBusy:
            break
        case FormCancelationReason.UserClosed:
            break
    }

    switch (res.selection) {
        case 0:
            player.clearDynamicProperties()
            break
    }
}

/**
 * @param {Player} player
 */
const change_movements = async (player) => {
    const movement_components = {
        movement: player.getComponent(EntityComponentTypes.Movement),
        underwanter_movement: player.getComponent(EntityComponentTypes.UnderwaterMovement),
        flying_speed: player.getComponent(EntityComponentTypes.FlyingSpeed),
    }

    const form = new ModalFormData()
        .title('§lChange Movements')
        .textField('movement / ' + movement_components.movement?.defaultValue, String(movement_components.movement?.currentValue))
        .textField('underwater_movement / ' + movement_components.underwanter_movement?.defaultValue, String(movement_components.underwanter_movement?.currentValue))
        .textField('flying_speed / ' + movement_components.flying_speed?.value, String(movement_components.flying_speed?.value))

    const res = await form.show(player)

    switch (res.cancelationReason) {
        case FormCancelationReason.UserBusy:
            break
        case FormCancelationReason.UserClosed:
            break
    }

    if (res.formValues) {
        if (res.formValues[0]) movement_components.movement?.setCurrentValue(Number(res.formValues[0]))
        if (res.formValues[1]) movement_components.underwanter_movement?.setCurrentValue(Number(res.formValues[1]))
    }
}
