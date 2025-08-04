import { Modal } from "antd";
import React from "react";
import useUserContext from "../../Context/useUserContext";
import trust from "../../assets/images/trust.png";

const RecieveModal = ({
  open,
  setOpen,
  addLiqui = false,
  handleTransfer,
  data,
  addLiquiData,
  rate,
  withdrawAmnPool,
  withdrawAmnTokenOne,
  withdrawAmnTokenTwo,
  getAmountLoading,
}) => {
  const { Theme } = useUserContext();
  return (
    <>
      {!addLiqui ? (
        <Modal
          open={open}
          footer={null}
          onCancel={() => {
            setOpen(false);
          }}
          centered
          title={"You will receive"}
          className={`recieve-modal-main  ${
            Theme === "light" ? "antd-light" : "antd-dark"
          }`}
        >
          <div className="recieve-main">
            <div className="recieve-topsec">
              <div className="recieve-child">
                {data?.token1?.ticker}
                <span>
                  {" "}
                  <img src={data?.token1?.img || trust} alt="wlletIcon" />{" "}
                  {withdrawAmnTokenTwo && withdrawAmnTokenOne}
                </span>
              </div>
              <div className="recieve-child">+</div>
              <div className="recieve-child">
                {data?.token2?.ticker}
                <span>
                  {" "}
                  <img src={data?.token2?.img || trust} alt="wlletIcon" />{" "}
                  {withdrawAmnTokenOne && withdrawAmnTokenTwo}
                </span>
              </div>
            </div>
            <div className="recieve-middlesec">
              <div className="recieve-child">
                {data?.token1?.ticker} / {data?.token2?.ticker} Token Burned
                <span> {withdrawAmnPool}</span>
              </div>
              <div className="receive-middlesec-child">
                Note: If the price changes more than 0.5% your transaction will
                revert
              </div>
            </div>
            <div className="recieve-pricesec">
              <div className="recieve-pricesec-left">Price</div>
              <div className="recieve-pricesec-right">
                <div className="recieve-pricesec-rightChild">
                  {rate?.token1PerToken2}
                  <span>
                    {data?.token2?.ticker || "N.A"} per{" "}
                    {data?.token1?.ticker || "N.A"}
                  </span>
                </div>
                <div className="recieve-pricesec-rightChild">
                  {rate?.token2PerToken1}
                  <span>
                    {data?.token1?.ticker} per {data?.token2?.ticker}
                  </span>
                </div>
              </div>
            </div>
            <button
              className="removeLiquidityCard-button"
              onClick={handleTransfer}
              disabled={getAmountLoading}
            >
              {getAmountLoading ? "Finalizing Quote" : "  Confirm"}
            </button>
          </div>
        </Modal>
      ) : (
        <Modal
          open={open}
          footer={null}
          onCancel={() => {
            setOpen(false);
          }}
          centered
          title={"You will receive"}
          className={`recieve-modal-main  ${
            Theme === "light" ? "antd-light" : "antd-dark"
          }`}
        >
          <div className="recieve-main">
            {/* <div className="recieveAdd-topsec">
              0.0001233555{" "}
              <span>
                {addLiquiData?.selectedTokenOne?.ticker}/
                {addLiquiData?.selectedTokenTwo?.ticker} Pool Tokens
              </span>
              <span>
                Note: If the price changes more than 0.5% your transaction will
                revert
              </span>
            </div> */}

            <div className="recieve-topsec">
              <div className="recieve-child">
                {addLiquiData?.selectedTokenOne?.ticker} Deposited
                <span>
                  {" "}
                  <img
                    src={addLiquiData?.selectedTokenOne?.img || trust}
                    alt="wlletIcon"
                  />{" "}
                  {addLiquiData?.tokenOneAmount}
                </span>
              </div>

              <div className="recieve-child">
                {addLiquiData?.selectedTokenTwo?.ticker} Deposited
                <span>
                  {" "}
                  <img
                    src={addLiquiData?.selectedTokenTwo?.img || trust}
                    alt="wlletIcon"
                  />{" "}
                  {addLiquiData?.tokenTwoAmount}
                </span>
              </div>
            </div>

            <div className="recieve-pricesec">
              <div className="recieve-pricesec-left">Rates</div>
              <div className="recieve-pricesec-right">
                <div className="recieve-pricesec-rightChild">
                  {addLiquiData?.token2PerToken1}{" "}
                  <span>
                    {addLiquiData?.selectedTokenOne?.ticker} per{" "}
                    {addLiquiData?.selectedTokenTwo?.ticker}
                  </span>
                </div>
                <div className="recieve-pricesec-rightChild">
                  {addLiquiData?.token1PerToken2}{" "}
                  <span>
                    {addLiquiData?.selectedTokenTwo?.ticker} per{" "}
                    {addLiquiData?.selectedTokenOne?.ticker}
                  </span>
                </div>
              </div>
            </div>
            {/* 
            <div className="recieve-bottomText">
              Share of pool <span>.40%</span>
            </div> */}
            <button
              disabled={getAmountLoading}
              className="removeLiquidityCard-button"
              onClick={handleTransfer}
            >
              {getAmountLoading
                ? "Finalizing Quote"
                : " Confirm Supply            "}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default RecieveModal;
