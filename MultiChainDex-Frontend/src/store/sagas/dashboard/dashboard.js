/* eslint-disable no-unused-vars */
/* eslint-disable max-len */
/* eslint-disable import/prefer-default-export */
import { put } from "redux-saga/effects";
import axiosMain from "../../../http/axios/axios_main";

import {
  dashboardStatsFail,
  dashboardStatsStart,
  dashboardStatsSuccess,
  getPayfundGraphDataFail,
  getPayfundGraphDataStart,
  getPayfundGraphDataSuccess,
  getPayfundGraphTVDataFail,
  getPayfundGraphTVDataStart,
  getPayfundGraphTVDataSuccess,
  getPoolAlocationDataFail,
  getPoolAlocationDataStart,
  getPoolAlocationDataSuccess,
  getSwapGraphDataFail,
  getSwapGraphDataStart,
  getSwapGraphDataSuccess,
} from "../../actions/dashboard/dashboard";

export function* dashboardStatsSaga(action) {
  yield put(dashboardStatsStart());
  try {
    const response = yield axiosMain.get(
      `liquidity/account-analytics${action.payload}`
    );
    if (response.status === 200) {
      yield put(dashboardStatsSuccess(response.data.data));
    } else {
      yield put(dashboardStatsFail("Something went wrong! Please try again."));
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(dashboardStatsFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(dashboardStatsFail(error.response.data.msg));
      } else {
        yield put(
          dashboardStatsFail("Something went wrong! Please try again.")
        );
      }
    } else {
      yield put(dashboardStatsFail("Something went wrong! Please try again."));
    }
  }
}

export function* getSwapGraphDataSaga({ payload }) {
  yield put(getSwapGraphDataStart());
  try {
    const response = yield axiosMain.get(
      `/liquidity/account-swap-graph/${payload}`
    );
    if (response.status === 200) {
      yield put(getSwapGraphDataSuccess(response.data.data));
    } else {
      yield put(
        getSwapGraphDataFail("Something went wrong! Please try again.")
      );
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(getSwapGraphDataFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(getSwapGraphDataFail(error.response.data.msg));
      } else {
        yield put(
          getSwapGraphDataFail("Something went wrong! Please try again.")
        );
      }
    } else {
      yield put(
        getSwapGraphDataFail("Something went wrong! Please try again.")
      );
    }
  }
}
export function* getPayfundGraphDataSaga({ payload }) {
  yield put(getPayfundGraphDataStart());
  try {
    const response = yield axiosMain.get(`/transaction/explore-tvl-graph`);
    if (response.status === 200) {
      yield put(getPayfundGraphDataSuccess(response.data.data));
    } else {
      yield put(
        getPayfundGraphDataFail("Something went wrong! Please try again.")
      );
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(getPayfundGraphDataFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(getPayfundGraphDataFail(error.response.data.msg));
      } else {
        yield put(
          getPayfundGraphDataFail("Something went wrong! Please try again.")
        );
      }
    } else {
      yield put(
        getPayfundGraphDataFail("Something went wrong! Please try again.")
      );
    }
  }
}

export function* getPayfundGraphTVDataSaga({ payload }) {
  yield put(getPayfundGraphTVDataStart());
  try {
    const response = yield axiosMain.get(
      `/transaction/explore-volume-graph?timePeriod=${payload}`
    );
    if (response.status === 200) {
      yield put(getPayfundGraphTVDataSuccess(response.data.data));
    } else {
      yield put(
        getPayfundGraphTVDataFail("Something went wrong! Please try again.")
      );
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(getPayfundGraphTVDataFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(getPayfundGraphTVDataFail(error.response.data.msg));
      } else {
        yield put(
          getPayfundGraphTVDataFail("Something went wrong! Please try again.")
        );
      }
    } else {
      yield put(
        getPayfundGraphTVDataFail("Something went wrong! Please try again.")
      );
    }
  }
}

export function* getPoolAlocationDataSaga({ payload }) {
  yield put(getPoolAlocationDataStart());
  try {
    const response = yield axiosMain.get(`liquidity/account-liquidity-graph`);
    if (response.status === 200) {
      yield put(getPoolAlocationDataSuccess(response.data.data));
    } else {
      yield put(
        getPoolAlocationDataFail("Something went wrong! Please try again.")
      );
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(getPoolAlocationDataFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(getPoolAlocationDataFail(error.response.data.msg));
      } else {
        yield put(
          getPoolAlocationDataFail("Something went wrong! Please try again.")
        );
      }
    } else {
      yield put(
        getPoolAlocationDataFail("Something went wrong! Please try again.")
      );
    }
  }
}
