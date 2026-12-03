// @ts-check

const TimeOffsetHour = 9 * 60 * 60 * 1000

/**
 * 日時操作ユーティリティクラス（JST基準）
 */
export class TimeUtil {
    /**
     * JST時刻を保持します
     * @type {Date}
     */
    JST

    /**
     * 曜日表記
     * @type {string[]}
     * @static
     * @readonly
     */
    static #days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

    /**
     * @param {string | number | Date | undefined} [UTCtime] UTC基準時刻。未指定なら現在時刻
     */
    constructor(UTCtime = undefined) {
        const now = (UTCtime == undefined) ? new Date() : new Date(UTCtime)
        this.JST = new Date(now.getTime() + TimeOffsetHour)
    }

    /**
     * 年を取得します
     * @returns {number}
     */
    getYear() {
        return this.JST.getFullYear()
    }

    /**
     * 月を取得します（1-12）
     * @returns {number}
     */
    getMonth() {
        return this.JST.getMonth() + 1
    }

    /**
     * 日を取得します
     * @returns {number}
     */
    getDate() {
        return this.JST.getDate()
    }

    /**
     * 曜日（英略称）を取得します
     * @returns {string}
     */
    getDay() {
        return TimeUtil.#days[this.JST.getDay()]
    }

    /**
     * 時を取得します
     * @returns {number}
     */
    getHours() {
        return this.JST.getHours()
    }

    /**
     * 分を取得します
     * @returns {number}
     */
    getMinutes() {
        return this.JST.getMinutes()
    }

    /**
     * 秒を取得します
     * @returns {number}
     */
    getSeconds() {
        return this.JST.getSeconds()
    }

    /**
     * ミリ秒を取得します
     * @returns {number}
     */
    getMilliseconds() {
        return this.JST.getMilliseconds()
    }

    /**
     * フォーマット済み日時文字列を取得します（ミリ秒付き）
     * @param {'year' | 'month' | 'day' | 'hour' | 'minute' | 'second'} [max="year"] どこまで表示するか
     * @returns {string}
     */
    getFormattedTime(max = "year") {
        /** @type {string[]} */
        let element_date = []
        /** @type {string[]} */
        let element_time = []
        switch (max) {
            case "year":
                element_date.push(String(this.getYear()))
            case "month":
                element_date.push(String(this.getMonth()).padStart(2, '0'))
            case "day":
                element_date.push(String(this.getDate()).padStart(2, '0'))
            case "hour":
                element_time.push(String(this.getHours()).padStart(2, '0'))
            case "minute":
                element_time.push(String(this.getMinutes()).padStart(2, '0'))
            case "second":
                element_time.push(String(this.getSeconds()).padStart(2, '0'))
        }
        const milliSeconds = String(this.getMilliseconds()).padStart(3, '0')
        return (`${element_date.length ? `${element_date.join('/')} (${this.getDay()}) ` : ''}${element_time.join(':')}.${milliSeconds}`)
    }

    /**
     * フォーマット済み日時文字列を取得します（ミリ秒なし）
     * @param {'year' | 'month' | 'day' | 'hour' | 'minute' | 'second'} [max="year"] どこまで表示するか
     * @returns {string}
     */
    getFormattedTimeLight(max = "year") {
        /** @type {string[]} */
        let element_date = []
        /** @type {string[]} */
        let element_time = []
        switch (max) {
            case "year":
                element_date.push(String(this.getYear()))
            case "month":
                element_date.push(String(this.getMonth()).padStart(2, '0'))
            case "day":
                element_date.push(String(this.getDate()).padStart(2, '0'))
            case "hour":
                element_time.push(String(this.getHours()).padStart(2, '0'))
            case "minute":
                element_time.push(String(this.getMinutes()).padStart(2, '0'))
            case "second":
                element_time.push(String(this.getSeconds()).padStart(2, '0'))
        }
        return (`${element_date.length ? `${element_date.join('/')} ` : ''}${element_time.join(':')}`)
    }
}