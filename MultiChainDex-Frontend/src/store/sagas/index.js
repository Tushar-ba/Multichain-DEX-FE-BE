import { all, takeLatest } from "redux-saga/effects";
import * as actionLabels from "../actionLabels";
import {
  dashboardStatsSaga,
  getPayfundGraphDataSaga,
  getPayfundGraphTVDataSaga,
  getPoolAlocationDataSaga,
  getSwapGraphDataSaga,
} from "./dashboard/dashboard";
import {
  AddSwapTransactionSaga,
  tokenListSaga,
  tokenStatsSaga,
  poolListSaga,
  AddLiquiTransactionSaga,
  tokenAddSaga,
  poolAddSaga,
  getSwapTransactionSaga,
  getTokenDetailsSaga,
  getPoolViewSaga,
  getPoolTransSaga,
  getPoolDetailsSaga,
  getTokenDetailsStatesSaga,
  getPoolDetailsStatesSaga,
  getTokenChartDataSaga,
} from "./Token/Token";
import { addSlippageSaga, getSlippageSaga } from "./Slippage/slippage";
import { liquiTxnsStatsSaga } from "./liquidity/Liquidity";
import { getActivitySaga } from "./wallet/wallet";

// eslint-disable-next-line import/prefer-default-export

export function* watchToken() {
  yield all([takeLatest(actionLabels.TOKEN_STATS_SAGA, tokenStatsSaga)]);
  yield all([takeLatest(actionLabels.TOKEN_LIST_STATS_SAGA, tokenListSaga)]);
  yield all([
    takeLatest(actionLabels.TOKEN_DETAILS_CHART_SAGA, getTokenChartDataSaga),
  ]);
  yield all([
    takeLatest(
      actionLabels.TOKEN_DETAILS_STATS_SAGA,
      getTokenDetailsStatesSaga
    ),
  ]);
  yield all([
    takeLatest(actionLabels.POOL_DETAILS_STATS_SAGA, getPoolDetailsStatesSaga),
  ]);
  yield all([takeLatest(actionLabels.POOL_ADD_SAGA, poolAddSaga)]);
  yield all([takeLatest(actionLabels.POOL_LIST_STATS_SAGA, poolListSaga)]);
  yield all([takeLatest(actionLabels.TOKEN_ADD_SAGA, tokenAddSaga)]);
  yield all([
    takeLatest(
      actionLabels.ADD_LIQUIDITY_TRANSACTION_SAGA,
      AddLiquiTransactionSaga
    ),
  ]);
  yield all([
    takeLatest(actionLabels.ADD_SWAP_TRANSACTION_SAGA, AddSwapTransactionSaga),
  ]);
  yield all([
    takeLatest(actionLabels.GET_TRANSACTION_SAGA, getSwapTransactionSaga),
  ]);
  yield all([
    takeLatest(actionLabels.GET_TOKEN_DETAILS_SAGA, getTokenDetailsSaga),
  ]);
  yield all([takeLatest(actionLabels.GET_POOL_VIEW_SAGA, getPoolViewSaga)]);
  yield all([takeLatest(actionLabels.GET_POOL_TRANS_SAGA, getPoolTransSaga)]);
}

export function* watchSlippage() {
  yield all([takeLatest(actionLabels.GET_SLIPPAGE_SAGA, getSlippageSaga)]);
  yield all([takeLatest(actionLabels.ADD_SLIPPAGE_SAGA, addSlippageSaga)]);
}

export function* watchDashboard() {
  yield all([
    takeLatest(actionLabels.DASHBOARD_STATS_SAGA, dashboardStatsSaga),
    takeLatest(
      actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_SAGA,
      getPoolAlocationDataSaga
    ),
    takeLatest(actionLabels.GET_SWAP_GRAPH_DETAILS_SAGA, getSwapGraphDataSaga),
    takeLatest(
      actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_SAGA,
      getPayfundGraphTVDataSaga
    ),
    takeLatest(
      actionLabels.GET_PAYFUND_GRAPH_DETAILS_SAGA,
      getPayfundGraphDataSaga
    ),
  ]);
}

export function* watchLiquidity() {
  yield all([
    takeLatest(actionLabels.LIQUIDITY_TXN_STATS_SAGA, liquiTxnsStatsSaga),
  ]);
}
export function* watchWallet() {
  yield all([takeLatest(actionLabels.GET_ACTIVITY_SAGA, getActivitySaga)]);
}

export function* watchPoolDetail() {
  yield all([
    takeLatest(actionLabels.GET_POOL_DETAILS_SAGA, getPoolDetailsSaga),
  ]);
}
