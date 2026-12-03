// @ts-check

const Vector3 = {
  /**
   * @param {Number} x
   * @param {Number} y
   * @param {Number} z
   * @returns {import("@minecraft/server").Vector3}
   */
  create: (x, y, z) => {
    return { x: x, y: y, z: z }
  },

  /**
   * @param {import("@minecraft/server").Vector3} vecotr3
   */
  toIntString: (vecotr3) => {
    return `${Math.floor(vecotr3.x)}, ${Math.floor(vecotr3.y)}, ${Math.floor(vecotr3.z)}`
  },

  /**
   * 
   * @param {import("@minecraft/server").Vector3} v1 
   * @param {import("@minecraft/server").Vector3} v2 
   */
  equal: (v1, v2) => {
    return v1.x === v2.x && v1.y === v2.y && v1.z === v2.z
  }
}

const Vector2 = {
  /**
   * @param {Number} x
   * @param {Number} y
   * @returns {import("@minecraft/server").Vector2}
   */
  create: (x, y) => {
    return { x: x, y: y }
  },

  /**
   * @param {import("@minecraft/server").Vector2} vecotr2
   */
  toIntString: (vecotr2) => {
    return `${Math.floor(vecotr2.x)}, ${Math.floor(vecotr2.y)}`
  },

  /**
   * 
   * @param {import("@minecraft/server").Vector2} v1 
   * @param {import("@minecraft/server").Vector2} v2 
   */
  equal: (v1, v2) => {
    return v1.x === v2.x && v1.y === v2.y
  }
}

const VectorXZ = {
  /**
   * @param {Number} x
   * @param {Number} z
   * @returns {import("@minecraft/server").VectorXZ}
   */
  create: (x, z) => {
    return { x: x, z: z }
  },

  /**
   * @param {import("@minecraft/server").VectorXZ} vecotrXZ
   */
  toIntString: (vecotrXZ) => {
    return `${Math.floor(vecotrXZ.x)}, ${Math.floor(vecotrXZ.z)}`
  },

  /**
   * @param {import("@minecraft/server").VectorXZ} v1 
   * @param {import("@minecraft/server").VectorXZ} v2 
   */
  equal: (v1, v2) => {
    return v1.x === v2.x && v1.z === v2.z
  }
}

export const VectorUtils = {
  Vector3,
  Vector2,
  VectorXZ
}
