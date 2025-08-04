import * as actionLabels from "../../actionLabels";

export const initialState = {
  isSlippageLoading: false,
  isAddSlippageLoading: false,
  slippage: 0.5,
  errmsg: "",
};

// eslint-disable-next-line import/no-anonymous-default-export
export default (state = initialState, { type, payload }) => {
  switch (type) {
    case actionLabels.SET_DEFAULT:
      return { ...state, ...initialState };

    case actionLabels.GET_SLIPPAGE_START:
      return { ...state, isSlippageLoading: true };

    case actionLabels.GET_SLIPPAGE_SUCCESS: {
      return {
        ...state,
        isSlippageLoading: false,
        slippage: payload,
        errmsg: "",
      };
    }
    case actionLabels.GET_SLIPPAGE_FAIL: {
      return { ...state, isSlippageLoading: false, errmsg: payload };
    }

    case actionLabels.ADD_SLIPPAGE_START:
      return { ...state, isAddSlippageLoading: true };

    case actionLabels.ADD_SLIPPAGE_SUCCESS: {
      return {
        ...state,
        isAddSlippageLoading: false,
        slippage: payload,
        errmsg: "",
      };
    }
    case actionLabels.ADD_SLIPPAGE_FAIL: {
      return { ...state, isAddSlippageLoading: false, errmsg: payload };
    }

    default:
      return state;
  }
};
