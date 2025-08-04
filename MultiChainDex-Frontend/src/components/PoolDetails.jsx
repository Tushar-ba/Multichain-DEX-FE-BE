/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, ButtonGroup } from "reactstrap";
import {
  calculatePer,
  formatAddress,
  formatDateWithTime,
  formatNumber,
  perValue,
  roundToFourNonZeroDecimalPlaces,
  valueFormat,
} from "../helper/func";
import useUserContext from "../Context/useUserContext";
import PoolTransactionTable from "./Tables/PoolTxns";
import { BackIcon } from "../assets/Svgs";
import { getPoolView, PoolDetailsStats } from "../store/actions";
import { useDispatch, useSelector } from "react-redux";

import PoolChart from "./Charts/PoolChart";

const PoolDetails = (props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [hoverData, setHoverData] = useState(null);

  const { Theme, isPriceEvent } = useUserContext();
  const [selected, setSelected] = useState("price");
  const [selectedGraphFilter, setSelectedGraphFilter] = useState("1m");
  const { poolId } = useParams();
  const { poolViewData, PoolDetailsStatsData, isgetPoolViewLoading } =
    useSelector((state) => state.token);
  const handleClick = (buttonIndex) => {
    setSelected(buttonIndex);
  };
  const handleGraphFilterClick = (buttonIndex) => {
    setSelectedGraphFilter(buttonIndex);
  };

  const tabs = [
    { name: "Price", value: "price" },
    { name: "Volume", value: "volume" },
    { name: "TVL", value: "TVL" },
  ];
  const graphtabs = [
    { name: "1 day", value: "1d" },
    { name: "1 week", value: "1w" },
    { name: "1 month", value: "1m" },
    { name: "6 month", value: "6m" },
    { name: "Year to date", value: "YTD" },
    { name: "1 year", value: "1y" },
    { name: "5 year", value: "5y" },
    { name: "All time", value: "all" },
  ];

  const url = `${poolId}?timePeriod=${selectedGraphFilter}&filter=${selected}`;
  useEffect(() => {
    if (selectedGraphFilter && selected) {
      dispatch(getPoolView(url));
    }
  }, [selectedGraphFilter, selected]);

  useEffect(() => {
    dispatch(PoolDetailsStats(poolId));
  }, []);

  useEffect(() => {
    if (isPriceEvent) {
      dispatch(PoolDetailsStats(poolId));
      dispatch(getPoolView(url));
    }
  }, [isPriceEvent]);
  return (
    <div className="w-100 position-relative ">
      <div className="w-100 gap-3 d-flex flex-column">
        <div>
          <div className=" text-start chart-view-GoBack">
            <span className=" go-back" onClick={() => navigate(-1)}>
              <BackIcon color={Theme === "light" ? "black" : "white"} /> Go back
            </span>
          </div>
        </div>

        {/* Token Info Section */}
        <div className="poolBox  d-flex flex-column gap-2">
          <div className="d-flex justify-content-start align-items-center gap-4">
            <div style={{ position: "relative" }}>
              <img
                style={{ position: "relative", zIndex: 1 }}
                src={PoolDetailsStatsData?.token1?.img || PoolDetailsStatsData?.token1?.image}
                alt={PoolDetailsStatsData?.token1?.ticker}
                width={20.26}
                height={22}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/default-token.png';
                }}
              />
              <img
                style={{
                  marginTop: "2px",
                  position: "absolute",
                  top: 0,
                  left: "80%",
                  zIndex: 0,
                }}
                src={PoolDetailsStatsData?.token2?.img || PoolDetailsStatsData?.token2?.image}
                alt={PoolDetailsStatsData?.token2?.ticker}
                width={20.26}
                height={22}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/default-token.png';
                }}
              />
            </div>
            <div className="" style={{ zIndex: 2 }}>
              {PoolDetailsStatsData?.poolName}
            </div>
          </div>
          <div
            className="text-start w-100   d-flex  flex-wrap"
            style={{
              columnGap: "60px",
              rowGap: "8px",
              alignItems: selected === "price" ? "center" : "flex-start",
            }}
          >
            {selected === "price" ? (
              <>
                <div style={{ fontSize: "24px", lineHeight: "36px" }}>
                  1 {poolViewData?.token1?.ticker}={" "}
                  {hoverData !== null
                    ? valueFormat(poolViewData?.graphData?.y?.[hoverData] || 0)
                    : valueFormat(
                        poolViewData?.graphData?.y?.[
                          poolViewData?.graphData?.y?.length - 1
                        ] || 0
                      )}{" "}
                  {poolViewData?.token2?.ticker}{" "}
                  <span className="text-muted">
                    ($
                    {roundToFourNonZeroDecimalPlaces(
                      poolViewData?.token1?.price?.toString() || "0"
                    )}
                    )
                  </span>
                </div>
              </>
            ) : (
              <div className="pool-d-vol-num">
                ${" "}
                {hoverData !== null
                  ? formatNumber(poolViewData?.graphData?.y?.[hoverData])
                  : formatNumber(
                      poolViewData?.graphData?.y?.[
                        poolViewData?.graphData?.y?.length - 1
                      ] || 0
                    )}{" "}
                <span className="text-muted">
                  {poolViewData?.graphData?.x?.length > 0 && hoverData !== null
                    ? formatDateWithTime(
                        poolViewData?.graphData?.x?.[hoverData]
                      )
                    : poolViewData?.graphData?.x?.[0] &&
                      formatDateWithTime(
                        poolViewData?.graphData?.x?.[
                          poolViewData?.graphData?.x?.length - 1
                        ]
                      )}
                </span>
              </div>
            )}

            <div className="d-flex gap-3">
              <div className="d-flex gap-2">
                APR
                <div className="text-muted">
                  {roundToFourNonZeroDecimalPlaces(
                    poolViewData?.apr.toString() || "0"
                  )}
                  %
                </div>
              </div>
              <div className="d-flex gap-2">
                Fee
                <div className="text-muted">0.3%</div>
              </div>
              <div className="d-flex gap-2">
                {poolViewData?.token1?.ticker ||
                  PoolDetailsStatsData?.token1.ticker ||
                  "Token2"}

                <div className="text-muted">
                  {formatAddress(
                    poolViewData?.token1?.address ||
                      PoolDetailsStatsData?.token1.address
                  )}
                </div>
              </div>

              <div className="d-flex gap-2">
                {poolViewData?.token2?.ticker ||
                  PoolDetailsStatsData?.token2?.ticker ||
                  "Token1"}
                <div className="text-muted">
                  {formatAddress(
                    poolViewData?.token2?.address ||
                      PoolDetailsStatsData?.token2?.address
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className="d-flex  mt-2 w-100 gap-5 justify-content-between chart-view"
        style={{ alignItems: "flex-start" }} // Align items to the top
      >
        <div className="col-8 chart-view-child1">
          {/* Header Section */}

          <div className="d-flex gap-1 justify-content-start flex-column w-100">
            {selected === "price" && (
              <div
                className="d-flex gap-8"
                style={{
                  fontSize: "14px",
                  color: "#637592",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span
                  style={{
                    color: "#FF6370",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {hoverData !== null
                    ? perValue(
                        calculatePer(
                          poolViewData?.graphData?.y?.[hoverData],
                          poolViewData?.graphData?.y?.[0]
                        )
                      )
                    : perValue(
                        calculatePer(
                          poolViewData?.graphData?.y?.[
                            poolViewData?.graphData?.y?.length - 1
                          ],
                          poolViewData?.graphData?.y?.[0]
                        )
                      )}
                </span>
                <span>
                  {poolViewData?.graphData?.x?.length > 0 && (
                    <>
                      {hoverData !== null
                        ? formatDateWithTime(
                            poolViewData?.graphData?.x?.[hoverData]
                          )
                        : formatDateWithTime(
                            poolViewData?.graphData?.x?.[
                              poolViewData?.graphData?.x?.length - 1
                            ]
                          )}{" "}
                    </>
                  )}
                </span>
              </div>
            )}

            <ButtonGroup
              style={{
                width: "263px",
                height: "32px",
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#3B3C4E",
                borderRadius: "1.4rem",
                // padding: "2px",
              }}
            >
              {tabs.map((label, index) => (
                <Button
                  key={index}
                  className={`${
                    selected === label.value ? "rounded-pill" : "rounded"
                  } ${Theme === "light" ? "light-gray" : ""}`}
                  outline
                  onClick={() => {
                    setHoverData(null);
                    handleClick(label.value);
                  }}
                  style={{
                    backgroundColor:
                      selected === label.value ? "#C95454" : "transparent",
                    color: selected === label.value ? "#ffffff" : "inherit",
                    border: "none",
                    boxShadow: "none",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  {label.name}
                </Button>
              ))}
            </ButtonGroup>
          </div>
          {/* Chart and Swap Section */}
          <div
            className="d-flex mt-1 w-100 justify-content-between  chart-view"
            style={{ alignItems: "flex-start" }} // Align items to the top
          >
            <div className="w-100">
              <PoolChart
                type={selected}
                data={poolViewData?.graphData || []}
                selectedGraphFilter={selectedGraphFilter}
                setHoverData={setHoverData}
                loading={isgetPoolViewLoading}
              />
            </div>
          </div>
          <div className="w-100">
            <div className="d-flex justify-content-start align-content-center w-100 chart-view-label">
              <ButtonGroup
                style={{
                  backgroundColor: "transparent",
                  borderRadius: "4px",
                }}
              >
                {graphtabs.map((label, index) => (
                  <Button
                    key={index}
                    className="d-flex flex-column  align-contet-center chart-view-label-text"
                    outline
                    onClick={() => handleGraphFilterClick(label.value)}
                    style={{
                      backgroundColor:
                        selectedGraphFilter === label.value
                          ? Theme === "light"
                            ? "#F3F4F6"
                            : "#111318"
                          : "transparent",
                      color: "inherit",

                      border: "none",
                      boxShadow: "none",
                      borderRadius: "4px",
                      padding: "8px 16px",
                    }}
                  >
                    {label.name}
                  </Button>
                ))}
              </ButtonGroup>
            </div>
          </div>
          <div
            className="mt-1 w-100 chart-view tx-table"
            style={{ alignItems: "flex-start" }} // Align items to the top
          >
            <PoolTransactionTable />
          </div>
        </div>
        <div className="col-4 gap-3 h-100 d-flex flex-column justify-content-center align-items-center  chart-view-child2">
          <div className="w-100 d-flex flex-column justify-content-center align-items-center chart-view-child2-top">
            <Button
              className={`w-100 swapButton h-auto chart-view-child2-button swapBtnLight
             `}
              onClick={() => navigate("/addLiquidity")}
              // disabled={isLoading || !tokenOneAmount || !tokenTwoAmount}
            >
              Add Liquidity
            </Button>
          </div>
          <div className="w-100 d-flex gap-2  justify-content-center chart-view-child2-bottom">
            <div className="mt-3 text-start pools-sideCard1 ">
              <div className="">Pool Liquidity</div>
              <div className="d-flex flex-column gap-4">
                <div className="text-muted " style={{ fontSize: "14px" }}>
                  Tokens
                </div>

                <div className="d-flex flex-column flex-wrap">
                  <div className="d-flex justify-content-between gap-2 w-100">
                    <div className="d-flex gap-1 ">
                      <img
                        src={PoolDetailsStatsData?.token1?.img}
                        alt={PoolDetailsStatsData?.token1?.ticker}
                        width={20.26}
                        height={22}
                      />
                      {PoolDetailsStatsData?.token1.ticker}
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                      {Number(
                        PoolDetailsStatsData?.totalAmountToken1 || 0
                      ).toFixed(3)}
                      <span className="text-muted">
                        $
                        {formatNumber(
                          PoolDetailsStatsData?.totalAmountToken1 *
                            PoolDetailsStatsData?.token1?.price || 0
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-between gap-2 w-100">
                  <div className="d-flex gap-1 ">
                    <img
                      src={PoolDetailsStatsData?.token2.img}
                      alt={PoolDetailsStatsData?.token2?.ticker}
                      width={20.26}
                      height={22}
                    />{" "}
                    {PoolDetailsStatsData?.token2.ticker}
                  </div>
                  <div className="d-flex gap-2 flex-wrap">
                    {Number(
                      PoolDetailsStatsData?.totalAmountToken2 || 0
                    ).toFixed(3)}
                    <span className="text-muted">
                      $
                      {formatNumber(
                        PoolDetailsStatsData?.totalAmountToken2 *
                          PoolDetailsStatsData?.token2?.price || 0
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 text-start pools-sideCard2">
              <div className="">Statistics</div>
              <div className="pools-sideCard2-child">
                <div className="wrap">
                  <div style={{ fontSize: "14px" }} className="text-muted ">
                    TVL
                  </div>
                  <div
                    style={{ fontSize: "", flexWrap: "wrap" }}
                    className="d-flex"
                  >
                    <div className="">
                      ${formatNumber(PoolDetailsStatsData?.totalTvl || 0)}
                    </div>
                    <div className="ms-2">
                      <span>
                        {" "}
                        {perValue(
                          calculatePer(
                            PoolDetailsStatsData?.totalTvl || 0,
                            PoolDetailsStatsData?.yesterdayTVL || 0
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="wrap">
                  <div style={{ fontSize: "14px" }} className="text-muted ">
                    Volume (24hr)
                  </div>
                  <div style={{ fontSize: "" }} className="d-flex">
                    <div className="">
                      {" "}
                      ${formatNumber(PoolDetailsStatsData?.volume24h || 0)}
                    </div>
                    <div className="ms-2">
                      <span>
                        {perValue(
                          calculatePer(
                            PoolDetailsStatsData?.volume24h || 0,
                            PoolDetailsStatsData?.volumeYesterday || 0
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="wrap">
                  <div style={{ fontSize: "14px" }} className="text-muted ">
                    Fees (24hr)
                  </div>
                  <div style={{ fontSize: "" }} className="d-flex">
                    <div className="">
                      ${formatNumber(PoolDetailsStatsData?.fees24h || 0)}
                    </div>
                    <div className="ms-2">
                      <span>
                        {" "}
                        {perValue(
                          calculatePer(
                            PoolDetailsStatsData?.fees24h || 0,
                            PoolDetailsStatsData?.feesYesterday || 0
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="wrap">
                  <div style={{ fontSize: "14px" }} className="text-muted ">
                    Transactions (24hr)
                  </div>
                  <div style={{ fontSize: "" }} className="d-flex">
                    <div className="">
                      {formatNumber(PoolDetailsStatsData?.transactions24h || 0)}
                    </div>
                    <div className="ms-2">
                      <span></span>
                      <span>
                        {perValue(
                          calculatePer(
                            PoolDetailsStatsData?.transactions24h || 0,
                            PoolDetailsStatsData?.transactionsYesterDay || 0
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* <SwapModal props={props} /> */}
          </div>

          <div
            className="mt-1 w-100 chart-view tx-bottom-table"
            style={{ alignItems: "flex-start" }} // Align items to the top
          >
            <PoolTransactionTable />
          </div>
        </div>
      </div>
      <div className="w-100 d-none flex-column justify-content-center align-items-center poolDetails-fixedButtton">
        <Button
          className={`w-50 swapButton h-auto ${
            Theme === "dark" ? "" : "swapBtnLight"
          }`}
          onClick={() => navigate("/addLiquidity")}
        >
          Add Liquidity
        </Button>
      </div>
    </div>
  );
};

export default PoolDetails;
