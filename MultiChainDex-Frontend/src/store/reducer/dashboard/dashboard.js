import * as actionLabels from "../../actionLabels";

export const initialState = {
  isLoading: false,
  errorMsg: "",
  dashboardData: null,
  swapGraphData: [],

  payfundGraphData: null,
  isPayfundGraphLoading: false,

  payfundGraphTVData: null,
  isPayfundGraphTVLoading: false,

  poolAlocationData: null,
  ispoolAlocationLoading: false,
};

// eslint-disable-next-line import/no-anonymous-default-export
export default (state = initialState, { type, payload }) => {
  switch (type) {
    case actionLabels.SET_DEFAULT:
      return { ...state, isLogin: false };

    case actionLabels.DASHBOARD_STATS_START:
      return { ...state, isLoading: true };

    case actionLabels.DASHBOARD_STATS_SUCCESS: {
      return {
        ...state,
        isLoading: false,
        dashboardData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.DASHBOARD_STATS_FAIL: {
      return { ...state, isLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_SWAP_GRAPH_DETAILS_START:
      return { ...state, isLoading: true };

    case actionLabels.GET_SWAP_GRAPH_DETAILS_SUCCESS: {
      return {
        ...state,
        isLoading: false,
        swapGraphData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_SWAP_GRAPH_DETAILS_FAIL: {
      return { ...state, isLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_PAYFUND_GRAPH_DETAILS_START:
      return { ...state, isPayfundGraphLoading: true };

    case actionLabels.GET_PAYFUND_GRAPH_DETAILS_SUCCESS: {
      return {
        ...state,
        isPayfundGraphLoading: false,
        payfundGraphData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_PAYFUND_GRAPH_DETAILS_FAIL: {
      return { ...state, isPayfundGraphLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_START:
      return { ...state, isPayfundGraphTVLoading: true };

    case actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_SUCCESS: {
      return {
        ...state,
        isPayfundGraphTVLoading: false,
        payfundGraphTVData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_PAYFUND_GRAPH_TV_DETAILS_FAIL: {
      return { ...state, isPayfundGraphTVLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_START:
      return { ...state, ispoolAlocationLoading: true };

    case actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_SUCCESS: {
      return {
        ...state,
        ispoolAlocationLoading: false,
        poolAlocationData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_POOL_ALOCATION_GRAPH_DETAILS_FAIL: {
      return { ...state, ispoolAlocationLoading: false, errorMsg: payload };
    }

    default:
      return state;
  }
};
