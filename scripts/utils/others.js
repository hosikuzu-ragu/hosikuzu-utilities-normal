// @ts-check
import { Player, system, world } from "@minecraft/server";
import { TimeUtil } from "../libs/TimeUtil.js";
import { getTPS } from "./getTps.js";
import { InfoBarOld } from "../modules/InfoBar.js";
import { PlayerUtil } from "../libs/PlayerUtil.js";

/**
 * @param {string} message
 * @param {string} [sender='[hkUtil]']
 * @returns {string}
 */
export const messageBuilder = (message, sender = '[hkUtil]') => `§e${sender} §f|§r ${message}`;

const NOTIFY_TIME_INTERVAL_MIN = 15;
/**
 * @example system.runInterval(notifyTime, 20);
 */
export const notifyTime = () => {
    const time = new TimeUtil();
    if (time.getMinutes() % NOTIFY_TIME_INTERVAL_MIN === 0 && time.getSeconds() === 0 && system.currentTick % 20 === 0) {
        const message = messageBuilder(time.getFormattedTimeLight("hour"), '時報');
        world.sendMessage(message);
        InfoBarOld.pushInfo(message);
    }
};

/**
 * @type {boolean}
 */
let isTpsLow;
let lastTpsNotifyTimestamp = 0;
const TPS_CAUTION_LIMIT = 15;
const TPS_NOTIFY_INTERVAL_MS = 60000; // 1 minute

/**
 * @example system.runInterval(tpsCaution, 20);
 */
export const tpsCaution = () => {
    const currentTps = getTPS();

    if (currentTps < TPS_CAUTION_LIMIT) {
        const now = Date.now();
        if (!isTpsLow) {
            isTpsLow = true;
            lastTpsNotifyTimestamp = now;
            world.sendMessage(messageBuilder(`TPSが低下しています TPS: ${Math.round(currentTps)}`));
        } else {
            if (now - lastTpsNotifyTimestamp >= TPS_NOTIFY_INTERVAL_MS) {
                lastTpsNotifyTimestamp = now;
                world.sendMessage(messageBuilder(`TPSが低下しています TPS: ${Math.round(currentTps)}`));
            }
        }
    } else {
        if (isTpsLow) {
            isTpsLow = false;
            world.sendMessage(messageBuilder('TPSが回復しました'));
        }
    }
};

/**
 * @param {(player: Player) => void | Promise<void>} process
 */
export const allPlayersForEach = async (process) => {
    for (const player of world.getPlayers()) {
        await process(player);
    }
};

/**
 * @param {(player: Player) => void | Promise<void>} process
 */
export const allOpPlayersForEach = async (process) => {
    for (const player of world.getPlayers()) {
        if (PlayerUtil.isOp(player)) {
            await process(player);
        }
    }
};

/**
 * 配列を n 個ごとに区切って結合し、改行で繋げる
 * @param {any[]} arr - 対象の配列
 * @param {number} n - 1行あたりの要素数
 * @param {string} [separator=" , "] - 行内の要素を繋ぐ文字
 * @param {string} [lineBreak="\n"] - 行ごとの区切り文字
 * @returns {string}
 */
export const joinWithBreak = (arr, n, separator = " , ", lineBreak = "\n") => {
    const result = [];
    for (let i = 0; i < arr.length; i += n) {
        result.push(arr.slice(i, i + n).join(separator));
    }
    return result.join(lineBreak);
};
