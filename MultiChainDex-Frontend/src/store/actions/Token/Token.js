import * as actionLabels from "../../actionLabels";

// FOR GET TOKEN STATS
export const tokenStatsStart = (payload) => ({
  type: actionLabels.TOKEN_STATS_START,
  payload,
});

export const tokenStats = (payload) => ({
  type: actionLabels.TOKEN_STATS_SAGA,
  payload,
});

export const tokenStatsSuccess = (payload) => ({
  type: actionLabels.TOKEN_STATS_SUCCESS,
  payload,
});

export const tokenStatsFail = (payload) => ({
  type: actionLabels.TOKEN_STATS_FAIL,
  payload,
});

// FOR GET TOKEN DETAILS STATS
export const tokenDetailsStatsStart = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_STATS_START,
  payload,
});

export const tokenDetailsStats = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_STATS_SAGA,
  payload,
});

export const tokenDetailsStatsSuccess = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_STATS_SUCCESS,
  payload,
});

export const tokenDetailsStatsFail = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_STATS_FAIL,
  payload,
});

// FOR GET TOKEN DETAILS STATS
export const tokenChartStart = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_CHART_START,
  payload,
});

export const tokenChart = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_CHART_SAGA,
  payload,
});

export const tokenChartSuccess = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_CHART_SUCCESS,
  payload,
});

export const tokenChartFail = (payload) => ({
  type: actionLabels.TOKEN_DETAILS_CHART_FAIL,
  payload,
});

// FOR GET POOL DETAILS STATS
export const PoolDetailsStatsStart = (payload) => ({
  type: actionLabels.POOL_DETAILS_STATS_START,
  payload,
});

export const PoolDetailsStats = (payload) => ({
  type: actionLabels.POOL_DETAILS_STATS_SAGA,
  payload,
});

export const PoolDetailsStatsSuccess = (payload) => ({
  type: actionLabels.POOL_DETAILS_STATS_SUCCESS,
  payload,
});

export const PoolDetailsStatsFail = (payload) => ({
  type: actionLabels.POOL_DETAILS_STATS_FAIL,
  payload,
});

// FOR ADD LIQUIDITY TRANSACTION
export const AddLiquidityTransactionStart = (payload) => ({
  type: actionLabels.ADD_LIQUIDITY_TRANSACTION_START,
  payload,
});

export const AddLiquidityTransaction = (payload) => ({
  type: actionLabels.ADD_LIQUIDITY_TRANSACTION_SAGA,
  payload,
});

export const AddLiquidityTransactionSuccess = (payload) => ({
  type: actionLabels.ADD_LIQUIDITY_TRANSACTION_SUCCESS,
  payload,
});

export const AddLiquidityTransactionFail = (payload) => ({
  type: actionLabels.ADD_LIQUIDITY_TRANSACTION_FAIL,
  payload,
});

// FOR ADD SEAP TRANSACTION
export const AddSwapTransactionStart = (payload) => ({
  type: actionLabels.ADD_SWAP_TRANSACTION_START,
  payload,
});

export const AddSwapTransaction = (payload) => ({
  type: actionLabels.ADD_SWAP_TRANSACTION_SAGA,
  payload,
});

export const AddSwapTransactionSuccess = (payload) => ({
  type: actionLabels.ADD_SWAP_TRANSACTION_SUCCESS,
  payload,
});

export const AddSwapTransactionFail = (payload) => ({
  type: actionLabels.ADD_SWAP_TRANSACTION_FAIL,
  payload,
});

// FOR ADD SEAP TRANSACTION
export const getSwapTransactionStart = (payload) => ({
  type: actionLabels.GET_TRANSACTION_START,
  payload,
});

export const getSwapTransaction = (payload) => ({
  type: actionLabels.GET_TRANSACTION_SAGA,
  payload,
});

export const getSwapTransactionSuccess = (payload) => ({
  type: actionLabels.GET_TRANSACTION_SUCCESS,
  payload,
});

export const getSwapTransactionFail = (payload) => ({
  type: actionLabels.GET_TRANSACTION_FAIL,
  payload,
});

// FOR TOKEN LIST
export const GetTokenListStart = (payload) => ({
  type: actionLabels.TOKEN_LIST_STATS_START,
  payload,
});

export const GetTokenList = (payload) => ({
  type: actionLabels.TOKEN_LIST_STATS_SAGA,
  payload,
});

export const GetTokenListSuccess = (payload) => ({
  type: actionLabels.TOKEN_LIST_STATS_SUCCESS,
  payload,
});

export const GetTokenListFail = (payload) => ({
  type: actionLabels.TOKEN_LIST_STATS_FAIL,
  payload,
});

// FOR TOKEN LIST
export const GetPoolListStart = (payload) => ({
  type: actionLabels.POOL_LIST_STATS_START,
  payload,
});

export const GetPoolList = (payload) => ({
  type: actionLabels.POOL_LIST_STATS_SAGA,
  payload,
});

export const GetPoolListSuccess = (payload) => ({
  type: actionLabels.POOL_LIST_STATS_SUCCESS,
  payload,
});

export const GetPoolListFail = (payload) => ({
  type: actionLabels.POOL_LIST_STATS_FAIL,
  payload,
});

// FOR TOKEN Add
export const AddTokenStart = (payload) => ({
  type: actionLabels.TOKEN_ADD_START,
  payload,
});

export const AddToken = (payload) => ({
  type: actionLabels.TOKEN_ADD_SAGA,
  payload,
});

export const AddTokenSuccess = (payload) => ({
  type: actionLabels.TOKEN_ADD_SUCCESS,
  payload,
});

export const AddTokenFail = (payload) => ({
  type: actionLabels.TOKEN_ADD_FAIL,
  payload,
});

// FOR TOKEN Add
export const PoolAddStart = (payload) => ({
  type: actionLabels.POOL_ADD_START,
  payload,
});

export const PoolAdd = (payload) => ({
  type: actionLabels.POOL_ADD_SAGA,
  payload,
});

export const PoolAddSuccess = (payload) => ({
  type: actionLabels.POOL_ADD_SUCCESS,
  payload,
});

export const PoolAddFail = (payload) => ({
  type: actionLabels.POOL_ADD_FAIL,
  payload,
});

// FOR TOKEN DETAILS GET
export const getTokenDetailsStart = (payload) => ({
  type: actionLabels.GET_TOKEN_DETAILS_START,
  payload,
});

export const getTokenDetails = (payload) => ({
  type: actionLabels.GET_TOKEN_DETAILS_SAGA,
  payload,
});

export const getTokenDetailsSuccess = (payload) => ({
  type: actionLabels.GET_TOKEN_DETAILS_SUCCESS,
  payload,
});

export const getTokenDetailsFail = (payload) => ({
  type: actionLabels.GET_TOKEN_DETAILS_FAIL,
  payload,
});

// FOR POOL DETAILS GET
export const getPoolViewStart = (payload) => ({
  type: actionLabels.GET_POOL_VIEW_START,
  payload,
});

export const getPoolView = (payload) => ({
  type: actionLabels.GET_POOL_VIEW_SAGA,
  payload,
});

export const getPoolViewSuccess = (payload) => ({
  type: actionLabels.GET_POOL_VIEW_SUCCESS,
  payload,
});

export const getPoolViewFail = (payload) => ({
  type: actionLabels.GET_POOL_VIEW_FAIL,
  payload,
});

// FOR POOL DETAILS GET
export const getPoolTransStart = (payload) => ({
  type: actionLabels.GET_POOL_TRANS_START,
  payload,
});

export const getPoolTrans = (payload) => ({
  type: actionLabels.GET_POOL_TRANS_SAGA,
  payload,
});

export const getPoolTransSuccess = (payload) => ({
  type: actionLabels.GET_POOL_TRANS_SUCCESS,
  payload,
});

export const getPoolTransFail = (payload) => ({
  type: actionLabels.GET_POOL_TRANS_FAIL,
  payload,
});

export const getPoolDetailsStart = (payload) => ({
  type: actionLabels.GET_POOL_DETAILS_START,
  payload,
});

export const getPoolDetails = (payload) => ({
  type: actionLabels.GET_POOL_DETAILS_SAGA,
  payload,
});

export const getPoolDetailsSuccess = (payload) => ({
  type: actionLabels.GET_POOL_DETAILS_SUCCESS,
  payload,
});

export const getPoolDetailsFail = (payload) => ({
  type: actionLabels.GET_POOL_DETAILS_FAIL,
  payload,
});

export const changeTableType = (payload) => ({
  type: actionLabels.TABLE_TYPE,
  payload,
});

export const ResetTokenTable = (payload) => ({
  type: actionLabels.TOKEN_LIST_RESET,
  payload,
});

export const ResetPoolTable = (payload) => ({
  type: actionLabels.POOL_LIST_RESET,
  payload,
});

export const ResetTransactionTable = (payload) => ({
  type: actionLabels.TRANSACTION_LIST_RESET,
  payload,
});

export const ResetPoolTransactionTable = (payload) => ({
  type: actionLabels.POOL_TRANSACTION_LIST_RESET,
  payload,
});
