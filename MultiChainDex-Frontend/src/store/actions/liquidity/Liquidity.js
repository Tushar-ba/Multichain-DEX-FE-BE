import * as actionLabels from "../../actionLabels";

// FOR GET LIQUI_TXN

export const liquiTxnStat = (payload) => ({
  type: actionLabels.LIQUIDITY_TXN_STATS_SAGA,
  payload: payload,
});

export const liquiTxnStart = (payload) => ({
  type: actionLabels.LIQUIDITY_TXN_STATS_START,
  payload,
});

export const liquiTxnSuccess = (payload) => ({
  type: actionLabels.LIQUIDITY_TXN_STATS_SUCCESS,
  payload: payload,
});

export const liquiTxnFailed = (payload) => ({
  type: actionLabels.LIQUIDITY_TXN_STATS_FAILED,
  payload: payload,
});
