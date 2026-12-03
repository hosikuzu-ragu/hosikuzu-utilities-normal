// @ts-check
import { ItemUseBeforeEvent, Player, system, world } from '@minecraft/server';
import { Vector3Utils } from '../../libs/minecraft-math/minecraft-math.js';
import { PlayerUtil } from '../../libs/PlayerUtil.js';
import { messageBuilder } from '../../utils/others.js';


/**
 * @param {import('@minecraft/server').PlayerBreakBlockAfterEvent} ev - プレイヤーがブロックを破壊した後のイベントオブジェクト。
 * @param {string[] | null} allowedBlockTypeIds - 連鎖破壊の対象となるブロックIDの配列。 nullを指定すると無制限
 * @param {import('./ItemUtilityClass').ItemUtility} itemUtility - この機能を発動させるために使用されるべき特定のItemUtilityインスタンス。
 * @param {number | null} [maxDistance=16] - 連鎖して破壊するブロックの最大数。最初のブロックは含みません。nullを指定すると無制限
 */
export const chainDestruction = (ev, allowedBlockTypeIds, itemUtility, maxDistance = 16) => {
  const blockTypeId = ev.brokenBlockPermutation.type.id;
  const playerItem = PlayerUtil.getSlectedSlotItem(ev.player);
  const dimension = ev.block.dimension
  /**
   * @type {Number}
   */
  let jobId

  if (!playerItem
    || !itemUtility.is(playerItem)
    || (!allowedBlockTypeIds?.includes(blockTypeId) && allowedBlockTypeIds !== null)
  ) {
    return;
  }

  const targets = new Set()
  const firstLocation = ev.block.location

  /**
   * @param {ItemUseBeforeEvent} interruptEv 
   */
  const interrupt = (interruptEv) => {
    if (interruptEv.source instanceof Player) {
      const tempInterrupter = interruptEv.source
      if (tempInterrupter.id === ev.player.id) {
        if (jobId !== undefined) {
          system.clearJob(jobId)
          system.run(() => {
            tempInterrupter.sendMessage(messageBuilder('interrupted', itemUtility.name))
            world.beforeEvents.itemUse.unsubscribe(interrupt)
          })
        }
      }
    }
  }

  jobId = system.runJob(
    (function* () {
      world.beforeEvents.itemUse.subscribe(interrupt)
      const blockQueue = [ev.block]

      while (blockQueue.length > 0) {
        const block = blockQueue.shift()
        if (block === undefined) continue
        const locationStr = Vector3Utils.toString(block.location)
        if (targets.has(locationStr)) continue
        const distance = Vector3Utils.magnitude(Vector3Utils.subtract(block.location, firstLocation))
        if (distance >= Number(maxDistance) && maxDistance !== null) continue

        block.setType("minecraft:air")
        targets.add(locationStr)

        const nextTargets = []
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            for (let k = -1; k <= 1; k++) {
              nextTargets.push(dimension.getBlock(Vector3Utils.add(block.location, { x: i, y: j, z: k })),)
            }
          }
        }

        for (const nextblock of nextTargets) {
          if (nextblock?.typeId === blockTypeId) {
            const nextLocationStr = Vector3Utils.toString(nextblock.location)
            if (!targets.has(nextLocationStr)) {
              blockQueue.push(nextblock)
            }
          }
        }
        yield
      }
      ev.player.sendMessage(messageBuilder('finished', itemUtility.name))
      world.beforeEvents.itemUse.unsubscribe(interrupt)
    })())
};
