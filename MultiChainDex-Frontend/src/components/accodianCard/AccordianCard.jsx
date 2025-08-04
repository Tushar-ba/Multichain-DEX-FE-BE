import React, { useState } from "react";
import trust from "../../assets/images/trust.png";
import upW from "../../assets/images/upWhite.svg";
import downW from "../../assets/images/downWhite.svg";
import upB from "../../assets/images/upBlack.svg";
import downB from "../../assets/images/downblack.svg";
import useUserContext from "../../Context/useUserContext";
import { Link } from "react-router-dom";
import PoolHelper from "../poolHelper/PoolHelper";
const AccordianCard = ({ item }) => {
  const [open, setOpen] = useState(false);

  const { Theme } = useUserContext();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        alignItems: "center",
      }}
    >
      <div
        onClick={() => setOpen(!open)}
        className={`${
          Theme === "dark" ? "accordian-main" : "accordian-mainLight"
        } ${open ? "accordian-expanded" : ""}`}
      >
        <div className="accordian-left">
          <div className="accordian-leftImages">
            <img src={item?.token1?.img || trust} alt="No-Icon" />
            <img src={item?.token2?.img || trust} alt="No-Icon" />
          </div>
          <span>{item?.pool_id?.poolName || "NA/NA"}</span>
        </div>
        <div className="accordian-right">
          <span>Manage</span>
          {!open ? (
            <img src={Theme === "dark" ? downW : downB} alt="downIcon" />
          ) : (
            <img src={Theme === "dark" ? upW : upB} alt="upIcon" />
          )}
        </div>
      </div>
      <div
        className={`accordian-collapse ${
          Theme === "light" && "accordian-collapse-light"
        }`}
        style={{
          maxHeight: open ? "280px" : "0px",
          padding: open ? "24px" : "0px",
          overflow: "hidden",
          transition: "max-height 0.3s ease-out, padding 0.3s ease-out",
        }}
      >
        <div className="collapse-row">
          <div className="collapse-rowLeft">
            {item?.token1?.ticker || "N/A"} Positions
          </div>
          <div className="collapse-rowright">
            {" "}
            <img src={item?.token1?.img || trust} alt="currencyIcon" />
            <PoolHelper pairContract={item} isPosition tokenOnePosition />
          </div>
        </div>
        <div className="collapse-row">
          <div className="collapse-rowLeft">
            {item?.token2?.ticker || "N/A"} Positions
          </div>
          <div className="collapse-rowright">
            {" "}
            <img src={item?.token2?.img || trust} alt="currencyIcon" />
            <PoolHelper pairContract={item} isPosition />
          </div>
        </div>

        <div className="collapse-row">
          <div className="collapse-rowLeft">Your total Pool Tokens</div>
          <div className="collapse-rowright">
            <PoolHelper pairContract={item} isBalance />
          </div>
        </div>
        <div className="collapse-row">
          <div className="collapse-rowLeft">Share of Pool</div>
          <div className="collapse-rowright">
            <PoolHelper pairContract={item} /> %
          </div>
        </div>
        <div className="collapse-buttons">
          <Link to={`/liquidity/remove/${item?.pool_id?._id}`} className="w-50">
            <button className="collapse-button-remove">Remove</button>
          </Link>
          <Link to={`/liquidity/add/${item?.pool_id?._id}`} className="w-50">
            <button className="collapse-button-add">Add</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AccordianCard;
