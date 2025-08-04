/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";

import { Table } from "reactstrap";

import "./table.css";
import { timeAgo, formatValue, formatNumber } from "../../helper/func";
import useUserContext from "../../Context/useUserContext";

import downW from "../../assets/images/downWhite.svg";
import downB from "../../assets/images/downblack.svg";
import upB from "../../assets/images/upBlack.svg";
import upW from "../../assets/images/upWhite.svg";
import { getSwapTransaction } from "../../store/actions";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useInView } from "react-intersection-observer";

const TransactionTable = ({ setCurrentPage, currentPage }) => {
  const { Theme, isPriceEvent } = useUserContext();
  const dispatch = useDispatch();
  const { ref: loadMoreRef, inView } = useInView();

  const [sort, setSort] = useState({
    field: "createdAt",
    type: false,
  });
  const { AllSwapTransaction, isGetTransLoading, transactionTableTotalPage } =
    useSelector((state) => state.token);

  const handleExternalNavigation = (endpoint) => {
    window.open(
      `https://holesky.beaconcha.in/tx/${endpoint}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const url = `sort=${sort?.field}_${
    sort?.type ? "ASC" : "DESC"
  }&startIndex=${currentPage}&limit=${10}`;

  useEffect(() => {
    if (sort) {
      dispatch(getSwapTransaction(url));
    }
  }, [sort, currentPage]);

  useEffect(() => {
    if (inView) {
      if (currentPage < transactionTableTotalPage) {
        setCurrentPage(currentPage + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  useEffect(() => {
    if (isPriceEvent) {
      dispatch(getSwapTransaction(url));
    }
  }, [isPriceEvent]);

  return (
    <div className="mt-4 table-container">
      <Table className="w-100" dark={Theme !== "light"} borderless responsive>
        <thead>
          <tr className="tableHead">
            <th
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              <div
                className="tableHead-sort"
                style={{ justifyContent: "start" }}
              >
                <div
                  className="tableHead-sortArrow"
                  onClick={() =>
                    setSort({
                      field: "createdAt",
                      type: !sort?.type,
                    })
                  }
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
                Time
              </div>
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              <div className="tableHead-sort">
                <div
                  className="tableHead-sortArrow"
                  onClick={() =>
                    setSort({
                      field: "type",
                      type: !sort?.type,
                    })
                  }
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
                Type
              </div>
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              USD
            </th>
            <th
              className="text-start text-nowrap tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              Token Amount 1
            </th>
            <th
              className="text-start text-nowrap tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              Token Amount 2
            </th>
            <th
              className="text-start text-nowrap tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              Wallet
            </th>
          </tr>
        </thead>
        <tbody>
          {isGetTransLoading && currentPage === 1 ? (
            <tr>
              <td
                colspan="6"
                style={{
                  backgroundColor: "transparent",
                }}
              >
                <div className="box">
                  <div className="loader"></div>
                </div>
              </td>
            </tr>
          ) : (
            AllSwapTransaction?.map((transaction, index) => (
              <tr
                key={index}
                style={{
                  backgroundColor:
                    Theme === "light" ? "transparent" : "#09080C",
                  padding: "16px",
                  fontSize: "14px",
                  fontWeight: "400",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleExternalNavigation(transaction?.transactionHash)
                }
              >
                <td
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px ",
                    whiteSpace: "nowrap",
                    color: "#8B8CA7",
                    textAlign: "start",
                  }}
                >
                  {timeAgo(transaction?.createdAt)}
                </td>
                <td
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      // width: "200px",
                    }}
                  >
                    <div
                      className="text-nowrap"
                      style={{
                        color: "#8B8CA7",
                        textAlign: "start",
                        width: "60px",
                      }}
                    >
                      {transaction.type || "Swap"}
                    </div>
                    <div className="data-box">
                      <Link
                        to={`/token/${transaction?.token1?.ticker}`}
                        onClick={(event) => event.stopPropagation()}
                        className="data-box"
                      >
                        <img
                          src={transaction.token1?.img}
                          // src={getCryptoIcon(transaction.token1)}
                          alt={`${transaction.token1} Icon`}
                          width={25}
                        />
                        {transaction.token1?.ticker}
                      </Link>
                    </div>
                    <div style={{ color: "#8B8CA7" }}>
                      {transaction.type === "Swap" ? "for" : "and"}
                    </div>
                    <div className="data-box">
                      <Link
                        to={`/token/${transaction?.token2?.ticker}`}
                        onClick={(event) => event.stopPropagation()}
                        className="data-box"
                      >
                        <img
                          src={transaction.token2?.img}
                          alt={`${transaction.token2} Icon`}
                          width={25}
                        />
                        {transaction.token2?.ticker}
                      </Link>
                    </div>
                    {/* <div>
                    <div
                      className="text-start"
                      style={{ fontSize: "12px", color: "gray" }}
                    >
                      {transaction.ticker}
                    </div>
                  </div> */}
                  </div>
                </td>
                <td
                  className="text-start"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                    fontWeight: "400",
                  }}
                >
                  ${formatNumber(transaction.usd || 0)}
                </td>
                <td
                  className="text-start"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <div className="token-data-box">
                    <span className="table-amount">
                      {formatValue(Number(transaction.amountToken1))}
                    </span>
                    <Link
                      to={`/token/${transaction?.token1?.ticker}`}
                      onClick={(event) => event.stopPropagation()}
                      className="token-data-box"
                    >
                      <img
                        src={transaction.token1?.img}
                        alt={`${transaction.token1} Icon`}
                        width={25}
                      />
                      {transaction.token1?.ticker}
                    </Link>
                  </div>
                </td>
                <td
                  className="text-start"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <div className="token-data-box">
                    <span className="table-amount">
                      {formatValue(Number(transaction.amountToken2))}
                    </span>
                    <Link
                      to={`/token/${transaction?.token2?.ticker}`}
                      onClick={(event) => event.stopPropagation()}
                      className="token-data-box"
                    >
                      <img
                        src={transaction.token2?.img}
                        alt={`${transaction.token2} Icon`}
                        width={25}
                      />
                      {transaction.token2?.ticker}
                    </Link>
                  </div>
                </td>
                <td
                  className="text-start"
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                    color: "#8B8CA7",
                  }}
                >
                  {transaction.accountWalletPublicAddress.slice(0, 4)}...
                  {transaction.accountWalletPublicAddress.slice(-4)}
                </td>
              </tr>
            ))
          )}
          <tr ref={loadMoreRef}>
            <td
              colspan="8"
              style={{
                backgroundColor: "transparent",
              }}
            >
              {inView &&
                currentPage > 1 &&
                currentPage <= transactionTableTotalPage &&
                transactionTableTotalPage && (
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <div className="loader"></div>
                  </div>
                )}
            </td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
};

export default TransactionTable;
