import * as actionLabels from "../../actionLabels";

export const initialState = {
  isGetActivityLoading: false,
  ActivityData: [],
  errmsg: "",
};

// eslint-disable-next-line import/no-anonymous-default-export
export default (state = initialState, { type, payload }) => {
  switch (type) {
    case actionLabels.SET_DEFAULT:
      return { ...state, ...initialState };

    case actionLabels.GET_ACTIVITY_START:
      return { ...state, isGetActivityLoading: true };

    case actionLabels.GET_ACTIVITY_SUCCESS: {
      return {
        ...state,
        isGetActivityLoading: false,
        ActivityData: payload,
        errmsg: "",
      };
    }
    case actionLabels.GET_ACTIVITY_FAIL: {
      return { ...state, isGetActivityLoading: false, errmsg: payload };
    }

    default:
      return state;
  }
};
