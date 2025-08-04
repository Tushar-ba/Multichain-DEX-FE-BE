import React, { useEffect, useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { SolulabTokenAbi, Token_AB_ABI } from "../../contract";
import { formatUnits } from "viem";
import { calculateTokenPositions, getShareofPool } from "../../helper/func";

const PoolHelper = ({
  pairContract,
  isPosition = false,
  isBalance = false,
  tokenOnePosition = false,
}) => {
  const [positions, setPositions] = useState({
    tokenOnePosition: 0,
    tokenTwoPosition: 0,
  });

  const { address } = useAccount();

  const { data: balanceData } = useReadContract({
    functionName: "balanceOf",
    abi: SolulabTokenAbi,
    args: [address],
    address: pairContract?.pool_id?.pairContract || "0x0",
  });

  const { data: tokenoneadd } = useReadContract({
    functionName: "token0",
    abi: SolulabTokenAbi,
    address: pairContract?.pool_id?.pairContract || "0x0",
  });

  const { data: totalSupply, error } = useReadContract({
    functionName: "totalSupply",
    abi: Token_AB_ABI,
    // args: [address],
    address: pairContract?.pool_id?.pairContract || "0x0",
  });
  const { data: reserves } = useReadContract({
    functionName: "getReserves",
    abi: SolulabTokenAbi,
    // args: [address],
    address: pairContract?.pool_id?.pairContract,
  });

  useEffect(() => {
    if (totalSupply && reserves && balanceData) {
      const tokenPositions = calculateTokenPositions(
        formatUnits(totalSupply, 18),
        formatUnits(balanceData, 18),
        tokenoneadd === pairContract?.token1?.address
          ? formatUnits(reserves[0], pairContract?.token1?.decimals)
          : formatUnits(reserves[1], pairContract?.token2?.decimals),
        tokenoneadd === pairContract?.token1?.address
          ? formatUnits(reserves[1], pairContract?.token2?.decimals)
          : formatUnits(reserves[0], pairContract?.token1?.decimals)
      );
      setPositions(tokenPositions);
    }
  }, [totalSupply, reserves, balanceData]);

  if (isPosition) {
    if (tokenOnePosition) {
      return (positions && positions?.tokenOnePosition) < 0.00001
        ? "<0.0001"
        : (positions && positions?.tokenOnePosition) || "0";
    } else {
      return (positions && positions?.tokenTwoPosition) < 0.00001
        ? "<0.0001"
        : (positions && positions?.tokenTwoPosition) || "0";
    }
  } else if (isBalance) {
    return (
      <>
        {balanceData
          ? formatUnits(balanceData, 18) < 0.00001
            ? "<0.0001"
            : formatUnits(balanceData, 18)
          : "0"}
      </>
    );
  } else {
    return (
      <>
        {(totalSupply &&
          balanceData &&
          getShareofPool(
            formatUnits(totalSupply, 18),
            formatUnits(balanceData, 18)
          ).toFixed(20)) < 0.00001
          ? "<0.0001"
          : (totalSupply &&
              balanceData &&
              getShareofPool(
                formatUnits(totalSupply, 18),
                formatUnits(balanceData, 18)
              ).toFixed(20)) ||
            0}
      </>
    );
  }
};

export default PoolHelper;
