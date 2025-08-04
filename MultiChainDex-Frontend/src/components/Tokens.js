import React, { useCallback, useState } from "react";
import TVLChart from "./Charts/TVLChart";
import TokenTable from "./Tables/TokenTable";
import { Button, ButtonGroup } from "reactstrap";
import PoolTable from "./Tables/PoolTable";
import TransactionTable from "./Tables/TransactionTable";
import useUserContext from "../Context/useUserContext";
import { Dropdown, Input, Space } from "antd";
import dropdownW from "../assets/images/downWhite.svg";
import dropdownB from "../assets/images/downblack.svg";
import { SearchOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  changeTableType,
  ResetPoolTable,
  ResetTokenTable,
  ResetTransactionTable,
} from "../store/actions";
import { debounce } from "lodash";

const tabs = ["Tokens", "Pool", "Transactions"];
function Tokens() {
  const [timeRange, setTimeRange] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const [open, setOpen] = useState(null);
  const [sortBy, setSortBy] = useState(0);
  const [search, setSearch] = useState("");
  const { poolData, tableType } = useSelector((state) => state.token);
  const { Theme } = useUserContext();
  const [inputValue, setInputValue] = useState(""); // Add this new state

  const dispatch = useDispatch();
  const handleClick = (buttonIndex) => {
    if (tableType !== buttonIndex) {
      setSearch("");
      setInputValue("");
      dispatch(changeTableType(buttonIndex));
      setCurrentPage(1);
      if (buttonIndex === "Pool") {
        dispatch(ResetPoolTable());
      } else if (buttonIndex === "Tokens") {
        dispatch(ResetTokenTable());
      } else if (buttonIndex === "Transactions") {
        dispatch(ResetTransactionTable());
      }
    }
  };
  const renderTable = () => {
    switch (tableType) {
      case "Tokens":
        return (
          <TokenTable
            search={search}
            timeRange={timeRange}
            sortBy={sortBy}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        );
      case "Pool":
        return (
          <PoolTable
            search={search}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        );
      case "Transactions":
        return (
          <TransactionTable
            setCurrentPage={setCurrentPage}
            currentPage={currentPage}
          />
        );
      default:
        return null;
    }
  };

  const timeRangeMenu = {
    items: [
      { label: "All time", key: 0 },
      { label: "1D ", key: "1d" },
      { label: "1W ", key: "1w" },
      { label: "1M ", key: "1m" },
      { label: "1Y ", key: "1y" },
    ],
    onClick: (e) => {
      setTimeRange(e.key === "0" ? 0 : e.key);
      dispatch(ResetTokenTable());
      setCurrentPage(1);
    },
  };
  const sortMenu = {
    onClick: (e) => {
      setSortBy(e.key === "0" ? 0 : e.key);
      dispatch(ResetTokenTable());
      setCurrentPage(1);
    },
    items: [
      { label: "Select type", key: 0 },
      { label: "Gainers", key: "gainer" },
      { label: "Losers", key: "looser" },
    ],
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setInputValue(value); // Update UI immediately
    debouncedSearch(e); // Trigger debounced search
  };

  const debouncedSearch = useCallback(
    debounce((query) => {
      if (tableType === "Pool") {
        dispatch(ResetPoolTable());
      } else if (tableType === "Tokens") {
        dispatch(ResetTokenTable());
      }
      setSearch(query.target.value);
      setCurrentPage(1);
    }, 1000),
    [tableType]
  );
  return (
    <div style={{ margin: "auto" }} className="w-100 m-auto TokenList">
      <TVLChart />
      <div className={`d-flex mt-3 justify-content-start w-100`}>
        <ButtonGroup
          style={{
            width: "403px",
            height: "48px",
            backgroundColor: Theme === "light" ? "#F3F4F6" : "#3B3C4E",
            borderRadius: "16px",
            padding: "2px",
          }}
        >
          {tabs.map((label, index) => (
            <Button
              // className={`${selected === index ? 'rounded-pill' : 'rounded'}`}
              outline
              key={index}
              onClick={() => handleClick(label)}
              style={{
                borderRadius: "16px",
                fontSize: "16px",
                fontWeight: "600",
                backgroundColor:
                  tableType === label ? "#C95454" : "transparent",
                color: tableType === label ? "#ffffff" : "inherit",
                border: "none",
                boxShadow: "none",
              }}
            >
              {label}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      {tableType !== "Transactions" && (
        <div
          className={`explore-filters ${
            tableType === "Tokens" && "explore-filtersTokens"
          }`}
        >
          {tableType === "Pool" && (
            <div className="explore-filtersChild1">
              Pools <span> ({poolData?.length || 0})</span>
            </div>
          )}
          <div className="explore-filtersChild2">
            {tableType === "Tokens" && (
              <>
                <Dropdown
                  menu={timeRangeMenu}
                  overlayClassName={`${
                    Theme === "dark" ? "antd-dark" : "antd-light"
                  }`}
                  trigger={["click"]}
                  onOpenChange={(e) => {
                    setOpen(e ? "time" : null);
                  }}
                >
                  <div
                    className="explore-filterDropdown"
                    onClick={(e) => e.preventDefault()}
                  >
                    <Space>
                      {
                        timeRangeMenu.items.find(
                          (item) => item.key === timeRange
                        )?.label
                      }

                      <img
                        alt=""
                        className={open === "time" ? "rotate-180 " : ""}
                        src={Theme === "dark" ? dropdownW : dropdownB}
                      />
                    </Space>
                  </div>
                </Dropdown>
                <Dropdown
                  menu={sortMenu}
                  overlayClassName={`${
                    Theme === "dark" ? "antd-dark" : "antd-light"
                  } explore-filterDropdownText`}
                  trigger={["click"]}
                  onOpenChange={(e) => {
                    setOpen(e ? "sort" : null);
                  }}
                >
                  <div
                    className="explore-filterDropdown"
                    onClick={(e) => e.preventDefault()}
                  >
                    <Space>
                      {
                        sortMenu.items.find(
                          (item) => item.key.toString() === sortBy.toString()
                        ).label
                      }
                      <img
                        alt=""
                        className={open === "sort" ? "rotate-180 " : ""}
                        src={Theme === "dark" ? dropdownW : dropdownB}
                      />
                    </Space>
                  </div>
                </Dropdown>
              </>
            )}
            <Input
              placeholder="Search using token name"
              prefix={
                <SearchOutlined
                  style={{ color: Theme === "dark" ? "#ffff" : "#000" }}
                />
              }
              onChange={handleSearch}
              value={inputValue}
              style={{
                maxWidth: "250px",
                padding: "8px",
                backgroundColor: Theme === "dark" ? "transparent" : "#fff",
              }}
              className={`tokenModalInput ${Theme === "dark" ? "" : ""}`}
            />
          </div>
        </div>
      )}
      {renderTable()}
    </div>
  );
}

export default Tokens;
