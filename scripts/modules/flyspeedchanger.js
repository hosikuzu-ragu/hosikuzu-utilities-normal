// @ts-check
import { ButtonState, InputButton } from "@minecraft/server"
import { allPlayersForEach } from "../utils/others"
import { Vector3Utils } from "../libs/minecraft-math/minecraft-math"

const loop = () => {
  allPlayersForEach(player => {
    let speed = Number(player.getDynamicProperty('flyspeed')) / 32

    if (!speed || !player.isFlying) return

    let inputVector = player.inputInfo.getMovementVector();
    let verticalInput = player.inputInfo.getButtonState(InputButton.Jump) === ButtonState.Pressed ? 1 : player.inputInfo.getButtonState(InputButton.Sneak) === ButtonState.Pressed ? -1 : 0;
    if (inputVector.x === 0 && inputVector.y === 0 && verticalInput === 0) return

    if (player.isSprinting) speed *= 1.25
    // プレイヤーの視線方向（水平成分のみ使用）
    let viewDirection = player.getViewDirection();
    viewDirection.y = 0

    let oppositeViewDirection = Vector3Utils.scale(viewDirection, -1);
    // 視線ベクトルに対して右方向の単位ベクトルを算出（右手系）

    let rightDirection = Vector3Utils.normalize(Vector3Utils.cross(viewDirection, { x: 0, y: 1, z: 0 }));
    // 左方向は右方向の逆ベクトル
    let leftDirection = Vector3Utils.scale(rightDirection, -1);

    // 移動方向ベクトル（水平）を組み立てるための初期値
    let moveDirection = { x: 0, y: 0, z: 0 };
    if (inputVector.x !== 0 && inputVector.y !== 0) {
      speed *= 0.5;
    }
    if (inputVector.y > 0) { // forward
      moveDirection = Vector3Utils.normalize(viewDirection);
    }
    if (inputVector.y < 0) { // backward
      moveDirection = Vector3Utils.normalize(oppositeViewDirection);
    }
    if (inputVector.x < 0) { //left
      moveDirection = moveDirection === undefined ? rightDirection : Vector3Utils.add(moveDirection, Vector3Utils.scale(rightDirection, 0.5));
    }
    if (inputVector.x > 0) { // right
      moveDirection = moveDirection === undefined ? leftDirection : Vector3Utils.add(moveDirection, Vector3Utils.scale(leftDirection, 0.5));
    }
    let impulse = Vector3Utils.scale(moveDirection, speed);
    impulse.y = verticalInput * speed;
    player.applyImpulse(impulse);
  })
}

export const FlySpeedChanger = {
  loop
}
