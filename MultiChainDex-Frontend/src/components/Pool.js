/* eslint-disable react-hooks/exhaustive-deps */
import * as React from "react";
import { Tooltip } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { liquiTxnStat } from "../store/actions";
import { InfoCircleFilled } from "@ant-design/icons";
import AccordianCard from "./accodianCard/AccordianCard";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import useUserContext from "../Context/useUserContext";

export default function Pool({ isConnected, setCallTransaction }) {
  const { liquiTxnsList, isLoading } = useSelector((state) => state.liquidity);
  const dispatch = useDispatch();
  const { Theme } = useUserContext();

  useEffect(() => {
    setCallTransaction(true);
  }, []);

  useEffect(() => {
    if (isConnected) {
      dispatch(liquiTxnStat());
    }
  }, []);

  const text = (
    <div className={`pool-tooltip `}>
      Liquidity providers earn a 0.3% fee on all trades proportional to their
      share of the pool. Fees are added to the pool, accrue in real time and can
      be claimed by withdrawing your liquidity.{" "}
      {/* <span
        style={{
          color: Theme === "dark" ? "#fff" : "#000",
          textDecoration: "underline",
        }}
      >
        Read More
      </span> */}
    </div>
  );
  return (
    <div className="pool-main">
      <div className="pool-head">
        <div className="pool-headLeft">
          Your Liquidity
          <Tooltip
            placement="topLeft"
            title={text}
            color={Theme === "dark" ? "#23242F" : "#F3F4F6"}
            arrowPointAtCenter={true}
            className="tootip-icon"
          >
            <InfoCircleFilled style={{ color: "#8B8CA7", fontSize: "20px" }} />
          </Tooltip>
        </div>
        <div className="pool-headRight">
          <Link to={"/addLiquidity"}>
            <button className="pool-headbutton-orange swapBtnLight">
              Add Liquidity
            </button>
          </Link>
        </div>
      </div>
      <div className="pool-list">
        {isLoading ? (
          <div className="loader"></div>
        ) : !isConnected || !Array.isArray(liquiTxnsList) || liquiTxnsList.length === 0 ? (
          <div style={{ marginTop: "72px" }}>
            No active liquidity positions found
          </div>
        ) : (
          Array.isArray(liquiTxnsList) &&
          liquiTxnsList?.map((item) => {
            return (
              <div key={item?.id || undefined} className="w-100">
                <AccordianCard item={item} />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
