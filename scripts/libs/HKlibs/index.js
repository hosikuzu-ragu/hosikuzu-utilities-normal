/**
 * HKlibs v1
 */
//@ts-check

import { _Math_Utils } from "./math/_Utils"
import { _Math_Vector2Utils } from "./math/_Vector2"
import { _Math_Vector3Utils } from "./math/_Vector3"
import { _Math_VectorXZUtils } from "./math/_VectorXZ"

const _HKlibs = class {
  static Math = {
    Utils: _Math_Utils,
    Vector3: _Math_Vector3Utils,
    Vector2: _Math_Vector2Utils,
    VectorXZ: _Math_VectorXZUtils,
  }
}
var HKlibs = _HKlibs
