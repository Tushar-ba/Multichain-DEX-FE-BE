import * as actionLabels from "../../actionLabels";

// FOR GET ACTIVITY
export const getActivityStart = (payload) => ({
  type: actionLabels.GET_ACTIVITY_START,
  payload,
});

export const getActivity = (payload) => ({
  type: actionLabels.GET_ACTIVITY_SAGA,
  payload,
});

export const getActivitySuccess = (payload) => ({
  type: actionLabels.GET_ACTIVITY_SUCCESS,
  payload,
});

export const getActivityFail = (payload) => ({
  type: actionLabels.GET_ACTIVITY_FAIL,
  payload,
});
