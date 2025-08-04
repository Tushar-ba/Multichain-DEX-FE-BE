import React, { useEffect, useState } from "react";

import { Table } from "reactstrap";

import "./table.css";
import useUserContext from "../../Context/useUserContext";
import { useNavigate } from "react-router-dom";

import downW from "../../assets/images/downWhite.svg";
import downB from "../../assets/images/downblack.svg";
import upB from "../../assets/images/upBlack.svg";
import upW from "../../assets/images/upWhite.svg";
import {
  GetPoolList,
  ResetPoolTable,
  ResetPoolTransactionTable,
} from "../../store/actions/Token/Token";
import { useDispatch, useSelector } from "react-redux";
import {
  formatNumber,
  roundToFourNonZeroDecimalPlaces,
} from "../../helper/func";
import ImageComponent from "../ImageComponent";
import { useInView } from "react-intersection-observer";

const PoolTable = ({ search, currentPage, setCurrentPage }) => {
  const generateUrl = (params) => {
    const {
      startIndex = 1,
      itemsPerPage = 10,
      search = "",
      sortBy = "createdAt",
      sortValue = "1",
    } = params;

    const queryParams = new URLSearchParams();

    if (search) queryParams.append("search", search);
    if (sortBy) queryParams.append("sortBy", sortBy);
    if (sortValue) queryParams.append("sortValue", sortValue);
    queryParams.append("startIndex", startIndex);
    queryParams.append("itemsPerPage", itemsPerPage);

    return `?${queryParams.toString()}`;
  };
  const { Theme, isPriceEvent } = useUserContext();
  const { ref: loadMoreRef, inView } = useInView();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { poolData, poolTableTotalPage, isPoolDataFetching } = useSelector(
    (state) => state.token
  );
  const [sort, setSort] = useState({
    field: "createdAt",
    type: true,
  });
  const url = generateUrl({
    sortBy: sort?.field,
    sortValue: sort?.type ? "1" : "-1",
    startIndex: currentPage,
    search: search,
  });
  useEffect(() => {
    if (search) {
      dispatch(GetPoolList(url));
    } else {
      dispatch(GetPoolList(url));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, sort, currentPage]);

  useEffect(() => {
    if (inView) {
      if (currentPage < poolTableTotalPage) {
        setCurrentPage(currentPage + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  useEffect(() => {
    if (isPriceEvent) {
      dispatch(GetPoolList(url));
    } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPriceEvent]);
  useEffect(() => {
    return () => {
      dispatch(ResetPoolTable());
    };
  }, [dispatch]);
  return (
    <div className="mt-4 table-container">
      <Table className="w-100" dark={Theme !== "light"} borderless responsive>
        <thead className="text-nowrap">
          <tr className="tableHead">
            <th
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              #
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
                width: "320px",
              }}
            >
              Name
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              <div className="tableHead-sort">
                All TVL
                <div
                  className="tableHead-sortArrow"
                  onClick={() => {
                    dispatch(ResetPoolTable());
                    setCurrentPage(1);
                    setSort({
                      field: "tvl",
                      type: !sort?.type,
                    });
                  }}
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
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
                Volume (24h)
                <div
                  className="tableHead-sortArrow"
                  onClick={() => {
                    dispatch(ResetPoolTable());
                    setCurrentPage(1);
                    setSort({
                      field: "oneDayVolume",
                      type: !sort?.type,
                    });
                  }}
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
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
                Volume (1w)
                <div
                  className="tableHead-sortArrow"
                  onClick={() => {
                    dispatch(ResetPoolTable());
                    setCurrentPage(1);
                    setSort({
                      field: "oneWeekVolume",
                      type: !sort?.type,
                    });
                  }}
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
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
                Transactions (24h)
                <div
                  className="tableHead-sortArrow"
                  onClick={() => {
                    dispatch(ResetPoolTable());
                    setCurrentPage(1);
                    setSort({
                      field: "oneDayTransactionCount",
                      type: !sort?.type,
                    });
                  }}
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
              </div>
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              <div
                className="tableHead-sort"
                onClick={() => {
                  dispatch(ResetPoolTable());
                  setCurrentPage(1);
                  setSort({
                    field: "apr",
                    type: !sort?.type,
                  });
                }}
              >
                APR
                <div className="tableHead-sortArrow">
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          {isPoolDataFetching && currentPage === 1 ? (
            <tr>
              <td
                colspan="8"
                style={{
                  backgroundColor: "transparent",
                }}
              >
                <div className="box">
                  <div className="loader"></div>
                </div>
              </td>
            </tr>
          ) : poolData.length > 0 ? (
            poolData.map(
              (
                {
                  _id,
                  token1,
                  token2,
                  tvl,
                  poolName,
                  apr,
                  oneDayTransactionCount,
                  oneWeekVolume,
                  oneDayVolume,
                },
                index
              ) => (
                <tr
                  key={_id}
                  style={{
                    backgroundColor:
                      Theme === "light" ? "transparent" : "#09080C",
                    padding: "16px",
                  }}
                >
                  <td
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    {index + 1}
                  </td>
                  <td
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      cursor: "pointer",
                      padding: "16px",
                    }}
                    onClick={() => {
                      dispatch(ResetPoolTransactionTable());
                      navigate(`/pool/${_id}`);
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        width: "fit-content",
                        alignItems: "end",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <ImageComponent
                          src={token1?.img}
                          alt={`${token1?.name} Icon`}
                          width={25}
                        />
                        <ImageComponent
                          src={token2?.img}
                          alt={`${token1?.name} Icon`}
                          width={25}
                        />
                        <strong className="text-nowrap">{poolName}</strong>
                        <div
                          className="percentage"
                          style={{
                            background: Theme === "dark" ? "" : "#F3F4F6",
                          }}
                        >
                          0.3%
                        </div>
                      </div>
                    </div>
                  </td>
                  <td
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    <p className="mb-0 text-start">
                      $ {formatNumber(tvl || 0)}
                    </p>
                  </td>
                  <td
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    <p className="mb-0 text-start">
                      ${formatNumber(oneDayVolume || 0)?.toLocaleString()}
                    </p>
                  </td>
                  <td
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    <p className="mb-0 text-start">
                      ${formatNumber(oneWeekVolume || 0)?.toLocaleString()}
                    </p>
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    {oneDayTransactionCount || 0}
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    {roundToFourNonZeroDecimalPlaces(apr.toString())}%
                  </td>
                </tr>
              )
            )
          ) : (
            <tr>
              <td
                colspan="7"
                style={{
                  backgroundColor: "transparent",
                }}
              >
                <div className="box">No data</div>
              </td>
            </tr>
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
                currentPage <= poolTableTotalPage &&
                isPoolDataFetching && (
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

export default PoolTable;
