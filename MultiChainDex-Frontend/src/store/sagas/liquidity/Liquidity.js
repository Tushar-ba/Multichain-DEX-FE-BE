import { put } from "redux-saga/effects";
import { liquiTxnFailed, liquiTxnStart, liquiTxnSuccess } from "../../actions";
import axiosMain from "../../../http/axios/axios_main";

export function* liquiTxnsStatsSaga(action) {
  yield put(liquiTxnStart());
  try {
    // For development: Use mock data when backend is not available
    console.log("Development mode - using mock liquidity transaction data");
    
    // Mock data structure - return array directly since liquiTxnsList expects an array
    const mockData = [];
    
    yield put(liquiTxnSuccess(mockData));
    
    /* Original API call
    const res = yield axiosMain.get("/liquidity/user-transactions");
    if (res?.status === 200) {
      yield put(liquiTxnSuccess(res?.data?.data));
    } else {
      yield put(liquiTxnFailed("Something went wrong! Please try again."));
    }
    */
  } catch (error) {
    console.log("Development mode - ignoring API error in liquidity transactions");
    
    // Use mock data even in case of error - return array directly
    const mockData = [];
    
    yield put(liquiTxnSuccess(mockData));
    
    /* Original error handling
    if (
      error !== undefined &&
      error.response !== undefined &&
      error.response.status !== undefined
    ) {
      if (error.response.status === 400) {
        yield put(liquiTxnFailed(error.response.data.msg));
      } else if (
        error.response.data.msg !== undefined &&
        error.response.data.msg !== "" &&
        typeof error.response.data.msg === "string"
      ) {
        yield put(liquiTxnFailed(error.response.data.msg));
      } else {
        yield put(liquiTxnFailed("Something went wrong! Please try again."));
      }
    } else {
      yield put(liquiTxnFailed("Something went wrong! Please try again."));
    }
    */
  }
}
