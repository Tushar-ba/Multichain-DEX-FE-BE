import { Modal } from "antd";
import successIcon from "../../assets/images/success.svg";
import failed from "../../assets/images/failed.svg";
import useUserContext from "../../Context/useUserContext";
import FadeLoader from "../Loader/FadeLoader";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import NoteBox from "../NoteBox/NoteBox";

const TransactionProgressModal = ({
  setTransationStatus,
  transactionStatus,
  addLiqui = false,
  transactionModalOpen,
  setTransactionModalOpen,
  token1,
  token2,
  error,
  tokenOneAmount,
  tokenTwoAmount,
  executionTime,
}) => {
  const { Theme } = useUserContext();
  const { AddLiquitransactionDetails } = useSelector((state) => state?.token);
  // const executionTimeInSeconds = executionTimeInSeconds / 1000;

  const handleClose = () => {
    if (
      !["confirming", "submitting", "spendingCap"].includes(transactionStatus)
    ) {
      setTransactionModalOpen(false);
    }
  };

  useEffect(() => {
    if (!transactionModalOpen) {
      setTransationStatus("spendingCap");
    }
  }, [transactionModalOpen]);

  return (
    <Modal
      open={transactionModalOpen}
      footer={null}
      onCancel={handleClose}
      centered
      className={`progress-modal-main  ${
        Theme === "light" ? "antd-light" : "antd-dark"
      }`}
      maskClosable={
        !["confirming", "submitting", "spendingCap"].includes(transactionStatus)
      }
    >
      <div className="progress-main">
        <div className="progress-icon">
          {["confirming", "submitting", "spendingCap"].includes(
            transactionStatus
          ) ? (
            <div className="progress-iconLoad">
              <FadeLoader size={80} />
            </div>
          ) : (
            <img
              src={transactionStatus === "success" ? successIcon : failed}
              alt="loadIcon"
            />
          )}
        </div>
        <div className="progress-centerText">
          <span>
            {transactionStatus === "spendingCap"
              ? "Confirm spending cap request in wallet"
              : transactionStatus === "confirming"
              ? "Confirm transaction in wallet"
              : transactionStatus === "submitting"
              ? "Transaction Submitted"
              : transactionStatus === "failed"
              ? "Transaction Failed"
              : "Success"}
          </span>
          {transactionStatus !== "failed" && (
            <span>
              {!addLiqui ? "Removing" : "Supplying"} {tokenOneAmount || "N.a"}{" "}
              {token1?.ticker || "N.a"} and {tokenTwoAmount || "N.a"}{" "}
              {token2?.ticker || "N.A"}
            </span>
          )}
          {transactionStatus === "failed" && error && (
            <span>Error Response: {error}</span>
          )}
          {transactionStatus === "success" && (
            <a
              href={`https://holesky.beaconcha.in/tx/${AddLiquitransactionDetails?.transactionHash}`}
              target="blank"
            >
              <span className="view-explorer">View on Explorer</span>
            </a>
          )}
        </div>
        {executionTime && transactionStatus === "success" && (
          <div className="progress-bottomText">
            Transaction completed in{" "}
            <span> {(executionTime / 1000).toFixed(2)}s</span>
          </div>
        )}
        {["confirming", "submitting", "spendingCap"].includes(
          transactionStatus
        ) && <NoteBox />}
        <div
          className="removeLiquidityCard-button swapBtnLight"
          onClick={handleClose}
        >
          Close
        </div>
      </div>
    </Modal>
  );
};

export default TransactionProgressModal;
