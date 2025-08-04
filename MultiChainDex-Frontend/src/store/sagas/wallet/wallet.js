import { put } from "redux-saga/effects";
import axiosMain from "../../../http/axios/axios_main";
import {
  getActivityFail,
  getActivityStart,
  getActivitySuccess,
} from "../../actions";

export function* getActivitySaga() {
  yield put(getActivityStart());
  try {
    const response = yield axiosMain.get(`/api/v1/activity`);
    if (response.status === 200) {
      yield put(getActivitySuccess(response.data.data));
    } else {
      yield put(getActivityFail("Something went wrong! Please try again."));
    }
  } catch (error) {
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(getActivityFail(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(getActivityFail(error.response.data.msg));
      } else {
        yield put(getActivityFail("Something went wrong! Please try again."));
      }
    } else {
      yield put(getActivityFail("Something went wrong! Please try again."));
    }
  }
}
