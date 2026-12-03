// @ts-check
import { BlockComponentTypes, DyeColor, ItemUseBeforeEvent, Player, PlayerBreakBlockAfterEvent, PlayerInteractWithBlockAfterEvent, PlayerInteractWithBlockBeforeEvent, PlayerPermissionLevel, SignSide, system, world } from '@minecraft/server';
import { ModalFormData } from '@minecraft/server-ui';
import { ItemUtility } from './ItemUtilityClass.js';
import { messageBuilder } from '../../utils/others.js';
import { Vector3Utils } from '../../libs/minecraft-math/minecraft-math.js';
import { PlayerUtil } from '../../libs/PlayerUtil.js';
import { chainDestruction } from './Helper.js';

// --- Item Utility Definitions ---

// blockStateChecker
/**
 * @param {PlayerInteractWithBlockBeforeEvent} ev
 */

const blockStateCheckerHandler = (ev) => {
  if (!ev.itemStack || !blockStateChecker.is(ev.itemStack) || !ev.isFirstEvent) return;
  ev.cancel = true;
  const element = [];
  element.push(`${ev.block.typeId} | ${Object.values(ev.block.location)}`);
  element.push(JSON.stringify(ev.block.permutation.getAllStates(), null, 1));
  ev.player.sendMessage(messageBuilder(element.join('\n'), blockStateChecker.name));
};
export const blockStateChecker = new ItemUtility('blockStateChecker', 'minecraft:stick', world.beforeEvents.playerInteractWithBlock, blockStateCheckerHandler);

// signEditor
/**
 * @param {PlayerInteractWithBlockBeforeEvent} ev
 */
const signEditorHandler = (ev) => {
  if (!ev.itemStack || !signEditor.is(ev.itemStack) || !ev.isFirstEvent) return;
  if (!ev.block.typeId.includes('sign')) return;

  ev.cancel = true;
  const component = ev.block.getComponent(BlockComponentTypes.Sign);

  if (component?.isWaxed && ev.player.playerPermissionLevel !== PlayerPermissionLevel.Operator) {
    ev.player.sendMessage(messageBuilder('§c権限が不足しているため編集できません'));
    return;
  }

  /**
   * @param {Player} player
   */
  const sign_editor = async (player) => {
    const dyeColorArray = ['none', ...Object.keys(DyeColor)];

    const frontText = component?.getText(SignSide.Front)?.replace(/\r?\n/g, '\\n') ?? '';
    const frontColor = component?.getTextDyeColor(SignSide.Front) ?? 'none';
    const backText = component?.getText(SignSide.Back)?.replace(/\r?\n/g, '\\n') ?? '';
    const backColor = component?.getTextDyeColor(SignSide.Back) ?? 'none';

    const form = new ModalFormData()
      .title('sign editor')
      .toggle('waxed', { defaultValue: component?.isWaxed ?? false })
      .label(SignSide.Front)
      .textField('Text', 'input text', { defaultValue: frontText })
      .dropdown('dyeColor', dyeColorArray, { defaultValueIndex: dyeColorArray.indexOf(frontColor) })
      .divider()
      .label(SignSide.Back)
      .textField('Text', 'input text', { defaultValue: backText })
      .dropdown('dyeColor', dyeColorArray, { defaultValueIndex: dyeColorArray.indexOf(backColor) });

    const res = await form.show(player);
    if (res.canceled) return;

    const [isWaxed, , frontTextValue, frontColorIndex, , , backTextValue, backColorIndex] = res.formValues ?? [];

    component?.setWaxed(isWaxed === true);
    component?.setText(String(frontTextValue).replaceAll('\\n', '\n'), SignSide.Front);
    //@ts-ignore
    if (frontColorIndex != undefined) component?.setTextDyeColor(DyeColor[dyeColorArray[Number(frontColorIndex)]] ?? undefined, SignSide.Front);

    component?.setText(String(backTextValue).replaceAll('\\n', '\n'), SignSide.Back);
    //@ts-ignore
    if (backColorIndex != undefined) component?.setTextDyeColor(DyeColor[dyeColorArray[Number(backColorIndex)]] ?? undefined, SignSide.Back);
  };

  system.run(() => {
    sign_editor(ev.player);
  });
};
export const signEditor = new ItemUtility('signEditor', 'minecraft:stick', world.beforeEvents.playerInteractWithBlock, signEditorHandler);
// teleporter
/**
 * @param {Player} player 
 */
const unstuck = (player) => {
  try {
    const topBlock = player.dimension.getBlockAbove(player.location, { maxDistance: 1 })
    const bottomBlock = player.dimension.getBlock(player.location)

    if (topBlock?.isSolid) {
      player.teleport(Vector3Utils.add(player.location, { y: 2 }))
      return
    } else if (bottomBlock?.isSolid) {
      player.teleport(Vector3Utils.add(player.location, { y: 1 }))
      return
    }
  } catch (e) {
    return
  }
}
/**
 * @param {ItemUseBeforeEvent} ev
 */
const teleporterHandler = (ev) => {
  if (!(ev.source instanceof Player) || !ev.itemStack || !teleporter.is(ev.itemStack)) return;

  ev.cancel = true;
  const player = ev.source;

  let step = 0;
  const maxSteps = 200;

  const move = () => {
    if (step >= maxSteps || !teleporter.is(PlayerUtil.getSlectedSlotItem(player))) {
      return false
    }

    try {
      const blockRaycastHit = player.getBlockFromViewDirection({ maxDistance: 3 });
      if (blockRaycastHit?.block) {
        return false
      }
    } catch (e) {
      return false
    }

    const pL = player.location;
    const rL = player.getViewDirection();
    const toLocation = Vector3Utils.add(pL, rL);

    player.teleport(toLocation, { dimension: player.dimension, checkForBlocks: true });
    step++;
    return true
  }

  system.run(() => {
    let flag = true
    while (flag) {
      flag = move()
    }
    system.run(() => {
      unstuck(player)
    })
  })
};
export const teleporter = new ItemUtility('teleporter', 'minecraft:compass', world.beforeEvents.itemUse, teleporterHandler);
// superAxe
/**
 * @param {PlayerBreakBlockAfterEvent} ev
 */
const superaxeHandler = (ev) => {
  const allowedBlockTypeId = [
    'minecraft:oak_log',
    'minecraft:spruce_log',
    'minecraft:birch_log',
    'minecraft:jungle_log',
    'minecraft:acacia_log',
    'minecraft:dark_oak_log',
    'minecraft:mangrove_log',
    'minecraft:cherry_log',
    'minecraft:pale_oak_log',
    'minecraft:crimson_stem',
    'minecraft:warped_stem',
    'minecraft:oak_leaves',
    'minecraft:spruce_leaves',
    'minecraft:birch_leaves',
    'minecraft:jungle_leaves',
    'minecraft:acacia_leaves',
    'minecraft:dark_oak_leaves',
    'minecraft:mangrove_leaves',
    'minecraft:cherry_leaves',
    'minecraft:pale_oak_leaves',
    'minecraft:azalea_leaves',
    'minecraft:azalea_leaves_flowered',
    'minecraft:nether_wart_block',
    'minecraft:warped_wart_block',
    'minecraft:leaf_litter'
  ];

  chainDestruction(ev, allowedBlockTypeId, superAxe);
};
export const superAxe = new ItemUtility('superAxe', 'minecraft:stone_axe', world.afterEvents.playerBreakBlock, superaxeHandler, ['右クリックで破壊停止'])

// superPickaxe
/**
 * @param {PlayerBreakBlockAfterEvent} ev
 */
const superPickaxeHandler = (ev) => {
  const allowedBlockTypeId = [
    'minecraft:gravel',
    'minecraft:coal_ore',
    'minecraft:deepslate_coal_ore',
    'minecraft:iron_ore',
    'minecraft:deepslate_iron_ore',
    'minecraft:copper_ore',
    'minecraft:deepslate_copper_ore',
    'minecraft:gold_ore',
    'minecraft:deepslate_gold_ore',
    'minecraft:redstone_ore',
    'minecraft:deepslate_redstone_ore',
    'minecraft:emerald_ore',
    'minecraft:deepslate_emerald_ore',
    'minecraft:lapis_ore',
    'minecraft:deepslate_lapis_ore',
    'minecraft:diamond_ore',
    'minecraft:deepslate_diamond_ore',
    'minecraft:nether_gold_ore',
    'minecraft:quartz_ore',
    'minecraft:granite',
    'minecraft:diorite',
    'minecraft:andesite',
    'minecraft:tuff',
    'minecraft:blackstone',
    'minecraft:basalt',
  ];

  chainDestruction(ev, allowedBlockTypeId, superPickaxe);
};
export const superPickaxe = new ItemUtility('superPickaxe', 'minecraft:stone_pickaxe', world.afterEvents.playerBreakBlock, superPickaxeHandler, ['右クリックで破壊停止'])

// hyperPickaxe
/**
 * @param {PlayerBreakBlockAfterEvent} ev
 */
const hyperPickaxeHandler = (ev) => {
  if (PlayerUtil.isOp(ev.player)) {
    chainDestruction(ev, null, hyperPickaxe)
  } else {
    ev.player.sendMessage(messageBuilder('権限が不足しています', hyperPickaxe.name))
  }
}
export const hyperPickaxe = new ItemUtility('hyperPickaxe', 'minecraft:netherite_pickaxe', world.afterEvents.playerBreakBlock, hyperPickaxeHandler, ['右クリックで破壊停止'])

/**@param {PlayerInteractWithBlockBeforeEvent} ev*/
const ironDoorUnlockerHandler = (ev) => {
  if (!ironDoorUnlocker.is(ev.itemStack) || !ev.isFirstEvent) return
  let { block } = ev
  if (["minecraft:iron_door", "minecraft:iron_trapdoor"].includes(block.typeId)) {
    if (block.permutation.getState('upper_block_bit')) {
      // @ts-ignore
      block = block.dimension.getBlock({ x: block.location.x, y: block.location.y - 1, z: block.location.z })
    }
    const updated = block.permutation.withState('open_bit', !block.permutation.getState('open_bit'))
    system.run(() => {
      block.setPermutation(updated)
    })
  }
}
export const ironDoorUnlocker = new ItemUtility('ironDoorUnlocker', 'minecraft:tripwire_hook', world.beforeEvents.playerInteractWithBlock, ironDoorUnlockerHandler)