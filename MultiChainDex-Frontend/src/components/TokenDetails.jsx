/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, ButtonGroup, Col, Row } from "reactstrap";
import TokenChart from "./Charts/TokenChart";
import {
  calculatePer,
  formatNumber,
  perValue,
  valueFormat,
} from "../helper/func";
import SwapModal from "./Model/SwapModel";
import useUserContext from "../Context/useUserContext";
import { BackIcon } from "../assets/Svgs";
import { useDispatch, useSelector } from "react-redux";
import {
  getTokenDetails,
  tokenChart,
  tokenDetailsStats,
} from "../store/actions";
import moment from "moment";
import { graphtabs, keyStats, tabs } from "../constant";

const TokenDetails = (props) => {
  const dispatch = useDispatch();
  const [hoverData, setHoverData] = useState(null);

  const {
    tokenDetailsData,
    isGetTokenChartLoading,
    TokenDetailsStats,
    TokenChartData,
  } = useSelector((state) => state.token);
  const { tokenId } = useParams();
  const { Theme, isPriceEvent } = useUserContext();
  const navigate = useNavigate();
  const [selected, setSelected] = useState("price");
  const [selectedGraphFilter, setSelectedGraphFilter] = useState("1m");
  const handleClick = (buttonIndex) => {
    setHoverData(null);
    setSelected(buttonIndex);
  };
  const handleGraphFilterClick = (buttonIndex) => {
    setSelectedGraphFilter(buttonIndex);
  };

  const url = `${tokenId}?timePeriod=${selectedGraphFilter}&filter=${selected}`;

  useEffect(() => {
    dispatch(getTokenDetails(tokenId));
    dispatch(tokenDetailsStats(tokenId));
  }, []);
  useEffect(() => {
    if (selectedGraphFilter && selected) {
      dispatch(tokenChart(url));
    }
  }, [selectedGraphFilter, selected]);

  useEffect(() => {
    if (isPriceEvent) {
      dispatch(getTokenDetails(url));
      dispatch(tokenDetailsStats(tokenId));
    }
  }, [isPriceEvent]);

  return (
    <div className="w-100 position-relative">
      {/* Header Section */}
      <div className="w-100 gap-4 d-flex flex-column">
        <div>
          <div className=" text-start">
            <span className="go-back" onClick={() => navigate(-1)}>
              <BackIcon color={Theme === "light" ? "black" : "white"} /> Go back
            </span>
          </div>
        </div>

        {/* Token Info Section */}
        <div className="token-box gap-3  d-flex flex-column">
          <div className="d-flex gap-2 align-items-center justify-content-start">
            <img
              style={{ marginTop: "2px" }}
              src={tokenDetailsData?.img}
              alt={tokenDetailsData?.ticker}
              width={20}
              height={20}
            />
            <div className="  token-details-tokenName">
              {tokenDetailsData?.name} {tokenDetailsData?.ticker}
            </div>
          </div>
          <div className="text-start ">
            <div style={{ fontSize: "24px", lineHeight: "36px" }}>
              ${" "}
              {TokenChartData?.y?.length > 0
                ? hoverData !== null
                  ? valueFormat(TokenChartData?.y[hoverData] || 0)
                  : valueFormat(
                      TokenChartData?.y[TokenChartData?.y?.length - 1] || 0
                    )
                : 0}
            </div>
          </div>
          <div className="mb-0 pb-0 d-flex gap-2">
            <div className="mb-0 pb-0">
              {hoverData !== null
                ? perValue(
                    calculatePer(
                      TokenChartData?.y[hoverData],
                      TokenChartData?.y[0]
                    )
                  )
                : perValue(
                    calculatePer(
                      TokenChartData?.y[TokenChartData?.y?.length - 1],
                      TokenChartData?.y[0]
                    )
                  )}
            </div>
            <div className="mb-0 pb-0 text-muted">
              {TokenChartData?.x?.length > 0
                ? hoverData !== null
                  ? moment(TokenChartData?.x[hoverData]).format(
                      "MMM DD, YYYY hh:mm"
                    )
                  : moment(
                      TokenChartData?.x[TokenChartData?.x?.length - 1]
                    ).format("MMM DD, YYYY hh:mm")
                : null}
            </div>
          </div>

          {/* Tabs Section */}
          <div className="d-flex justify-content-start w-100">
            <ButtonGroup
              style={{
                width: "263px",
                height: "32px",
                // height: "32px",
                backgroundColor: Theme === "light" ? "#F3F4F6" : "#3B3C4E",
                borderRadius: "1.4rem",
                padding: "2px",
              }}
            >
              {tabs.map((label, index) => (
                <Button
                  key={index}
                  className={`${
                    selected === label.value ? "rounded-pill" : "rounded"
                  } ${Theme === "light" ? "light-gray" : ""} col-4`}
                  outline
                  onClick={() => handleClick(label.value)}
                  style={{
                    backgroundColor:
                      selected === label.value ? " #C95454" : "transparent",
                    color: selected === label.value ? "#ffffff" : "inherit",
                    border: "none",
                    boxShadow: "none",
                    fontSize: "14px",
                    fontWeight: "600",
                    padding: "4px",
                  }}
                >
                  {label.name}
                </Button>
              ))}
            </ButtonGroup>
          </div>
        </div>
      </div>

      {/* Chart and Swap Section */}
      <div
        className="d-flex mt-1 w-100 justify-content-between  chart-view"
        style={{ alignItems: "flex-end", gap: "40px" }}
      >
        <div className="token-details-chart">
          <TokenChart
            setHoverData={setHoverData}
            height={450}
            loading={isGetTokenChartLoading}
            data={TokenChartData || []}
            selectedGraphFilter={selectedGraphFilter}
          />
          <div className="w-100 token-details-filters no-scrollbar">
            <div className="d-flex  justify-content-start w-100">
              <ButtonGroup
                style={{
                  // width: "403px",
                  // height: "48px",
                  backgroundColor: "transparent",

                  borderRadius: "4px",
                }}
              >
                {graphtabs.map((label, index) => (
                  <Button
                    key={index}
                    className=""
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
                      whiteSpace: "nowrap",
                      fontSize: "14px",
                    }}
                  >
                    {label.name}
                  </Button>
                ))}
              </ButtonGroup>
            </div>
          </div>

          <div className="w-100 d-none flex-column justify-content-center align-items-center poolDetails-fixedButtton">
            <Link to={"/"}>
              <Button
                className={`w-50 swapButton h-auto ${
                  Theme === "dark" ? "" : "swapBtnLight"
                }`}

                // disabled={isLoading || !tokenOneAmount || !tokenTwoAmount}
              >
                Swap Tokens
              </Button>
            </Link>
          </div>
        </div>
        <div className=" d-flex flex-column justify-content-center align-items-center token-details-swap">
          <SwapModal props={{ ...props, tokenDetails: true }} />
        </div>
      </div>
      <div className=" mt-5 key-stats">
        <h5
          className={`text-start ${
            Theme === "light" ? "text-dark" : "text-light"
          }`}
          style={{ fontWeight: "600", fontFamily: "24px" }}
        >
          Key Stats
        </h5>
        <Row className="mt-1 justify-conter-start" style={{ color: "#FFF" }}>
          {keyStats?.map((stat, index) => (
            <Col key={index} xs="2" sm="3" md="2" lg="3" className=" ">
              <div
                style={{
                  backgroundColor: "transparent",
                  padding: "16px 0px",
                  borderRadius: "8px",
                  margin: "0",
                  textAlign: "left",
                }}
                className={`text-start ${
                  Theme === "light" ? "text-dark" : "text-light"
                }`}
              >
                <h6
                  style={{
                    marginBottom: "6px",
                    fontSize: "14px",
                    textAlign: "left",
                    fontWeight: "400",
                    fontFamily: "14px",
                  }}
                >
                  {stat.label}
                </h6>
                <p
                  style={{
                    margin: 0,
                    fontSize: "12px",
                    textAlign: "left",
                    color: "#637592",
                    fontWeight: "400",
                    fontFamily: "14px",
                  }}
                >
                  {stat.symbol}{" "}
                  {stat.symbol
                    ? formatNumber(TokenDetailsStats?.[stat.value])
                    : TokenDetailsStats?.[stat.value]}
                </p>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
};

export default TokenDetails;
