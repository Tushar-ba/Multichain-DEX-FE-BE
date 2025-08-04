import { put } from "redux-saga/effects";
import {
  addSlippageFail,
  addSlippageStart,
  addSlippageSuccess,
  getSlippageFail,
  getSlippageStart,
  getSlippageSuccess,
} from "../../actions";
import axiosMain from "../../../http/axios/axios_main";

export function* getSlippageSaga({ payload }) {
  yield put(getSlippageStart());
  try {
    const response = yield axiosMain.get(`/setting?type=${payload}`);
    if (response.status === 200) {
      yield put(getSlippageSuccess(response.data.data?.slipPage || 0.5));
    } else {
      yield put(getSlippageFail("Something went wrong! Please try again."));
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(getSlippageFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(getSlippageFail(error.response.data.msg));
      } else {
        yield put(getSlippageFail("Something went wrong! Please try again."));
      }
    } else {
      yield put(getSlippageFail("Something went wrong! Please try again."));
    }
  }
}

export function* addSlippageSaga({ payload }) {
  yield put(addSlippageStart());
  try {
    const response = yield axiosMain.post(`/setting`, payload);
    if (response.status === 200) {
      yield put(addSlippageSuccess(response.data.data?.slipPage));
    } else {
      yield put(addSlippageFail("Something went wrong! Please try again."));
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(addSlippageFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(addSlippageFail(error.response.data.msg));
      } else {
        yield put(addSlippageFail("Something went wrong! Please try again."));
      }
    } else {
      yield put(addSlippageFail("Something went wrong! Please try again."));
    }
  }
}
