// @ts-check

import { Player } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";
import { TimeUtil } from "../../libs/TimeUtil.js";

const InfoBarElementsManager = class {
    constructor() {
        /** @type {InfoBarElement[]} */
        this.elements = [];
    }

    /**
     * @param {InfoBarElement} element
     */
    register(element) {
        this.elements.push(element)
    }
}

const InfoBarElement = class {
    /**
     * @param {string} name
     * @param {(player: Player) => String} valueFactory
     * @param {(player: Player) => Promise<void>} configForm
     */
    constructor(name, valueFactory, configForm) {
        this.name = name
        this.valueFactory = valueFactory
        this.configForm = configForm
    }
}

const JST = new InfoBarElement("JST",
    (player) => {
        return new TimeUtil().getFormattedTime()
    },
    async (player) => {
        const form = new ModalFormData()
            .title("JST")
            .toggle("show")
    }
)

export const infoBarElementsManager = new InfoBarElementsManager()
