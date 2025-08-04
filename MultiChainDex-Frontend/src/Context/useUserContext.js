/* eslint-disable no-unused-vars */
import React, { useContext } from "react";
import UserContext from "./UserContext/UserContext";

function useUserContext() {
  return useContext(UserContext);
}

export default useUserContext;
