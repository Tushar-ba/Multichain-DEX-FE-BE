/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useMemo, useState } from "react";
import Chart from "react-apexcharts";
import "./chart.css";
import { useDispatch, useSelector } from "react-redux";
import {
  getPayfundGraphData,
  getPayfundGraphTVData,
} from "../../store/actions";
import { Button, ButtonGroup } from "reactstrap";
import useUserContext from "../../Context/useUserContext";
import PulseLoader from "../Loader/PulseLoader";
import { barOptions, lineoptions } from "./option";

const TVLChart = () => {
  const [time, setTime] = useState("d");
  const { Theme, isPriceEvent } = useUserContext();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getPayfundGraphTVData(time));
  }, [time]);
  useEffect(() => {
    dispatch(getPayfundGraphData());
    // Function to add dynamic classes to x-axis labels
    const addDynamicClasses = () => {
      const labels = document.querySelectorAll(".apexcharts-xaxis-label");
      labels.forEach((label) => {
        const text = label.textContent;
        if (!text.includes("Jan")) {
          //   label.classList.add("displayNone");
        }
      });
    };

    // Add classes when the chart is fully loaded
    setTimeout(() => {
      addDynamicClasses();
    }, 100); // Adjust the timeout if necessary
  }, []);

  useEffect(() => {
    if (isPriceEvent) {
      dispatch(getPayfundGraphData());
      dispatch(getPayfundGraphTVData(time));
    }
  }, [isPriceEvent]);

  const { isLoading, payfundGraphData, payfundGraphTVData } = useSelector(
    (state) => state.dashboard
  );

  const newLineOption = {
    ...lineoptions,
    xaxis: {
      ...lineoptions.xaxis,
      categories: payfundGraphData?.map((item) => item?.date),
    },
  };

  const newBarOption = {
    ...barOptions,
    xaxis: {
      ...barOptions.xaxis,
      categories: payfundGraphTVData?.map((item) => item?.date),
    },
  };
  const barSeries = useMemo(() => {
    return [
      {
        color: "#C95454",
        name: "Total volume",
        data:
          payfundGraphTVData?.map((item) => item?.totalTradeVolume || 0) || [],
      },
    ];
  }, [payfundGraphTVData]);
  const lineSeries = useMemo(() => {
    return [
      {
        color: "#C95454",
        name: "TVL",
        data:
          payfundGraphData?.map((item) => item?.totalValueLocked || 0) || [],
      },
    ];
  }, [payfundGraphData]);

  if (isLoading) {
    return (
      <div className="loader-box">
        <PulseLoader />{" "}
      </div>
    );
  }

  // const chartWidht = window.innerWidth >=
  return (
    <>
      <div style={{ margin: "auto" }} className="m-auto chart-box">
        <div className="details-box space-between"></div>
      </div>
      <div className="d-flex justify-content-between chart-main">
        <div className="chart-wrapper">
          <div
            className={`${
              Theme === "light" ? "antd-light " : ""
            } text-start chartHeader`}
          >
            PayFunds Total Value Locked (in USD)
          </div>

          <Chart
            options={newLineOption}
            type="area"
            series={lineSeries}
            height={250}
          />
        </div>
        <div className="chart-wrapper">
          <div className="d-flex justify-content-between gap-4">
            <div
              className={`${
                Theme === "light" ? "antd-light " : ""
              } text-start chartHeader`}
            >
              PayFunds Trade Volume (in USD)
            </div>
            <div className="justify-content-flex-end">
              <span className="">
                <ButtonGroup
                  size="sm"
                  style={{
                    border: "none",
                    borderRadius: "12px",
                    gap: "2px",
                    padding: "1px",
                    backgroundColor: Theme === "dark" ? "#3B3C4E" : "#F3F4F6",
                  }}
                >
                  <Button
                    onClick={() => setTime("d")}
                    style={{
                      backgroundColor:
                        time === "d"
                          ? "#ffff"
                          : Theme === "dark"
                          ? "#3B3C4E"
                          : "#F3F4F6",
                      color: time === "d" ? "#C95454" : "inherit",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "14px",
                      fontWeight: "600",
                      padding: "4px 12px",
                    }}
                  >
                    D
                  </Button>
                  <Button
                    onClick={() => setTime("w")}
                    style={{
                      backgroundColor:
                        time === "w"
                          ? "#ffff"
                          : Theme === "dark"
                          ? "#3B3C4E"
                          : "#F3F4F6",
                      color: time === "w" ? "#C95454" : "inherit",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "14px",
                      fontWeight: "600",
                      padding: "4px 12px",
                    }}
                  >
                    W
                  </Button>
                  <Button
                    onClick={() => setTime("m")}
                    style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      backgroundColor:
                        time === "m"
                          ? "#ffff"
                          : Theme === "dark"
                          ? "#3B3C4E"
                          : "#F3F4F6",
                      color: time === "m" ? "#C95454" : "inherit",
                      borderRadius: "12px",
                      border: "none",
                      padding: "4px 12px",
                    }}
                  >
                    M
                  </Button>
                </ButtonGroup>
              </span>
            </div>
          </div>

          <Chart
            options={newBarOption}
            type="bar"
            series={barSeries}
            height={250}
          />
        </div>
      </div>
    </>
  );
};

export default TVLChart;
