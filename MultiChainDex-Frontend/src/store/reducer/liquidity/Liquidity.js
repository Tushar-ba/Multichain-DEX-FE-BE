import * as actionLabels from "../../actionLabels";

export const initialState = {
  liquiTxnsList: [],
  isLoading: false,
  errorMsg: "",
};

// eslint-disable-next-line import/no-anonymous-default-export
export default (state = initialState, { type, payload }) => {
  switch (type) {
    case actionLabels.SET_DEFAULT:
      return { ...state, isLoading: false };

    case actionLabels.LIQUIDITY_TXN_STATS_START:
      return { ...state, isLoading: true };

    case actionLabels.LIQUIDITY_TXN_STATS_SUCCESS:
      return {
        ...state,
        isLoading: false,
        liquiTxnsList: Array.isArray(payload) ? payload : [],
        errorMsg: "",
      };

    case actionLabels.LIQUIDITY_TXN_STATS_FAILED:
      return { ...state, isLoading: false, errorMsg: payload };

    default:
      return state;
  }
};
