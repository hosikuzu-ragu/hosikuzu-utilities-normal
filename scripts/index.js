// @ts-check
import * as debug from '@minecraft/debug-utilities'
import { system, world } from '@minecraft/server'
import { TimeUtil } from './libs/TimeUtil.js'
import { allPlayersForEach, messageBuilder, notifyTime, tpsCaution } from './utils/others.js'
import { Restriction } from './modules/Restriction.js'
import { InfoBarOld } from './modules/InfoBar.js'
//import { itemUtilityManager } from './modules/itemUtility/ItemUtilityClass.js'

import './libs/CustomCommand/CustomCommandManager.js'
import './modules/Commands.js'
//import './modules/itemUtility/ItemUtilities.js'
//import { FlySpeedChanger } from './modules/flyspeedchanger.js'

import './test'

system.beforeEvents.startup.subscribe((ev) => {
    InfoBarOld.loadCommand(ev)
    //itemUtilityManager.loadAllCommands(ev)
})

system.beforeEvents.watchdogTerminate.subscribe(ev => {
    ev.cancel = true
    //world.sendMessage(messageBuilder(ev.terminateReason))
})

system.beforeEvents.shutdown.subscribe(() => {
    //world.sendMessage(messageBuilder('shutdown'))
})

world.afterEvents.worldLoad.subscribe(() => {
    const element = []
    element.push(messageBuilder(new TimeUtil().getFormattedTime(), 'world load'))
    //world.sendMessage(element.join('\n'))
    InfoBarOld.pushInfo(element.join('\n'))
})

world.afterEvents.playerSpawn.subscribe((ev) => {
    if (ev.initialSpawn) {
        //world.sendMessage(messageBuilder(new TimeUtil().getFormattedTime(), `<${ev.player.name}> join`))
    }
})

world.beforeEvents.playerLeave.subscribe((ev) => {
    //world.sendMessage(messageBuilder(new TimeUtil().getFormattedTime(), `<${ev.player.name}> leave`))
})

world.beforeEvents.chatSend.subscribe((ev) => {
    {
        if (ev.message == 'test') {
            ev.cancel = true
            system.run(() => {
                const element = []
                debug.collectPluginStats().plugins.forEach(plugin => {
                    element.push(JSON.stringify(plugin, null, 2))
                })
                element.push(JSON.stringify(debug.collectRuntimeStats(), null, 2))
                ev.sender.sendMessage(`|test\n|${element.join('\n|')}`)
            })
        }
    }
    {
        if (ev.message == 'test1') {
            ev.cancel = true

            ev.sender.sendMessage(String(ev.sender.getDynamicProperty('effectConfig')))
        }
    }
})

world.beforeEvents.explosion.subscribe(ev => {
    //Restriction.eventHandler.explosionBeforeEventHandler(ev)
})

world.afterEvents.gameRuleChange.subscribe(ev => {
    Restriction.eventHandler.gameRuleChangeAfterEventHandler(ev)
})

//const length = 20
//let current_length = 0
//const message = '離席中'
//const currentMessage = () => `${message.padStart(length + message.length).padEnd(length + message.length + length).slice(current_length, current_length + length)}`

system.runInterval(() => {
    //notifyTime()
    //tpsCaution()
    InfoBarOld.UpdateInfoBar()
    Restriction.loop()
    //FlySpeedChanger.loop()
    /*
    if (system.currentTick % 5 == 0) {
        if (current_length == length + message.length - 1) {
            current_length = 0
        } else {
            current_length++
        }
    }
    */
    /*
    allPlayersForEach(player => {
        player.onScreenDisplay.setActionBar(currentMessage())
    })
    */
})
