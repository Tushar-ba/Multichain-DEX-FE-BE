import * as actionLabels from "../../actionLabels";

// FOR GET DASHBOARD STATS
export const dashboardStatsStart = (payload) => ({
  type: actionLabels.DASHBOARD_STATS_START,
  payload,
});

export const dashboardStats = (payload) => ({
  type: actionLabels.DASHBOARD_STATS_SAGA,
  payload,
});

export const dashboardStatsSuccess = (payload) => ({
  type: actionLabels.DASHBOARD_STATS_SUCCESS,
  payload,
});

export const dashboardStatsFail = (payload) => ({
  type: actionLabels.DASHBOARD_STATS_FAIL,
  payload,
});

// FOR GET DASHBOARD Details
export const getSwapGraphDataStart = (payload) => ({
  type: actionLabels.GET_SWAP_GRAPH_DETAILS_START,
  payload,
});

export const getSwapGraphData = (payload) => ({
  type: actionLabels.GET_SWAP_GRAPH_DETAILS_SAGA,
  payload,
});

export const getSwapGraphDataSuccess = (payload) => ({
  type: actionLabels.GET_SWAP_GRAPH_DETAILS_SUCCESS,
  payload,
});

export const getSwapGraphDataFail = (payload) => ({
  type: actionLabels.GET_SWAP_GRAPH_DETAILS_FAIL,
  payload,
});

// FOR GET
export const getPayfundGraphDataStart = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_DETAILS_START,
  payload,
});

export const getPayfundGraphData = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_DETAILS_SAGA,
  payload,
});

export const getPayfundGraphDataSuccess = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_DETAILS_SUCCESS,
  payload,
});

export const getPayfundGraphDataFail = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_DETAILS_FAIL,
  payload,
});

// FOR GET
export const getPayfundGraphTVDataStart = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_START,
  payload,
});

export const getPayfundGraphTVData = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_SAGA,
  payload,
});

export const getPayfundGraphTVDataSuccess = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_SUCCESS,
  payload,
});

export const getPayfundGraphTVDataFail = (payload) => ({
  type: actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_FAIL,
  payload,
});

// FOR GET
export const getPoolAlocationDataStart = (payload) => ({
  type: actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_START,
  payload,
});

export const getPoolAlocationData = (payload) => ({
  type: actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_SAGA,
  payload,
});

export const getPoolAlocationDataSuccess = (payload) => ({
  type: actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_SUCCESS,
  payload,
});

export const getPoolAlocationDataFail = (payload) => ({
  type: actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_FAIL,
  payload,
});
