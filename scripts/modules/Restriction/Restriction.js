// @ts-check

import { CommandPermissionLevel, CustomCommandSource, CustomCommandStatus, Player, system, world } from "@minecraft/server"
import { CustomCommandBuilder } from "../../libs/CustomCommand/CustomCommandManager"

const set = {
  DynamicPropertyTypes: {
    worldBorderRadius: 'Restriction:worldBorderRadius',
    banList: 'Restriction:banList'
  },
  defaultWorldBorderRadius: 1000,
  worldBorderExclusionPlayerTags: ['admin'],
  exclusionPlayerTags: ['admin']
}

const Ban = class {
  constructor() {
    new CustomCommandBuilder()
      .details({
        name: 'ban',
        description: 'ban player',
        permissionLevel: CommandPermissionLevel.Admin
      })
      .playerSelector('player')
      .string('reason', true)
      .handler((origin, player, reason = 'unknown') => {
        let executor = 'unknown'
        if (origin.sourceEntity instanceof Player) {
          executor = origin.sourceEntity.name
        } else if (origin.sourceType === CustomCommandSource.Server) {
          executor = origin.sourceType
        }
        this.banByPlayer(player, reason)
        return { message: `${player.name} banned by ${executor}`, status: CustomCommandStatus.Success }
      })

    new CustomCommandBuilder()
      .details({
        name: 'banbyname',
        description: 'ban player by name',
        permissionLevel: CommandPermissionLevel.Admin
      })
      .string('name')
      .string('reason', true)
      .handler((origin, playerName, reason = 'unknown') => {
        let executor = 'unknown'
        if (origin.sourceEntity instanceof Player) {
          executor = origin.sourceEntity.name
        } else if (origin.sourceType === CustomCommandSource.Server) {
          executor = origin.sourceType
        }
        this.banByName(playerName, reason)
        return { message: `${playerName} banned by ${executor}`, status: CustomCommandStatus.Success }
      })

    new CustomCommandBuilder()
      .details({
        name: 'banmanager',
        description: 'open ban manager form',
        permissionLevel: CommandPermissionLevel.Admin
      })
      .enum('action', ['list', 'unban'], true)
      .handler((origin, action) => {
        switch (origin.sourceType) {
          case CustomCommandSource.Entity:
            if (action === undefined && origin.sourceEntity instanceof Player) {
              const player = origin.sourceEntity
              system.run(() => {
                this.#banManagerForm(player)
              })
              return { status: CustomCommandStatus.Success }
            }
          case CustomCommandSource.Server:
            switch (action) {
              case 'list':
                return { message: JSON.stringify(this.getBanList()), status: CustomCommandStatus.Success }
                break
              case 'unban':

                break
            }
            break;
        }
      })
  }

  /**
   * @param {Player} player 
   */
  async #banManagerForm(player) {

  }

  /**
   * @returns {import("./types").BanData[]} 
   */
  getBanList() {
    const list = world.getDynamicProperty(set.DynamicPropertyTypes.banList)
    try {
      return list ? JSON.parse(String(list)) : []
    } catch {
      return []
    }
  }

  /**
   * @param {String} playerName 
   * @param {String} reason
   */
  banByName(playerName, reason) {

  }

  /**
   * @param {Player} player 
   * @param {String} reason
   */
  banByPlayer(player, reason) {

  }

  /**
   * @param {String} playerName
   */
  pardon(playerName) {
    const list = this.getBanList()
    let index = 0
    for (const banData of list) {
      index++
      if (playerName === banData.name) {
        list[index] === undefined
        break
      }
    }
    world.setDynamicProperty(set.DynamicPropertyTypes.banList, JSON.stringify(list.filter(value => value !== undefined)))
  }
}
const ban = new Ban()

const BORDER_WARNING_MSG = `${'-'.repeat(15)}\n§coutside the playground\n${'-'.repeat(15)}`
