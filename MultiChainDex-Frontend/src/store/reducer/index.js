import { combineReducers } from "redux";

import dashboard from "./dashboard/dashboard";
import token from "./Token/Token";
import slippage from "./Slippage/slippage";
import liquidity from "./liquidity/Liquidity";
import wallet from "./wallet/wallet";

const allReducers = combineReducers({
  dashboard,
  token,
  slippage,
  liquidity,
  wallet,
});

const rootReducer = (state, action) => {
  if (action.type === "RESET_APP") {
    // eslint-disable-next-line no-param-reassign
    state = undefined;
  }

  return allReducers(state, action);
};

export default rootReducer;
