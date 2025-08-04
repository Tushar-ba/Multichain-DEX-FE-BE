import React from "react";
import successIcon from "../assets/images/success.svg";
import load from "../assets/images/spinner.svg";
import failed from "../assets/images/failed.svg";
import { useSelector } from "react-redux";

const SuccessBox = ({
  transactionStatus = "success",
  onClose,
  tokenOne,
  tokenTwo,
  tokenTwoAmount,
  tokenOneAmount,
}) => {
  const { transactionDetails } = useSelector((state) => state.token);
  return (
    <div className="progress-main">
      <div className="progress-icon">
        <img
          src={
            transactionStatus === "success"
              ? successIcon
              : transactionStatus === "failed"
              ? failed
              : load
          }
          alt="loadIcon"
          style={{ marginTop: "20px" }}
        />
      </div>
      <div className="progress-centerText">
        <span>
          {transactionStatus === "confirming"
            ? "Confirm transaction in wallet"
            : transactionStatus === "submitting"
            ? "Token Swapped Successfully"
            : transactionStatus === "failed"
            ? "Failed"
            : "Success"}
        </span>
        <span>
          Token Swapped {tokenOneAmount} {tokenOne?.ticker} to {tokenTwoAmount}
          {tokenTwo?.ticker}
        </span>
      </div>
      {/* {transactionStatus === "success" && (
        <div className="progress-bottomText">
          Transaction completed in <span>1.809 seconds</span>
        </div>
      )} */}
      <div
        className="removeLiquidityCard-button swapBtnLight"
        onClick={onClose}
        aria-disabled={
          transactionStatus !== "success" || transactionStatus !== "failed"
        }
      >
        Close
      </div>
    </div>
  );
};

export default SuccessBox;
