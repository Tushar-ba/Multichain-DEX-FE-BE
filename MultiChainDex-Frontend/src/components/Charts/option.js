import { formatDateone, formatNumber } from "../../helper/func";

export const lineoptions = {
  chart: {
    toolbar: {
      show: false,
    },
    zoom: {
      enabled: false, // Disable zooming
    },

    animations: {
      enabled: false,
    },

    // events: {
    //   mouseMove: function (
    //     event,
    //     chartContext,
    //     { seriesIndex, dataPointIndex, dataPoint }
    //   ) {
    //     if (dataPointIndex < 0) {
    //       setHoverData(dashboardData?.length - 1);
    //     } else {
    //       setHoverData(dataPointIndex);
    //     }
    //   },
    //   mouseLeave: function (
    //     event,
    //     chartContext,
    //     { seriesIndex, dataPointIndex, dataPoint }
    //   ) {
    //     setHoverData(null);
    //   },
    // },
  },
  yaxis: {
    labels: {
      show: false,
    },
  },
  xaxis: {
    tickPlacement: "on",
    labels: {
      show: false,

      hideOverlappingLabels: true,
      formatter: (value, index) => {
        if (value) {
          const data = new Date(value);
          return formatDateone(data);
        } else {
          return;
        }
        // return data?.includes("Jan") ? data?.split(" ")[1] : "";
      },
      style: {
        colors: "white",
        fontSize: "10px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 400,
      },
    },
    axisTicks: {
      show: false,
    },
  },
  tooltip: {
    show: false,
    style: {
      fontSize: "12px",
      color: "black",
    },
    animation: {
      enabled: false,
    },
    y: {
      formatter: (seriesName) => `$ ${formatNumber(seriesName)}`,
    },
  },
  legend: {
    show: false, // Hide the legend
    labels: {
      colors: ["#fff", "#fff"], // Array of colors for legend items
    },
  },
  fill: {
    type: "gradient",
    gradient: {
      shade: "dark",
      type: "horizontal",
      shadeIntensity: 0.5,
      gradientToColors: ["#FC5452", "#5654D4"],
      inverseColors: false,
      opacityFrom: 0.4,
      opacityTo: 0.5,
      stops: [0, 100],
      colorStops: [
        { offset: 10, color: "#FC5452", opacity: 0.2 },
        { offset: 30, color: "#5654D4", opacity: 0.1 },
        // { offset: 60, color: "#DC6FB3", opacity: 0.2 },
      ],
    },
  },

  // stroke:{
  //   colors:["#5654D4","#DC6FB3","#DC6FB1"]
  // },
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
    show: true,
    curve: "straight",
    lineCap: "butt",
    colors: ["#FC5452", "#FC5452", "#5654D4"],
    width: 2,
    dashArray: 0,
    gradient: {
      shade: "dark",
      type: "horizontal",
      shadeIntensity: 0.5,
      gradientToColors: ["#FC5452", "#5654D4"],
      stops: [0, 50, 100],
      colorStops: [
        { offset: 10, color: "#FC5452", opacity: 1 },
        { offset: 10, color: "#FC5452", opacity: 1 },
        { offset: 50, color: "#5654D4", opacity: 1 },
      ],
    },
  },
};

export const barOptions = {
  chart: {
    type: "bar", // Specify bar chart
    toolbar: {
      show: false,
    },
    zoom: {
      enabled: false, // Disable zooming
    },
    animations: {
      enabled: false,
    },
    // events: {
    //   mouseMove: function (
    //     event,
    //     chartContext,
    //     { seriesIndex, dataPointIndex, dataPoint }
    //   ) {
    //     if (dataPointIndex < 0) {
    //       setHoverData(dashboardData?.length - 1);
    //     } else {
    //       setHoverData(dataPointIndex);
    //     }
    //   },
    //   mouseLeave: function (
    //     event,
    //     chartContext,
    //     { seriesIndex, dataPointIndex, dataPoint }
    //   ) {
    //     setHoverData(null);
    //   },
    // },
  },
  plotOptions: {
    bar: {
      horizontal: false, // Vertical bars
      borderRadius: 4, // Rounded corners for bars
      columnWidth: "70%", // Adjust bar thickness
    },
  },
  yaxis: {
    labels: {
      show: false,
    },
  },
  xaxis: {
    tickPlacement: "on",
    labels: {
      show: false,
      hideOverlappingLabels: true,
      formatter: (value, index) => {
        if (value) {
          const data = new Date(value);
          return formatDateone(data);
        } else {
          return;
        }
      },
      style: {
        colors: "white",
        fontSize: "10px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 400,
      },
    },
    axisTicks: {
      show: false,
    },
  },
  tooltip: {
    show: false,
    style: {
      fontSize: "12px",
      color: "black",
    },
    animation: {
      enabled: false,
    },
    y: {
      formatter: (seriesName) => `$ ${formatNumber(seriesName)}`,
    },
  },
  legend: {
    show: false, // Hide the legend
    labels: {
      colors: ["#fff", "#fff"], // Array of colors for legend items
    },
  },
  fill: {
    type: "gradient",
    gradient: {
      shade: "dark",
      type: "horizontal",
      shadeIntensity: 0.5,
      gradientToColors: ["#5654D4", "#5654D4"],
      inverseColors: false,
      opacityFrom: 0.4,
      opacityTo: 0.5,
      // stops: [ 50, 100],
      colorStops: [
        { offset: 30, color: "#5654D4", opacity: 0.5 },
        { offset: 60, color: "#5654D4", opacity: 0.4 },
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
};
