// @ts-check

import { system } from '@minecraft/server'

/**
 * 秒単位のタイマークラス（system.runInterval を使用）
 */
const Timer = class {
  /**
   * @type {number}
   */
  #seconds = 0
  #running = false
  #paused = false
  /**
   * @type {undefined | number}
   */
  #intervalId = undefined
  #tickInterval = 20
  /**
   * @type {((remaining:number)=>void) | null}
   */
  #onTick = null
  /**
   * @type {(()=>void) | null}
   */
  #onFinish = null

  /**
   * @param {number} [seconds=0] 初期秒数
   * @param {{ autoStart?: boolean, tickIntervalTicks?: number, onTick?: (remaining:number)=>void, onFinish?: ()=>void }} [opts]
   */
  constructor(seconds = 0, opts = {}) {
    this.#seconds = Math.max(0, Math.floor(seconds));
    this.#running = false;
    this.#paused = false;
    this.#intervalId = undefined;
    this.#tickInterval = opts.tickIntervalTicks ?? 20; // デフォルト：20 ticks = 1 秒
    this.#onTick = opts.onTick ?? null;
    this.#onFinish = opts.onFinish ?? null;

    if (opts.autoStart) this.start(this.#seconds);
  }

  /**
   * タイマーを開始する（既に動作中なら再スタート）
   * @param {number} seconds
   */
  start(seconds) {
    this.stop();
    this.#seconds = Math.max(0, Math.floor(seconds));
    this.#running = true;
    this.#paused = false;

    this.#intervalId = system.runInterval(() => {
      if (!this.#running || this.#paused) return;
      if (this.#seconds > 0) {
        this.#seconds -= 1;
        try { this.#onTick?.(this.#seconds); } catch (e) { console.error('Timer onTick error:', e); }
        if (this.#seconds <= 0) {
          this.#finish();
        }
      } else {
        this.#finish();
      }
    }, this.#tickInterval);
  }

  pause() {
    if (!this.#running) return;
    this.#paused = true;
  }

  resume() {
    if (!this.#running) return;
    this.#paused = false;
  }

  stop() {
    if (this.#intervalId !== undefined) {
      try { system.clearRun(this.#intervalId); } catch { }
      this.#intervalId = undefined;
    }
    this.#running = false;
    this.#paused = false;
  }

  reset() {
    this.stop();
    this.#seconds = 0;
  }

  #finish() {
    this.stop();
    try { this.#onFinish?.(); } catch (e) { console.error('Timer onFinish error:', e); }
  }

  /**
   * @returns {number}
   */
  getRemaining() {
    return this.#seconds;
  }

  /**
   * @returns {boolean}
   */
  isRunning() {
    return this.#running && !this.#paused;
  }

  /**
   * @returns {boolean}
   */
  isPaused() {
    return this.#paused;
  }

  /**
   * @param {(remaining:number)=>void} fn
   */
  setOnTick(fn) {
    this.#onTick = fn;
  }

  /**
   * @param {()=>void} fn
   */
  setOnFinish(fn) {
    this.#onFinish = fn;
  }

  /**
   * @param {number} seconds
   */
  setRemaining(seconds) {
    this.#seconds = Math.max(0, Math.floor(seconds));
  }
}

export default Timer;