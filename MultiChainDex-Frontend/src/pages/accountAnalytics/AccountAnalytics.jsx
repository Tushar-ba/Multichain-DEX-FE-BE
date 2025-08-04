/* eslint-disable react-hooks/exhaustive-deps */
import Chart from "react-apexcharts";
import React, { useEffect, useMemo, useState } from "react";
import { Button, ButtonGroup } from "reactstrap";
import { Dropdown, Space } from "antd";
import { analyticsData, lineOptions, pieOptions } from "./static";
import useUserContext from "../../Context/useUserContext";
import dropdownW from "../../assets/images/downWhite.svg";
import dropdownB from "../../assets/images/downblack.svg";
import {
  dashboardStats,
  getPoolAlocationData,
  getSwapGraphData,
} from "../../store/actions/dashboard/dashboard";
import { useDispatch, useSelector } from "react-redux";
import { liquiTxnStat } from "../../store/actions";
import {
  formatNumber,
  roundToFourNonZeroDecimalPlaces,
} from "../../helper/func";
const GraphtimeRange = [
  { label: "All time", key: "all" },
  { label: "Weekly", key: "w" },
  { label: "Monthly", key: "m" },
  { label: "Yearly", key: "y" },
];

const AccountAnalytics = () => {
  const {
    dashboardData,
    swapGraphData,
    poolAlocationData,
    ispoolAlocationLoading,
    isLoading,
  } = useSelector((state) => state.dashboard);
  const [open, setOpen] = useState(null);

  const { liquiTxnsList } = useSelector((state) => state.liquidity);
  const dispatch = useDispatch();
  const { Theme } = useUserContext();
  const [tradingPair, setTradingPair] = useState(null);
  const [selected, setSelected] = useState("all");
  const [timeRange, setTimeRange] = useState("all");

  const handleClick = (buttonIndex) => {
    setSelected(buttonIndex);
  };
  const handleGetSwapGraphData = (id) => {
    if (id) {
      const url = `${id}?timePeriod=${selected}`;
      dispatch(getSwapGraphData(url));
    }
  };

  const timeRangeMenu = {
    items: [
      { label: "All time", key: "all" },
      { label: "1D ", key: "1d" },
      { label: "1W ", key: "1w" },
      { label: "1M ", key: "1m" },
      { label: "1Y ", key: "1y" },
    ],
    onClick: (e) => setTimeRange(e.key),
  };
  const tradingPairsMenu = {
    items: liquiTxnsList.length
      ? liquiTxnsList?.map((item) => ({
          label: `${item?.pool_id?.poolName}`,
          key: item?._id,
          token1: item?.token1?.ticker,
          token2: item?.token2?.ticker,
        }))
      : [],
    onClick: (e) => {
      handleGetSwapGraphData(e.key);
      setTradingPair(e.key);
    },
  };

  useEffect(() => {
    if (!liquiTxnsList.length > 0) {
      dispatch(liquiTxnStat());
    }

    if (timeRange) {
      const link = timeRange ? `?timePeriod=${timeRange}` : "";
      dispatch(dashboardStats(link));
    }
  }, [timeRange]);

  useEffect(() => {
    if (liquiTxnsList) {
      setTradingPair(liquiTxnsList[0]?.pool_id._id);
      handleGetSwapGraphData(liquiTxnsList[0]?.pool_id._id);
    }
  }, [liquiTxnsList]);

  useEffect(() => {
    if (selected) {
      handleGetSwapGraphData(tradingPair);
    }
  }, [selected]);

  useEffect(() => {
    dispatch(getPoolAlocationData());
  }, []);
  const lineSeries = useMemo(() => {
    return {
      options: {
        ...lineOptions,
        noData: {
          text: isLoading ? "Fetching Data" : "No data",
          ...lineOptions.noData,
        },
      },
      series: [
        {
          name: swapGraphData?.[0]?.token1.ticker || "",
          data:
            swapGraphData?.map((item) => ({
              x: item.date,
              y: item.totalAmountToken1.toString(),
            })) || [],
        },
        {
          name: swapGraphData?.[0]?.token2.ticker || "",
          data:
            swapGraphData?.map((item) => ({
              x: item.date,
              y: item.totalAmountToken2.toString(),
            })) || [],
        },
      ],
    };
  }, [swapGraphData, isLoading]);

  const poolSeries = useMemo(() => {
    return {
      options: {
        ...pieOptions,
        noData: {
          text: ispoolAlocationLoading ? "Fetching Data" : "No data",
          ...pieOptions.noData,
        },
        labels: poolAlocationData
          ? poolAlocationData?.map((item) => item.poolName)
          : [],
      },
      series: poolAlocationData
        ? poolAlocationData?.map((item) => Number(item?.totalPool || 0))
        : [],
    };
  }, [poolAlocationData, ispoolAlocationLoading]);
  const generateCSV = () => {
    // Token Graph Data: Combine token1 and token2 graphs based on timestamp (x)
    const tokenGraphData = swapGraphData?.map((item) => {
      return {
        date: item.date,
        [item.token2.ticker]: item.totalAmountToken2 || 0,
        [item.token1.ticker]: item.totalAmountToken1 || 0,
      };
    });

    // Pool Data: Directly use the pool data
    const poolData = poolAlocationData.map((pool) => ({
      poolName: pool.poolName,
      totalPool: pool.totalPool || 0,
    }));

    const aggregatedData = [
      {
        "Wallet Total Value Locked ($)":
          dashboardData?.walletTotalValueLocked || 0,
        "Total Swaps": dashboardData?.totalNumberOfSwaps || 0,
        "Total Swap Volume ($)": dashboardData?.totalSwapValue || 0,
        "Total Fees Paid ($)": dashboardData?.totalFeePaid || 0,
        "Number of Pools Positioned":
          dashboardData?.numberOfPoolsPositioned || 0,
        "Total Transactions ": dashboardData?.totalNumberOfTransactions || 0,
      },
    ];

    // Combine all data into a single array of objects
    const combinedData = [
      { table: "stats Data", data: aggregatedData },
      { table: "Liquidity Pool Allocation Data", data: poolData },
      { table: "Swap Graph Data", data: tokenGraphData },
    ];

    // Convert each table's data to CSV format and combine into one CSV
    let csvContent = "";

    // Iterate through each table and convert the data to CSV format
    combinedData.forEach((section) => {
      // Add table name as a comment
      csvContent += `# ${section.table}\n`;

      // Get the headers (keys of the first data object)
      const headers = Object.keys(section.data[0]);
      csvContent += headers.join(",") + "\n";

      // Add each row
      section.data.forEach((row) => {
        const rowData = headers.map((header) =>
          row[header] !== undefined ? row[header] : ""
        );
        csvContent += rowData.join(",") + "\n";
      });

      csvContent += "\n"; // Add an empty line after each table's data
    });

    // Create a Blob from the CSV content
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    // Create a link element to trigger the download
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "combined_data.csv";
    link.click();
  };

  return (
    <div className="analytics-container">
      <div className="analytics-content">
        <h2 className="analytics-title">Account Analytics</h2>
        <Dropdown
          menu={timeRangeMenu}
          overlayClassName={`${Theme === "dark" ? "antd-dark" : "antd-light"}`}
          trigger={["click"]}
        >
          <div
            className="explore-filterDropdown"
            onClick={(e) => e.preventDefault()}
          >
            <Space>
              {timeRangeMenu.items.find((item) => item.key === timeRange).label}
              <img alt="" src={Theme === "dark" ? dropdownW : dropdownB} />
            </Space>
          </div>
        </Dropdown>
        <div className="analytics-grid">
          {analyticsData.map((item, index) => (
            <div
              className={` ${
                Theme === "dark" ? "analytics-card" : "analytics-cardLight"
              }`}
              key={index}
            >
              <div className="card-title">{item.title}</div>
              <div className="card-value">
                {item?.symbol}{" "}
                {item?.symbol
                  ? formatNumber(dashboardData?.[item.value] || 0)
                  : dashboardData?.[item.value] || 0}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="analytics-graph">
        <div className="analyticas-pieGraph">
          <div className="analyticas-pieGraph-text">
            Liquidity Pool Allocation
          </div>
          <Chart
            options={poolSeries?.options}
            series={poolSeries?.series}
            type="donut"
            height={400}
          />
        </div>
        <div className="analyticas-lineGraph">
          <div className="analyticas-lineGraph-top">
            <div className="analyticas-lineGraph-topLeft">Swap Graph</div>
            <div className="analyticas-lineGraph-topRight">
              <div className="analyticas-lineGraph-topDropdown">
                {" "}
                <Dropdown
                  menu={tradingPairsMenu}
                  overlayClassName={`${
                    Theme === "dark" ? "antd-dark" : "antd-light"
                  }`}
                  onOpenChange={(e) => {
                    setOpen(e ? "pair" : null);
                  }}
                  trigger={["click"]}
                >
                  <div
                    className="explore-filterDropdown"
                    onClick={(e) => e.preventDefault()}
                  >
                    <Space>
                      {tradingPairsMenu.items.find(
                        (item) => item.key === tradingPair
                      )?.label || "Select Pair"}

                      <img
                        className={open === "pair" ? "rotate-180 " : ""}
                        src={Theme === "dark" ? dropdownW : dropdownB}
                        alt=""
                      />
                    </Space>
                  </div>
                </Dropdown>
              </div>
              <div className="analyticas-lineGraph-timeFilter">
                <ButtonGroup
                  style={{
                    maxWidth: "321px",
                    width: "100%",
                    backgroundColor: `${
                      Theme === "dark" ? "#3B3C4E" : "#F3F4F6"
                    }`,
                    borderRadius: "12px",
                  }}
                >
                  {GraphtimeRange.map((label, index) => (
                    <Button
                      className={`${
                        selected === label.key
                          ? "buttonGroup-active"
                          : "buttonGroup"
                      } `}
                      outline
                      key={index}
                      onClick={() => handleClick(label.key)}
                    >
                      {label.label}
                    </Button>
                  ))}
                </ButtonGroup>
              </div>
            </div>
          </div>
          <Chart
            options={lineSeries?.options}
            series={lineSeries?.series}
            type="line"
            height={220}
          />
          <div className="analytics-exportbutton" onClick={generateCSV}>
            Export
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountAnalytics;
