/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";

import { Table } from "reactstrap";
import PulseLoader from "../Loader/PulseLoader";

import "./table.css";
import useUserContext from "../../Context/useUserContext";
import { useDispatch, useSelector } from "react-redux";
import { formatAddress, timeAgo, valueFormat } from "../../helper/func";
import { useParams } from "react-router-dom";
import { getPoolTrans } from "../../store/actions";
import { useInView } from "react-intersection-observer";

const types = {
  Add: "Add Liquidity",
  Remove: "Remove Liquidity",
  Swap: "Swap ",
};
const PoolTransactionTable = () => {
  const { poolId } = useParams();
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);
  const { ref: loadMoreRef, inView } = useInView();

  const { Theme, isPriceEvent } = useUserContext();
  const {
    poolTransData,
    isGetPoolTransLoading,
    poolTransactionTableTotalPage,
  } = useSelector((state) => state.token);
  const url = `${poolId}?startIndex=${currentPage}&itemsPerPage=10`;
  useEffect(() => {
    dispatch(getPoolTrans(url));
  }, [currentPage]);

  useEffect(() => {
    if (isPriceEvent) {
      dispatch(getPoolTrans(url));
    }
  }, [isPriceEvent]);

  useEffect(() => {
    if (inView) {
      if (currentPage < poolTransactionTableTotalPage) {
        setCurrentPage(currentPage + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return (
    <div className=" table-container my-3 custom-bordered-table table-withNoBorderRadius">
      <div className="header">Transactions</div>
      {isGetPoolTransLoading && currentPage === 0 ? (
        <PulseLoader className={"my-5"} />
      ) : (
        <Table
          className="w-100 m-0"
          dark={Theme !== "light"}
          bordered
          responsive
        >
          <thead>
            <tr>
              <th
                style={{
                  backgroundColor: Theme === "light" ? "#F3F4F6" : "#111318",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
                className="text-start"
              >
                Time
              </th>
              <th
                className="text-start"
                style={{
                  backgroundColor: Theme === "light" ? "#F3F4F6" : "#111318",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
              >
                Type
              </th>
              <th
                className="text-start"
                style={{
                  backgroundColor: Theme === "light" ? "#F3F4F6" : "#111318",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
              >
                {poolTransData?.[0]?.token1.ticker}
              </th>
              <th
                className="text-start"
                style={{
                  backgroundColor: Theme === "light" ? "#F3F4F6" : "#111318",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
              >
                {poolTransData?.[0]?.token2.ticker}
              </th>
              <th
                className="text-start"
                style={{
                  backgroundColor: Theme === "light" ? "#F3F4F6" : "#111318",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
              >
                USD
              </th>
              <th
                className="text-start"
                style={{
                  backgroundColor: Theme === "light" ? "#F3F4F6" : "#111318",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
              >
                Wallet
              </th>
            </tr>
          </thead>
          <tbody>
            {poolTransData?.map((transaction, index) => (
              <tr
                key={index}
                style={{
                  backgroundColor:
                    Theme === "light" ? "transparent" : "#09080C",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                }}
              >
                <td
                  className="poolTxnTable-bodyText text-start"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                    color: "#637592",
                  }}
                >
                  {timeAgo(transaction.createdAt)}
                </td>
                <td
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <div className="text-start poolTxnTable-bodyText">
                    <>{types[transaction.type]}</>

                    <div>
                      <div
                        className="text-start poolTxnTable-bodyText"
                        style={{ fontSize: "14px", color: "gray" }}
                      >
                        {/* {transaction.ticker} */}
                      </div>
                    </div>
                  </div>
                </td>
                <td
                  className="text-start poolTxnTable-bodyText"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  {valueFormat(transaction?.amountToken1) || 0}
                </td>
                <td
                  className="text-start poolTxnTable-bodyText"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <div>{valueFormat(transaction?.amountToken2) || 0}</div>
                </td>
                <td
                  className="text-start poolTxnTable-bodyText"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <div>{valueFormat(transaction.usd || 0) || "-"} </div>
                </td>
                <td
                  className="text-start poolTxnTable-bodyText"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                    color: "#637592",
                  }}
                >
                  {formatAddress(transaction.accountWalletPublicAddress)}
                </td>
              </tr>
            ))}
            <tr ref={loadMoreRef}>
              <td
                colspan="8"
                style={{
                  backgroundColor: "transparent",
                }}
              >
                {inView &&
                  currentPage > 1 &&
                  currentPage <= poolTransactionTableTotalPage &&
                  isGetPoolTransLoading && (
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <PulseLoader className={"my-5"} />
                    </div>
                  )}
              </td>
            </tr>
          </tbody>
        </Table>
      )}
    </div>
  );
};

export default PoolTransactionTable;
