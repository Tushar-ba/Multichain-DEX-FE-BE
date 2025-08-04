import * as actionLabels from "../../actionLabels";

// FOR GET SLIPPAGE
export const getSlippageStart = (payload) => ({
  type: actionLabels.GET_SLIPPAGE_START,
  payload,
});

export const getSlippage = (payload) => ({
  type: actionLabels.GET_SLIPPAGE_SAGA,
  payload,
});

export const getSlippageSuccess = (payload) => ({
  type: actionLabels.GET_SLIPPAGE_SUCCESS,
  payload,
});

export const getSlippageFail = (payload) => ({
  type: actionLabels.GET_SLIPPAGE_FAIL,
  payload,
});

// FOR ADD SLIPPAGE
export const addSlippageStart = (payload) => ({
  type: actionLabels.ADD_SLIPPAGE_START,
  payload,
});

export const addSlippage = (payload) => ({
  type: actionLabels.ADD_SLIPPAGE_SAGA,
  payload,
});

export const addSlippageSuccess = (payload) => ({
  type: actionLabels.ADD_SLIPPAGE_SUCCESS,
  payload,
});

export const addSlippageFail = (payload) => ({
  type: actionLabels.ADD_SLIPPAGE_FAIL,
  payload,
});
