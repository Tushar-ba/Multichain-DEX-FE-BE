/* eslint-disable no-unused-expressions */
import React, { useState } from "react";
import UserContext from "./UserContext";

const UserState = (props) => {
  const [isPriceEvent, setIsPriceEvent] = useState(false);

  const [Theme, setTheme] = useState(
    localStorage.getItem("theme") ? localStorage.getItem("theme") : "light"
  );
  const [DropdownActive, setDropdownActive] = useState("");

  const [User, setUserData] = useState({});
  const [notshowdropdown, setshowdropdown] = useState(false);

  const Switchtheme = () => {
    Theme === "dark"
      ? localStorage.setItem("theme", "light")
      : localStorage.setItem("theme", "dark");

    setTheme(localStorage.getItem("theme"));
  };
  const setUser = (data) => {
    setUserData(data);
  };
  const hideDropdown = (val) => {
    setshowdropdown(val);
  };
  const State = {
    Theme,
    Switchtheme,
    notshowdropdown,
    setUser,
    hideDropdown,
    DropdownActive,
    setDropdownActive,
    User,
    isPriceEvent,
    setIsPriceEvent,
  };
  return (
    <UserContext.Provider value={State}>{props.children}</UserContext.Provider>
  );
};
export default UserState;
