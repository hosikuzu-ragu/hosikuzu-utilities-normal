// @ts-check
import { EntityComponentTypes, GameMode, ItemStack, Player, PlayerPermissionLevel, system, world } from "@minecraft/server"

export const PlayerUtil = class {
  /**
   * @param {String | undefined} reason
   */
  static disconnectAll(reason) {
    system.run(() => {
      world.getPlayers().forEach(player => {
        player.dimension.runCommand(`kick "${player.name}" \nKicked by HK-util${reason ? ` : \n${reason}` : ""}`);
      });
    });
  }

  /**
   * @param {Player} player
   * @param {String | undefined} reason
   */
  static disconnect(player, reason) {
    system.run(() => {
      if (player.isValid) {
        player.dimension.runCommand(`kick "${player.name}" \nKicked by HK-util${reason ? ` : \n${reason}` : ""}`)
      }
    })
  }

  /**
   * @param {Player} player
   * @returns {Boolean}
   */
  static isAdventure(player) {
    return player.getGameMode() === GameMode.Adventure
  }

  /**
   * @param {Player} player
   * @returns {Boolean}
   */
  static isCreative(player) {
    return player.getGameMode() === GameMode.Creative
  }

  /**
   * @param {Player} player
   * @returns {Boolean}
   */
  static isSpectator(player) {
    return player.getGameMode() === GameMode.Spectator
  }

  /**
   * @param {Player} player
   * @returns {Boolean}
   */
  static isSurvival(player) {
    return player.getGameMode() === GameMode.Survival
  }

  /**
   * @param {Player} player
   * @returns {Boolean}
   */
  static isOp(player) {
    return player.playerPermissionLevel == PlayerPermissionLevel.Operator
  }

  /**
   * @param {Player} player
   * @returns {ItemStack | undefined}
   */
  static getSlectedSlotItem(player) {
    return player.getComponent(EntityComponentTypes.Inventory)?.container.getItem(player.selectedSlotIndex);
  }

  /**
   * @param {Player} player
   * @returns {import("@minecraft/server").Vector3}
   */
  static getIntCoordinates(player) {
    return { x: Math.floor(player.location.x), y: Math.floor(player.location.y), z: Math.floor(player.location.z) }
  }

  /**
   * @param {Player} player
   * @param {String} participant
   * @returns {Number | undefined}
   */
  static getScore(player, participant) {
    if (!player.scoreboardIdentity) return undefined
    return world.scoreboard.getObjective(participant)?.getScore(player.scoreboardIdentity)
  }
}
