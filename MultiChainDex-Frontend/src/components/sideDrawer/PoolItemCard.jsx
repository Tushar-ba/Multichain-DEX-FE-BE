import React from "react";
import useUserContext from "../../Context/useUserContext";
import { useAccount, useReadContract } from "wagmi";
import { SolulabTokenAbi, Token_AB_ABI } from "../../contract";
import { getCryptoIcon } from "../../helper/helper";
import { formatUnits } from "viem";
import { getShareofPool } from "../../helper/func";
import PoolHelper from "../poolHelper/PoolHelper";

const PoolItemCard = ({ item }) => {
  const { Theme } = useUserContext();
  const { address } = useAccount();
  const { data: balanceData } = useReadContract({
    functionName: "balanceOf",
    abi: SolulabTokenAbi,
    args: [address],
    address: item?.pool_id?.pairContract || "0x0",
  });

  const { data: totalSupply } = useReadContract({
    functionName: "totalSupply",
    abi: Token_AB_ABI,
    // args: [address],
    address: item?.pool_id?.pairContract || "0x0",
  });

  return (
    <div className="walletDetails-poolListMain">
      <div className="accordian-left">
        <div className="accordian-leftImages">
          <img 
            src={item?.token1?.image} 
            alt="tokenIcon"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getCryptoIcon();
            }}
          />
          <img 
            src={item?.token2?.image} 
            alt="tokenIcon"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getCryptoIcon();
            }}
          />
        </div>
        <span>{item?.pool_id?.poolName || "NA/NA"}</span>
      </div>
      <div
        className={`walletDetails-poolList ${
          Theme === "light" && "accordian-collapse-light"
        }`}
      >
        <div className="collapse-row">
          <div className="collapse-rowLeft">
            {item?.token1?.ticker || "N/A"} Positions
          </div>
          <div className="collapse-rowright">
            <img 
              src={item?.token1?.image} 
              alt="currencyIcon"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getCryptoIcon();
              }}
            />
            <PoolHelper pairContract={item} isPosition tokenOnePosition />
          </div>
        </div>
        <div className="collapse-row">
          <div className="collapse-rowLeft">
            {item?.token2?.ticker || "N/A"} Positions
          </div>
          <div className="collapse-rowright">
            <img 
              src={item?.token2?.image} 
              alt="currencyIcon"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getCryptoIcon();
              }}
            />
            <PoolHelper pairContract={item} isPosition />
          </div>
        </div>
        <div className="collapse-row">
          <div className="collapse-rowLeft">Your total Pool Tokens</div>
          <div className="collapse-rowright">
            {balanceData ? formatUnits(balanceData, 18) : "0"}
          </div>
        </div>
        <div className="collapse-row">
          <div className="collapse-rowLeft">Share of Pool</div>
          <div className="collapse-rowright">
            {(totalSupply &&
              balanceData &&
              getShareofPool(
                formatUnits(totalSupply, 18),
                formatUnits(balanceData, 18)
              ).toFixed(20)) ||
              0}{" "}
            %
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoolItemCard;
