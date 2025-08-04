/* eslint-disable react-hooks/exhaustive-deps */
import { InfoCircleFilled } from "@ant-design/icons";
import { Modal, Switch, Tooltip } from "antd";
import React, { useEffect, useRef, useState } from "react";
import useUserContext from "../../Context/useUserContext";
import { useDispatch, useSelector } from "react-redux";
import { addSlippage, getSlippage } from "../../store/actions";

const SettingsModal = ({ open, setOpenSettings, type }) => {
  const [isSlippageEnabled, setIsSlippageEnabled] = useState(true);
  const [inputVal, setInputVal] = useState(0);
  const { slippage } = useSelector((state) => state.slippage);
  const { Theme } = useUserContext();
  const dispatch = useDispatch();
  const debounceTimeout = useRef(null);

  // Function to handle input change with debounce
  const handleInputChange = (e) => {
    setInputVal(e);

    // Clear the previous timeout to prevent multiple API calls
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // Set a new timeout to trigger the API call after the user stops typing
    debounceTimeout.current = setTimeout(() => {
      // Call the API or dispatch an action here
      if (e) {
        dispatch(
          addSlippage({
            slipPage: e,
            type: type,
          })
        ); // Dispatching the action with the new slippage value
      }
    }, 500); // Adjust the delay as necessary (500ms in this case)
  };

  useEffect(() => {
    if (open) {
      dispatch(getSlippage(type));
    }
  }, [open]);
  useEffect(() => {
    if (slippage) {
      setInputVal(slippage);
    }
  }, [slippage]);

  return (
    <Modal
      title="Settings"
      open={open}
      onCancel={() => setOpenSettings(false)}
      footer={null}
      centered
      className={`settings-modal-main  ${
        Theme === "light" ? "antd-light" : "antd-dark"
      }`}
    >
      <div className="settings-modal">
        {/* Subtitle */}
        <div className="settings-modal-personalize">
          <span>Personalize your preference</span>
        </div>

        {/* Automatic Slippage Tolerance */}
        <div className="settings-modal-checkdiv">
          <div className="settings-modal-checkdivChild1">
            <span>Automatic Slippage Tolerance</span>
            <Switch
              checked={isSlippageEnabled}
              onChange={(e) => {
                setIsSlippageEnabled(e);
                if (e) {
                  dispatch(
                    addSlippage({
                      slipPage: 0.5,
                      type: type,
                    })
                  ); // Dispatching the action with the new slippage value
                }
              }}
              style={{
                backgroundColor: isSlippageEnabled ? "#53F3C3" : "#ccc",
              }}
            />
          </div>

          {/* Slippage */}
          <div className="settings-modal-checkdivChild2">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span>Slippage</span>
              <Tooltip
                className="tootip-icon"
                color={Theme === "dark" ? "#23242F" : "#F3F4F6"}
                overlayClassName="tooltip-card"
                title={
                  <span
                    style={{
                      color: "#8B8CA7",
                    }}
                  >
                    Adjust slippage tolerance to avoid transaction failure.
                  </span>
                }
              >
                <InfoCircleFilled style={{ color: "#aaa" }} />
              </Tooltip>
            </div>
            <span>{isSlippageEnabled ? "0.5" : inputVal}%</span>
          </div>

          {!isSlippageEnabled && (
            <div
              className="settings-modal-inputBox"
              style={{ color: Theme === "dark" ? "white" : "black" }}
            >
              <div className="settings-modal-textWrap">
                <div
                  onClick={() => {
                    handleInputChange(0.1);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  0.1%
                </div>
                <div
                  onClick={() => {
                    handleInputChange(0.5);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  0.5%
                </div>
                <div
                  onClick={() => {
                    handleInputChange(1);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  1%
                </div>
              </div>
              <div className="settings-modal-input">
                <input
                  className={`${Theme === "dark" ? "" : "input-black"}`}
                  value={inputVal}
                  onChange={(e) => handleInputChange(e.target.value)}
                />
                <span>%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default SettingsModal;
