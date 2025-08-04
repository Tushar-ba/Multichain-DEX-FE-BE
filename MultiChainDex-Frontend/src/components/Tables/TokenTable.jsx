import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Table } from "reactstrap";
import { useInView } from "react-intersection-observer";
import { Sparklines, SparklinesLine } from "react-sparklines";

import {
  formatNumber,
  perValue,
  roundToFourNonZeroDecimalPlaces,
} from "../../helper/func";
import { GetTokenList, ResetTokenTable } from "../../store/actions";
import "./table.css";
import { useNavigate } from "react-router-dom";
import useUserContext from "../../Context/useUserContext";
import ImageComponent from "../ImageComponent";

function buildUrl(sortBy, timePeriod, search, currentPage) {
  const itemsPerPage = 10; // As per your API response

  // Default parameters
  let url = `?startIndex=${currentPage}&itemsPerPage=${itemsPerPage}&`;

  // Add timePeriod if provided
  if (timePeriod) {
    url += `timePeriod=${timePeriod}&`;
  }

  // Add sortBy if provided
  if (sortBy) {
    url += `type=${sortBy}&`;
  }

  if (search) {
    url += `search=${search}&`;
  }

  // Remove the last '&' if it exists
  return url.endsWith("&") ? url.slice(0, -1) : url;
}

const TokenTable = ({
  sortBy,
  timeRange,
  search,
  currentPage,
  setCurrentPage,
}) => {
  const { ref: loadMoreRef, inView } = useInView();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { Theme, isPriceEvent } = useUserContext();
  const { tokenListData, isTokenFetchLoading, TokenTotalPage } = useSelector(
    (state) => state.token
  );

  const filter = buildUrl(sortBy, timeRange, search, currentPage);
  useEffect(() => {
    dispatch(GetTokenList(filter));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, timeRange, search, isPriceEvent, currentPage]);
  useEffect(() => {
    if (inView) {
      if (currentPage < TokenTotalPage) {
        setCurrentPage(currentPage + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  useEffect(() => {
    if (isPriceEvent) {
      dispatch(GetTokenList(filter));
    } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPriceEvent]);

  useEffect(() => {
    return () => {
      dispatch(ResetTokenTable());
    };
  }, [dispatch]);

  return (
    <div className="mt-4 table-container">
      <Table className="w-100  " dark={Theme !== "light"} borderless responsive>
        <thead>
          <tr className="tableHead">
            <th
              className="text-center tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              #
            </th>
            <th
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
              className="text-start tableHead-text"
            >
              Token Name
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              Price
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              1 Hour Price
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              1 Day Price
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              FDV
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
                style={{ justifyContent: "start" }}
              >
                {/* <div
                  className="tableHead-sortArrow"
                  onClick={() =>
                    setSort({
                      field: "txnVolume",
                      type: !sort?.type,
                    })
                  }
                >
                  <img src={Theme === "dark" ? upW : upB} alt="arrowIcon" />
                  <img src={Theme === "dark" ? downW : downB} alt="arrowIcon" />
                </div> */}
                Volume
              </div>
            </th>
            <th
              className="text-start tableHead-text"
              style={{
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#23242F",
                padding: "16px",
              }}
            >
              Chart
            </th>
          </tr>
        </thead>
        <tbody>
          {tokenListData?.length > 0 ? (
            tokenListData?.map((item, index) => {
              const isTrendPositive =
                item.graphTokenPrices[item.graphTokenPrices.length - 1]
                  ?.price >= item.graphTokenPrices[0]?.price;
              return (
                <tr
                  key={index}
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/token/${item.ticker}`)}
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
                      padding: "16px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <ImageComponent src={item.img} name={item.ticker} />
                      {/* <img
                        src={item.img}
                        alt={`${item.ticker} Icon`}
                        width={25}
                      /> */}
                      <div>
                        <strong className="text-nowrap">
                          {item.name} {item.ticker}
                        </strong>
                        <div
                          className="text-start"
                          style={{ fontSize: "12px", color: "gray" }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td
                    className=" text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    $
                    {roundToFourNonZeroDecimalPlaces(
                      item?.price?.toString() || "0"
                    )}
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    {perValue(item?.oneHourPriceChangePercentage || 0)}
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    {perValue(item?.oneDayPriceChangePercentage || 0)}
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    ${formatNumber(item?.fdv || 0)}
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    ${formatNumber(item?.totalVolume || 0)}
                  </td>
                  <td
                    className="text-start"
                    style={{
                      backgroundColor:
                        Theme === "light" ? "transparent" : "#09080C",
                      padding: "16px",
                    }}
                  >
                    <Sparklines
                      data={item.graphTokenPrices.map((a) => a.price)}
                      width={100}
                      height={20}
                    >
                      <SparklinesLine
                        color={isTrendPositive ? "#53F3C3" : "#FF6370 "}
                      />
                    </Sparklines>
                  </td>
                </tr>
              );
            })
          ) : isTokenFetchLoading && currentPage === 1 ? (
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
          ) : (
            <tr>
              <td
                colspan="8"
                style={{
                  backgroundColor: "transparent",
                }}
              >
                <div className="box">No Token Found</div>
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
              {isTokenFetchLoading &&
                currentPage > 1 &&
                currentPage <= TokenTotalPage && (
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

export default TokenTable;
