"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ForcedStateContext = void 0;
exports.useForcedState = useForcedState;
const react_1 = require("react");
exports.ForcedStateContext = (0, react_1.createContext)(null);
function useForcedState() {
    return (0, react_1.useContext)(exports.ForcedStateContext);
}
