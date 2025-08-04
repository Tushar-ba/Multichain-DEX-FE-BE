import * as actionLabels from "../../actionLabels";

export const initialState = {
  tableType: "Tokens",
  TokenTotalPage: 1,
  poolTableTotalPage: 1,
  transactionTableTotalPage: 1,
  poolTransactionTableTotalPage: 1,
  isLoading: false,
  isTokenFetchLoading: false,
  isAddTransLoading: false,
  isPoolDataFetching: false,
  isAddLiquiFetching: false,
  errorMsg: "",
  tokenData: [],
  poolData: [],
  tokenListData: [],
  transactionDetails: null,
  AddLiquitransactionDetails: null,

  TokenDetailsStats: null,
  isGetTokenDetailsStatsLoading: false,

  isGetTokenChartLoading: false,
  TokenChartData: null,

  PoolDetailsStatsData: null,
  isGetPoolDetailsStatsLoading: false,

  AllSwapTransaction: null,
  isGetTransLoading: false,

  tokenDetailsData: null,
  isGetTokenDetailsLoading: false,

  poolDetailsData: null,
  isGetPoolDetailsLoading: false,

  poolViewData: null,
  isgetPoolViewLoading: false,

  poolTransData: [],
  isGetPoolTransLoading: false,

  isTokenAddLoading: false,
  TokenAdd: null,
  addTokenErr: "",
  isPoolAddLoading: false,
  PoolAddData: null,
  poolErr: "",
};

// eslint-disable-next-line import/no-anonymous-default-export
export default (state = initialState, { type, payload }) => {
  switch (type) {
    case actionLabels.SET_DEFAULT:
      return { ...state, isLogin: false };

    case actionLabels.TOKEN_STATS_START:
      return { ...state, isLoading: true };

    case actionLabels.TOKEN_STATS_SUCCESS: {
      return {
        ...state,
        isLoading: false,
        tokenData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.TOKEN_STATS_FAIL: {
      return { ...state, isLoading: false, errorMsg: payload };
    }

    case actionLabels.POOL_DETAILS_STATS_START:
      return { ...state, isGetPoolDetailsStatsLoading: true };

    case actionLabels.POOL_DETAILS_STATS_SUCCESS: {
      return {
        ...state,
        isGetPoolDetailsStatsLoading: false,
        PoolDetailsStatsData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.POOL_DETAILS_STATS_FAIL: {
      return {
        ...state,
        isGetPoolDetailsStatsLoading: false,
        errorMsg: payload,
      };
    }

    case actionLabels.TOKEN_DETAILS_STATS_START:
      return { ...state, isGetTokenDetailsStatsLoading: true };

    case actionLabels.TOKEN_DETAILS_STATS_SUCCESS: {
      return {
        ...state,
        isGetTokenDetailsStatsLoading: false,
        TokenDetailsStats: payload,
        errorMsg: "",
      };
    }
    case actionLabels.TOKEN_DETAILS_STATS_FAIL: {
      return {
        ...state,
        isGetTokenDetailsStatsLoading: false,
        errorMsg: payload,
      };
    }

    case actionLabels.TOKEN_DETAILS_CHART_START:
      return { ...state, isGetTokenChartLoading: true };

    case actionLabels.TOKEN_DETAILS_CHART_SUCCESS: {
      return {
        ...state,
        isGetTokenChartLoading: false,
        TokenChartData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.TOKEN_DETAILS_CHART_FAIL: {
      return {
        ...state,
        isGetTokenChartLoading: false,
        errorMsg: payload,
      };
    }

    // TOKEN LIST
    case actionLabels.TOKEN_LIST_STATS_START:
      return { ...state, isTokenFetchLoading: true };

    case actionLabels.TOKEN_LIST_STATS_SUCCESS: {
      return {
        ...state,
        isTokenFetchLoading: false,
        tokenListData: [...state.tokenListData, ...payload.data],
        TokenTotalPage: payload.totalPage,
        errorMsg: "",
      };
    }
    case actionLabels.TOKEN_LIST_STATS_FAIL: {
      return { ...state, isTokenFetchLoading: false, errorMsg: payload };
    }

    // POOL LIST
    case actionLabels.POOL_LIST_STATS_START:
      return { ...state, isPoolDataFetching: true };

    case actionLabels.POOL_LIST_STATS_SUCCESS: {
      return {
        ...state,
        isPoolDataFetching: false,
        poolData: [...state.poolData, ...payload.data],
        poolTableTotalPage: payload.totalPage,
        errorMsg: "",
      };
    }
    case actionLabels.POOL_LIST_STATS_FAIL: {
      return { ...state, isPoolDataFetching: false, errorMsg: payload };
    }

    // SWAP TOKEN
    case actionLabels.ADD_SWAP_TRANSACTION_START:
      return { ...state, isAddTransLoading: true };

    case actionLabels.ADD_SWAP_TRANSACTION_SUCCESS: {
      return {
        ...state,
        isAddTransLoading: false,
        transactionDetails: payload,
        errorMsg: "",
      };
    }
    case actionLabels.ADD_SWAP_TRANSACTION_FAIL: {
      return { ...state, isAddTransLoading: false, errorMsg: payload };
    }

    // GET Transacation
    case actionLabels.GET_TRANSACTION_START:
      return { ...state, isGetTransLoading: true };

    case actionLabels.GET_TRANSACTION_SUCCESS: {
      return {
        ...state,
        isGetTransLoading: false,
        AllSwapTransaction: [
          ...(state.AllSwapTransaction || []),
          ...payload.data,
        ],
        transactionTableTotalPage: payload.totalPage,
        errorMsg: "",
      };
    }
    case actionLabels.GET_TRANSACTION_FAIL: {
      return { ...state, isGetTransLoading: false, errorMsg: payload };
    }

    // Add TOKEN
    case actionLabels.TOKEN_ADD_START:
      return { ...state, isTokenAddLoading: true };

    case actionLabels.TOKEN_ADD_SUCCESS: {
      return {
        ...state,
        isTokenAddLoading: false,
        TokenAdd: payload,
        addTokenErr: "",
      };
    }
    case actionLabels.TOKEN_ADD_FAIL: {
      return { ...state, isTokenAddLoading: false, addTokenErr: payload };
    }
    // Add TOKEN
    case actionLabels.POOL_ADD_START:
      return { ...state, isPoolAddLoading: true };

    case actionLabels.POOL_ADD_SUCCESS: {
      return {
        ...state,
        isPoolAddLoading: false,
        PoolAddData: payload,
        poolErr: "",
      };
    }
    case actionLabels.POOL_ADD_FAIL: {
      return { ...state, isPoolAddLoading: false, poolErr: payload };
    }

    // SWAP TOKEN
    case actionLabels.ADD_LIQUIDITY_TRANSACTION_START:
      return { ...state, isAddLiquiFetching: true };

    case actionLabels.ADD_LIQUIDITY_TRANSACTION_SUCCESS: {
      return {
        ...state,
        isAddLiquiFetching: false,
        AddLiquitransactionDetails: payload,
        errorMsg: "",
      };
    }
    case actionLabels.ADD_LIQUIDITY_TRANSACTION_FAIL: {
      return { ...state, isAddLiquiFetching: false, errorMsg: payload };
    }

    case actionLabels.GET_TOKEN_DETAILS_START:
      return { ...state, isGetTokenDetailsLoading: true };

    case actionLabels.GET_TOKEN_DETAILS_SUCCESS: {
      return {
        ...state,
        isGetTokenDetailsLoading: false,
        tokenDetailsData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_TOKEN_DETAILS_FAIL: {
      return { ...state, isGetTokenDetailsLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_POOL_DETAILS_START: {
      return { ...state, isGetPoolDetailsLoading: true };
    }

    case actionLabels.GET_POOL_DETAILS_SUCCESS: {
      return {
        ...state,
        isGetPoolDetailsLoading: false,
        poolDetailsData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_POOL_DETAILS_FAIL: {
      return { ...state, isGetPoolDetailsLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_POOL_VIEW_START:
      return { ...state, isgetPoolViewLoading: true };

    case actionLabels.GET_POOL_VIEW_SUCCESS: {
      return {
        ...state,
        isgetPoolViewLoading: false,
        poolViewData: payload,
        errorMsg: "",
      };
    }
    case actionLabels.GET_POOL_VIEW_FAIL: {
      return { ...state, isgetPoolViewLoading: false, errorMsg: payload };
    }

    case actionLabels.GET_POOL_TRANS_START:
      return { ...state, isGetPoolTransLoading: true };

    case actionLabels.GET_POOL_TRANS_SUCCESS: {
      return {
        ...state,
        isGetPoolTransLoading: false,
        poolTransData: [...state.poolTransData, ...payload.data],
        poolTransactionTableTotalPage: payload.totalPage,
        errorMsg: "",
      };
    }
    case actionLabels.GET_POOL_TRANS_FAIL: {
      return { ...state, isGetPoolTransLoading: false, errorMsg: payload };
    }
    case actionLabels.TABLE_TYPE: {
      return { ...state, tableType: payload };
    }
    case actionLabels.TOKEN_LIST_RESET: {
      return { ...state, tokenListData: [], TokenTotalPage: 1 };
    }
    case actionLabels.POOL_LIST_RESET: {
      return { ...state, poolData: [], poolTableTotalPage: 1 };
    }
    case actionLabels.TRANSACTION_LIST_RESET: {
      return { ...state, AllSwapTransaction: [], transactionTableTotalPage: 1 };
    }
    case actionLabels.POOL_TRANSACTION_LIST_RESET: {
      return { ...state, poolTransData: [], poolTransactionTableTotalPage: 1 };
    }
    default:
      return state;
  }
};
