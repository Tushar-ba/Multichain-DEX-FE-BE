import { formatDateWithTime, formatNumber } from "../../helper/func";

export const pieOptions = {
  chart: {
    type: "donut",
  },
  noData: {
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
  colors: [
    "#3FC8E4",
    "#33FF98",
    "#3357FF",
    "#F1C40F",
    "#9B59B6",
    "#E74C3C",
    "#F38712",
    "#16A08523",
    "#2C3E50",
    "#FF573378",
  ],
  legend: {
    position: "bottom",
    labels: {
      colors: "#8B8CA7",
    },
    fontSize: "14px",

    markers: {
      shape: "square",
    },
  },
  plotOptions: {
    pie: {
      donut: {
        size: "68%",
      },
    },
  },
  stroke: {
    show: false,
  },
  dataLabels: {
    enabled: false,
  },
  tooltip: {
    enabled: true,
    y: {
      formatter: (value) => {
        return value > 0 ? formatNumber(value || 0) : value;
      },
    },
  },
};

export const pieSeries = [65, 35];

export const lineOptions = {
  chart: {
    type: "line",
    height: 300,
    toolbar: { show: false },
  },
  noData: {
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
  stroke: {
    curve: "straight",
    width: 2,
  },
  xaxis: {
    labels: {
      show: false,
      formatter: (date) => {
        return formatDateWithTime(date);
      },
    },
    type: "datetime",
    axisBorder: { show: true, color: "#637592" },
    axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      show: false,
    },
    axisBorder: { show: true, color: "#637592" },
    axisTicks: { show: false },
  },
  grid: {
    show: false,
  },
  tooltip: {
    enabled: true,
    x: {
      show: true,
      format: "dd MMM",
      formatter: undefined,
    },
    y: {
      formatter: (seriesName) => {
        return seriesName > 0 ? formatNumber(seriesName || 0) : seriesName;
      },
    },
  },
  legend: {
    show: false,
  },
  colors: ["#FFC107", "#00BFFF"],
};

export const lineSeries = [
  {
    name: "Series 1",
    data: [1.4, 32, 2.5, 1.5, 2.5, 2.8, 3.8, 4.6],
  },
  {
    name: "Series 2",
    data: [1, 29, 37, 36, 44, 45, 50, 58],
  },
];

export const dropdownItems = [
  {
    label: "ETH",
  },
  {
    label: "BITCOIN",
  },
  {
    label: "Item 3",
  },
];

export const analyticsData = [
  {
    title: "Total Number of Swaps",
    value: "totalNumberOfSwaps",
    symbol: "",
    key: "totalNumberOfSwaps",
  },
  {
    title: "Total Swap Volume",
    value: "totalSwapValue",
    symbol: "$",
    key: "totalSwapValue",
  },
  {
    title: "Total Fees Paid",
    value: "totalFeePaid",
    symbol: "$",
    key: "totalFeePaid",
  },
  {
    title: "Number of Pools Positioned",
    value: "numberOfPoolsPositioned",
    symbol: "",
    key: "numberOfPoolsPositioned",
  },
  {
    title: "Wallet Total Value Locked",
    value: "walletTotalValueLocked",
    symbol: "$",
    key: "walletTotalValueLocked",
  },
  {
    title: "Total Transactions",
    value: "totalNumberOfTransactions",
    symbol: "",
    key: "totalNumberOfTransactions",
  },
];
