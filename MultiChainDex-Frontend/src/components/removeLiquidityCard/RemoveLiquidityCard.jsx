/* eslint-disable react-hooks/exhaustive-deps */
import { Slider } from "antd";
import React, { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract } from "wagmi";
import trust from "../../assets/images/trust.png";
import useUserContext from "../../Context/useUserContext";
import RecieveModal from "../Model/RecieveModal";
import {
  PoolAbi,
  SolulabTokenAbi,
  Token_AB_ABI,
  RouterAbi,
} from "../../contract";
import { ETH_TOKENS_ONE, RouterAddress } from "../../contract/address";
import { useDispatch, useSelector } from "react-redux";
import TransactionProgressModal from "../Model/TransactionProgressModal";
import { formatUnits } from "ethers";
import {
  calculateAmount,
  calculateTokenPositions,
  calculateWithdrawAmount,
  calculateWithdrawPoolAmount,
  client,
  convertToDecimal,
  deadline,
} from "../../helper/func";
import { createPublicClient, decodeEventLog, http, parseUnits } from "viem";
import { mainnet } from "viem/chains";
import { AddLiquidityTransaction } from "../../store/actions";

const RemoveLiquidityCard = () => {
  const dispatch = useDispatch(); // Dispatch function from Redux to dispatch actions to the store
  const { address } = useAccount(); // Get the connected wallet address using the `useAccount` hook
  const { Theme } = useUserContext(); // Access the user theme context (light/dark mode or preferences)
  const { poolDetailsData } = useSelector((state) => state.token); // Access pool details from Redux store
  const { slippage } = useSelector((state) => state.slippage); // Access the slippage value from Redux (for token swap tolerance)

  const [token1PerToken2, setToken1PerToken2] = useState(null); // State for storing the exchange rate: token1 in terms of token2
  const [token2PerToken1, setToken2PerToken1] = useState(null); // State for storing the exchange rate: token2 in terms of token1
  const [open, setOpen] = useState(false); // State to manage the open/close status of a UI component (like modal)
  const [inputValue, setInputValue] = useState(25); // State for storing the input value (default to 25)
  const { writeContractAsync } = useWriteContract(); // Hook for interacting with smart contracts asynchronously
  const [transactionStatus, setTransationStatus] = useState(""); // State to track the transaction status (pending/completed)
  const [transactionModalOpen, setTransactionModalOpen] = useState(false); // State for managing visibility of the transaction modal
  const [errorMessage, setErrorMessage] = useState(""); // State for storing error messages (e.g., transaction failure)
  const [executionTime, setExecutionTime] = useState(null); // State for tracking execution time of the transaction
  const [getAmountLoading, setgetAmountLoading] = useState(false); // State for managing the loading state during fetch or calculation
  const [positions, setPositions] = useState({
    tokenOnePosition: 0,
    tokenTwoPosition: 0,
  }); // State for tracking positions in the pool (token amounts)

  const onChange = (newValue) => {
    setInputValue(newValue);
  };
  const onClick = () => {
    setOpen(!open);
  };

  // tokenOne we will be getting back
  const withdrawAmnTokenOne = calculateWithdrawAmount(
    positions && positions?.tokenOnePosition,
    inputValue
  );

  // tokenTwo we will be getting back
  const withdrawAmnTokenTwo = calculateWithdrawAmount(
    positions && positions?.tokenTwoPosition,
    inputValue
  );

  //balance of pool
  const { data: balanceData, refetch: balanceRefetch } = useReadContract({
    functionName: "balanceOf",
    abi: PoolAbi,
    args: [address],
    address: poolDetailsData && poolDetailsData?.pool_id?.pairContract,
  });

  //balance of Total supply (Pool)
  const { data: totalSupply, refetch: supplyRefetch } = useReadContract({
    functionName: "totalSupply",
    abi: Token_AB_ABI,
    address:
      (poolDetailsData && poolDetailsData?.pool_id?.pairContract) || "0x0",
  });

  //balance of Reserves (Pool)
  const { data: reserves, refetch: reservesRefetch } = useReadContract({
    functionName: "getReserves",
    abi: SolulabTokenAbi,
    address:
      (poolDetailsData && poolDetailsData?.pool_id?.pairContract) || "0x0",
  });

  //Token one of Pair (Pool)
  const { data: tokenoneadd } = useReadContract({
    functionName: "token0",
    abi: SolulabTokenAbi,
    address:
      (poolDetailsData && poolDetailsData?.pool_id?.pairContract) || "0x0",
  });

  //Token two of Pair (Pool)
  const { data: tokenTwoadd } = useReadContract({
    functionName: "token1",
    abi: SolulabTokenAbi,
    address:
      (poolDetailsData && poolDetailsData?.pool_id?.pairContract) || "0x0",
  });

  //poolToken we will get back
  const withdrawAmnPool = calculateWithdrawPoolAmount(balanceData, inputValue);
  //Remove Liquidity Funtion
  const handleRemoveLiqui = async () => {
    // Loading and exicution time variable
    setTransactionModalOpen(true);
    setTransationStatus("spendingCap");
    const startTime = performance.now();

    // Slipamount calculation
    const minTkn1 = calculateAmount(Number(withdrawAmnTokenOne), slippage);
    const minTkn2 = calculateAmount(Number(withdrawAmnTokenTwo), slippage);

    try {
      let txHash = null;
      // Client Creation

      //Calculation of Removable amount
      const readableBalance = balanceData && formatUnits(balanceData, 18);
      const amountToRemove = (inputValue / 100) * parseFloat(readableBalance);

      //Approve amount on Router contract
      const allowanceHash2 = await writeContractAsync({
        abi: PoolAbi,
        address: poolDetailsData?.pool_id?.pairContract,
        functionName: "approve",
        args: [
          RouterAddress,
          convertToDecimal(amountToRemove, +poolDetailsData?.token1?.decimals),
        ],
      });

      //Checking Conformation
      await client.waitForTransactionReceipt({
        confirmations: 1,
        hash: allowanceHash2,
      });

      setTransationStatus("confirming");

      //checking if token is ERC20 or ETH.   If One of them token are ETH or native token then call removeLiquidityMATIC else removeLiquidity
      if (
        ETH_TOKENS_ONE.includes(poolDetailsData?.token2?.address) ||
        ETH_TOKENS_ONE.includes(poolDetailsData?.token1?.address)
      ) {
        //Slip amount for ETH token Remove
        const slip1 = withdrawAmnTokenOne - minTkn1;
        const slip2 = withdrawAmnTokenTwo - minTkn2;

        // removeLiquidityMATIC funtion call
        txHash = await writeContractAsync({
          abi: RouterAbi,
          address: RouterAddress,
          functionName: "removeLiquidityMATIC",
          args: [
            ETH_TOKENS_ONE.includes(poolDetailsData?.token2?.address)
              ? poolDetailsData?.token1?.address
              : poolDetailsData?.token2?.address,

            parseUnits(
              amountToRemove.toString(),
              poolDetailsData?.token1?.decimals
            ),

            // Third arg: minimum amount for non-ETH token (always the non-ETH token amount)
            ETH_TOKENS_ONE.includes(poolDetailsData?.token1?.address)
              ? convertToDecimal(
                  slip2.toFixed(poolDetailsData?.token2?.decimals),
                  +poolDetailsData?.token2?.decimals
                )
              : convertToDecimal(
                  slip1.toFixed(poolDetailsData?.token1?.decimals),
                  +poolDetailsData?.token1?.decimals
                ),

            // Fourth arg: minimum ETH amount (always the ETH token amount)
            ETH_TOKENS_ONE.includes(poolDetailsData?.token1?.address)
              ? convertToDecimal(
                  slip1.toFixed(poolDetailsData?.token1?.decimals),
                  +poolDetailsData?.token1?.decimals
                )
              : convertToDecimal(
                  slip2.toFixed(poolDetailsData?.token2?.decimals),
                  +poolDetailsData?.token2?.decimals
                ),
            address,
            deadline,
          ],
        });
      } else {
        //removeLiquidity function call
        txHash = await writeContractAsync({
          abi: RouterAbi,
          address: RouterAddress,
          functionName: "removeLiquidity",
          args: [
            poolDetailsData?.token1?.address,
            poolDetailsData?.token2?.address,
            convertToDecimal(
              amountToRemove,
              +poolDetailsData?.token1?.decimals
            ),
            convertToDecimal(+minTkn1, +poolDetailsData?.token1?.decimals),
            convertToDecimal(+minTkn2, +poolDetailsData?.token2?.decimals),
            address,
            deadline,
          ],
        });
      }

      setTransationStatus("submitting");
      //Checking conformation
      const res = await client.waitForTransactionReceipt({
        confirmations: 1,
        hash: txHash,
      });

      if (res.status === "success") {
        const decodedLogs = await res?.logs
          .map((log) => {
            try {
              return decodeEventLog({
                abi: SolulabTokenAbi,
                data: log.data,
                topics: log.topics,
              });
            } catch (err) {
              return null;
            }
          })
          .filter((decodedLog) => decodedLog !== null);

        const removeLiquidityEvent = decodedLogs?.find(
          (log) => log.eventName === "Burn"
        );

        const { amount0, amount1 } = removeLiquidityEvent?.args;

        // transaction api call
        const apiData = {
          transactionHash: res.transactionHash,
          accountWalletPublicAddress: address,
          // pool_id: data._id,
          token1: poolDetailsData?.token1?._id,
          token2: poolDetailsData?.token2?._id,
          amountToken2: Number(formatUnits(amount1 ?? 0, 18)),
          amountToken1: Number(formatUnits(amount0 ?? 0, 18)),
          type: "Remove",
        };

        dispatch(AddLiquidityTransaction(apiData));
        setTransationStatus("success");

        //resettin or fetching new data of reserve and balance
        setTimeout(() => {
          setTransactionModalOpen(false);
          setOpen(false);
          reservesRefetch();
          supplyRefetch();
          balanceRefetch();
        }, 10000);
      }
    } catch (error) {
      //Error handler
      setTransationStatus("failed");
      console.log({ error });
      setErrorMessage(error?.shortMessage || error?.message);
    } finally {
      const endTime = performance.now();
      const timeTaken = endTime - startTime;
      setExecutionTime(timeTaken.toFixed(2));
    }
  };

  const getExchangeRates = async () => {
    //Exchange Rate Function
    setgetAmountLoading(true);
    try {
      // Fetch token1 per token2
      const result1 = await client.readContract({
        abi: RouterAbi,
        address: RouterAddress,
        functionName: "getAmountsOut",
        args: [
          convertToDecimal(1, +poolDetailsData?.token1?.decimals)?.toString(),
          [poolDetailsData?.token1?.address, poolDetailsData?.token2?.address],
        ],
      });
      const rate1 = formatUnits(result1[1], poolDetailsData?.token2?.decimals);
      setToken1PerToken2(rate1);

      // Fetch token2 per token1
      const result2 = await client.readContract({
        abi: RouterAbi,
        address: RouterAddress,
        functionName: "getAmountsOut",
        args: [
          convertToDecimal(1, +poolDetailsData?.token2?.decimals)?.toString(),
          [poolDetailsData?.token2?.address, poolDetailsData?.token1?.address],
        ],
      });
      const rate2 = formatUnits(result2[1], poolDetailsData?.token1?.decimals);
      setToken2PerToken1(rate2);
      setgetAmountLoading(false);
    } catch (err) {
      setgetAmountLoading(false);
      console.error("Error fetching exchange rates:", err);
    }
  };

  //use Effect for getExchangeRates
  useEffect(() => {
    getExchangeRates();
  }, []);

  //use Effect for get Position data
  useEffect(() => {
    if (totalSupply && reserves) {
      const tokenPositions = calculateTokenPositions(
        formatUnits(totalSupply, 18),
        formatUnits(balanceData, 18),
        tokenoneadd === poolDetailsData?.token1?.address
          ? formatUnits(reserves[0], poolDetailsData?.token1?.decimals)
          : formatUnits(reserves[1], poolDetailsData?.token2?.decimals),
        tokenoneadd === poolDetailsData?.token1?.address
          ? formatUnits(reserves[1], poolDetailsData?.token2?.decimals)
          : formatUnits(reserves[0], poolDetailsData?.token1?.decimals)
      );

      setPositions(tokenPositions);
    }
  }, [totalSupply, reserves]);

  useEffect(() => {
    // Set an interval to call the function every 5 minutes (300000ms)
    const intervalId = setInterval(() => {
      getExchangeRates();
    }, 60000); // 5 minutes interval
    // Cleanup: Clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div
      className={`removeLiquidityCard-main ${
        Theme === "dark" ? "" : "removeLiquidityCard-mainLight"
      }`}
    >
      <div className="removeLiquidityCard-top">
        <div className="removeLiquidityCard-head">Remove Amount</div>
        <div className="removeLiquidityCard-slider">
          <span>{inputValue}%</span>
          <Slider
            min={0}
            max={100}
            onChange={onChange}
            value={typeof inputValue === "number" ? inputValue : 0}
            tooltip={{ open: false }}
          />
          <div className="removeLiquidityCard-sliderNum">
            <span onClick={() => setInputValue(0)}>0</span>
            <span onClick={() => setInputValue(25)}>25</span>
            <span onClick={() => setInputValue(50)}>50</span>
            <span onClick={() => setInputValue(75)}>75</span>
            <span onClick={() => setInputValue(100)}>100</span>
          </div>
        </div>
      </div>
      <div className="removeLiquidityCard-botom">
        <div className="removeLiquidityCard-botomHead">You’ll get back</div>
        <div className="removeLiquidityCard-bottomInfo">
          <div className="removeLiquidityCard-bottomInfo-row">
            {" "}
            {(poolDetailsData?.token1 && poolDetailsData?.token1?.ticker) ||
              "N.A"}
            <span>
              <img
                src={poolDetailsData?.token1?.img || trust}
                alt="walletImg"
              />
              {withdrawAmnTokenOne && withdrawAmnTokenOne}
            </span>
          </div>
          <div className="removeLiquidityCard-bottomInfo-row">
            {poolDetailsData?.token2?.ticker || "N.A"}
            <span>
              <img
                src={poolDetailsData?.token2?.img || trust}
                alt="walletImg"
              />
              {withdrawAmnTokenTwo && withdrawAmnTokenTwo}
            </span>
          </div>
        </div>
        {token2PerToken1 && token1PerToken2 && (
          <div className="removeLiquidityCard-bottomPrice">
            Price
            <div className="removeLiquidityCard-bottomPricecol">
              {token1PerToken2}
              <span>
                {poolDetailsData?.token2?.ticker} per{" "}
                {poolDetailsData?.token1?.ticker}
              </span>
            </div>
            <div className="removeLiquidityCard-bottomPricecol">
              {token2PerToken1}
              <span>
                {poolDetailsData?.token1?.ticker} per{" "}
                {poolDetailsData?.token2?.ticker}
              </span>
            </div>
          </div>
        )}
        <button
          className="removeLiquidityCard-button swapBtnLight"
          onClick={onClick}
          disabled={
            (!open && getAmountLoading) || inputValue === 0 ? true : false
          }
          // aria-disabled
        >
          {!open && getAmountLoading ? "Finalizing Quote" : "Approve"}
        </button>
      </div>
      <RecieveModal
        open={open}
        setOpen={setOpen}
        handleTransfer={handleRemoveLiqui}
        data={poolDetailsData}
        rate={{
          token1PerToken2: token1PerToken2,
          token2PerToken1: token2PerToken1,
        }}
        getAmountLoading={getAmountLoading}
        withdrawAmnPool={withdrawAmnPool}
        withdrawAmnTokenOne={withdrawAmnTokenOne}
        withdrawAmnTokenTwo={withdrawAmnTokenTwo}
        // setProgress={setProgress}
      />
      <TransactionProgressModal
        setTransationStatus={setTransationStatus}
        transactionStatus={transactionStatus}
        transactionModalOpen={transactionModalOpen}
        setTransactionModalOpen={setTransactionModalOpen}
        token1={poolDetailsData?.token1}
        token2={poolDetailsData?.token2}
        error={errorMessage && errorMessage}
        tokenOneAmount={withdrawAmnTokenOne}
        tokenTwoAmount={withdrawAmnTokenTwo}
        executionTime={executionTime}
      />
    </div>
  );
};

export default RemoveLiquidityCard;
