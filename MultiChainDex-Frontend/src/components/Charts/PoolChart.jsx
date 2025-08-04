import React, { useEffect } from "react";
import Chart from "react-apexcharts";
import "./chart.css";
import { formatNumber } from "../../helper/func";
import useUserContext from "../../Context/useUserContext";
import moment from "moment/moment";

const PoolChart = ({
  data,
  height,
  setHoverData,
  selectedGraphFilter,
  type = "value",
  loading = false,
}) => {
  const { Theme } = useUserContext();
  // Determine line and marker color dynamically
  const lastValue = data?.y?.[data?.y?.length || 1 - 1];
  const secondLastValue = data?.y?.[data?.y?.length || 2 - 2];

  const dynamicColor = lastValue >= secondLastValue ? "#1AEFAF" : "#C95454"; // Green or Red
  const options = {
    noData: {
      text: loading ? "Fetching Data" : "No data",
      align: "center",
      verticalAlign: "middle",
      offsetX: 0,
      offsetY: 0,
      style: {
        color: "#fff",
        fontSize: "14px",
        fontFamily: undefined,
      },
    },
    chart: {
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
      animations: {
        enabled: false,
      },
      events: {
        mouseMove: function (event, chartContext, config) {
          // Check if we have a valid dataPointIndex
          const dataPointIndex = config.dataPointIndex;
          if (dataPointIndex < 0) {
            setHoverData(data?.x?.length - 1);
          } else {
            setHoverData(dataPointIndex);
          }
        },
        mouseLeave: function () {
          setHoverData(null);
        },
      },
    },
    yaxis: {
      labels: {
        show: false,
      },
    },
    xaxis: {
      tickPlacement: "on",
      tickAmount: data?.x?.length > 4 ? 4 : data?.x?.length,
      labels: {
        show: true,
        formatter: (value) => {
          if (value) {
            const val =
              selectedGraphFilter === "1d"
                ? moment(value).format("HH:mm")
                : moment(value).format("DD/MM/YYYY");
            return val;
          }
          return "";
        },
        style: {
          colors: Theme === "dark" ? "white" : "black",
          fontSize: "8px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 300,
        },
      },
      axisTicks: {
        show: false,
      },
      categories: data?.x,
    },
    tooltip: {
      enabled: true,
      marker: {
        show: true,
        fillColors: [dynamicColor], // Use dynamic marker color for the tooltip
      },
      style: {
        fontSize: "12px",
        fontFamily: "Helvetica, Arial, sans-serif",
        colors: [dynamicColor], // Tooltip text color matches dynamic color
      },
      y: {
        formatter: (value) => `$ ${formatNumber(value)}`,
      },
    },
    legend: {
      show: false,
    },
    fill: {
      type: "gradient",
      gradient: {
        shade: "dark",
        type: "horizontal",
        shadeIntensity: 0.5,
        gradientToColors: ["#53F3C399", "#DC6FB3", "#5654D4"],
        inverseColors: false,
        opacityFrom: 0.4,
        opacityTo: 0.5,
        stops: [0, 50, 100],
        colorStops: [
          { offset: 10, color: `${dynamicColor}99`, opacity: 0.2 },
          { offset: 30, color: `${dynamicColor}99`, opacity: 0.1 },
          { offset: 60, color: `${dynamicColor}99`, opacity: 0.2 },
        ],
      },
    },
    grid: {
      yaxis: {
        lines: {
          show: false,
        },
      },
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 2,
      colors: [dynamicColor], // Use dynamic line color
    },
    markers: {
      size: 0, // Hide markers (dots) from the graph
      hover: {
        size: 0, // Show larger marker on hover
        sizeOffset: 2,
      },
    },
  };

  const series = [
    {
      name: type,
      data: loading ? [] : data?.y,
    },
  ];
  useEffect(() => {
    const handleMouseMove = (event) => {
      const chartElement = document.getElementById("pool-chart-id");
      if (chartElement && !chartElement.contains(event.target)) {
        setHoverData(null);
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);
  return (
    <div>
      {/* <div className="text-start chartHeader">PayFunds Total Value Locked (in USD)</div> */}
      <div style={{ width: "100%" }} className="pool-chart" id="pool-chart-id">
        <Chart
          options={options}
          type="area"
          series={series}
          height={height || 260}
        />
      </div>
    </div>
  );
};

export default PoolChart;
