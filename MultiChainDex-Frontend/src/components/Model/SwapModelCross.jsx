/* eslint-disable react-hooks/exhaustive-deps */
import down from "../../assets/images/down.svg";
import downB from "../../assets/images/downB.svg";
import dropDownW from "../../assets/images/downWhite.svg";
import dropDownB from "../../assets/images/downblack.svg";
import settings from "../../assets/images/settings.svg";
import eth from "../../eth.svg";

import React, { useState, useEffect, useCallback } from "react";
import { Button, Divider, Input, Modal, Tooltip, Typography } from "antd";
import { InfoCircleFilled } from "@ant-design/icons";
import { SolulabTokenAbi, APPROVE_ABI, RouterAbi } from "../../contract";
import { formatUnits } from "viem";
import {
  useWriteContract,
  useReadContract,
  useAccount,
  useBalance,
} from "wagmi";
import {
  ETH_TOKENS_ONE,
  ETH_TOKENS_TWO,
  RouterAddress,
} from "../../contract/address";
import {
  calculateAmount,
  client,
  convertToDecimal,
  deadline,
} from "../../helper/func";
import { useDispatch, useSelector } from "react-redux";
import {
  AddSwapTransaction,
  getSlippage,
  tokenStats,
} from "../../store/actions";
import useUserContext from "../../Context/useUserContext";
import ConnectWalletModal from "../connectwallet/connectwallet";
import SettingsModal from "./SettingsModal";
import { mainnet } from "viem/chains";
import SuccessBox from "../Success";
import FadeLoader from "../Loader/FadeLoader";
import { SelectTokenModal } from "./TokenSelectModel";
import { SelectChainModal } from "./ChainSelectModal";
import { debounce } from "lodash";
import NoteBox from "../NoteBox/NoteBox";
import { polygonAmoy } from "wagmi/chains";

function SwapModalCross({ props }) {
  const { tokenDetails = false } = props; //getting data from props
  const dispatch = useDispatch();
  const { Theme } = useUserContext();

  const { tokenData } = useSelector((state) => state.token); //token selecter
  const { slippage } = useSelector((state) => state.slippage); //Slippage selecter

  const { isConnected, address } = useAccount(); //Hook for getting connected wallate

  const [transactionStatus, setTransationStatus] = useState(""); //transaction status
  const [gasPrice, setGasPrice] = useState(); // Gas price state
  const [slippageAmount, setSlippageAmount] = useState(0); // Slippage state
  const [amountPerToken, setAmountPerToken] = useState(0); // Amount per token

  const [tokenOneAmount, setTokenOneAmount] = useState(null); // Token amounts
  const [tokenTwoAmount, setTokenTwoAmount] = useState(null);

  // Token details for token one and token two
  const [tokenOne, setTokenOne] = useState(null);
  const [tokenTwo, setTokenTwo] = useState(null);

  // Success flag for swap operation
  const [swapSuccess, setSwapSuccess] = useState(false);

  const [getAmountLoading, setgetAmountLoading] = useState(false); // Loading state for fetching the amount for a token

  const [isOpen, setIsOpen] = useState(false); // Modal visibility state for the main settings or view

  const [isSelectTokenOpen, setIsSelectTokenOpen] = useState(false); // Token selection modal visibility state, controls if the token selection modal is open

  const [isOpen3, setIsOpen3] = useState(false); // Another modal visibility state, possibly for additional functionality or settings

  const [changeToken, setChangeToken] = useState(1); // Flag to track which token the user is changing (token one or token two)

  // Chain selection state
  const [selectedChainOne, setSelectedChainOne] = useState(polygonAmoy); // Chain for token one
  const [selectedChainTwo, setSelectedChainTwo] = useState(polygonAmoy); // Chain for token two
  const [isSelectChainOpen, setIsSelectChainOpen] = useState(false); // Chain selection modal visibility
  const [changeChain, setChangeChain] = useState(1); // Flag to track which chain the user is changing (1 for sell chain, 2 for buy chain)

  const [isSwapLoading, setIsSwapLoading] = useState(false); // Swap loading state, showing if the swap is in progress

  const [errorMessage, setErrorMessage] = useState(""); // Error message state, used to display any errors related to token swap or other processes

  const { writeContractAsync } = useWriteContract(); // Function from custom hook

  const [openSettings, setOpenSettings] = useState(false); // Settings modal visibility state

  // Input error state to track errors specific to token one and token two inputs
  const [inputError, setInputError] = useState({
    tokenOne: null,
    tokenTwo: null,
  });

  //Balance for token one
  const { data: balanceData, refetch: tokenoneRefetch } = useReadContract({
    functionName: "balanceOf",
    abi: SolulabTokenAbi,
    args: [address],
    address: tokenOne?.address || "0x0",
  });

  //Balance for token Two
  const { data: tokenTwobalanceData, refetch: tokenTwoRefetch } =
    useReadContract({
      functionName: "balanceOf",
      abi: SolulabTokenAbi,
      args: [address],
      address: tokenTwo?.address || "0x0",
    });

  const { data: nativBalance } = useBalance({
    address: address, // The contract address whose balance you want
  });

  //Change amount fucntion to set value on amount change for token one
  function changeAmount(e) {
    setTokenOneAmount(e.target.value);
    if (e.target.value) {
      if (Number(e.target.value) > 0) {
        handleChangeAmount(
          tokenOne,
          tokenTwo,
          e.target.value,
          setTokenTwoAmount
        );
      }
      if (
        Number(e.target.value) >
        Number(
          ETH_TOKENS_ONE.includes(tokenOne?.address)
            ? Number(nativBalance?.formatted)
            : !isPending && balanceData
            ? formatUnits(balanceData, tokenOne.decimals)
            : "0.00"
        )
      ) {
        setErrorMessage({ tokenOneAmount: "Insufficient balance" });
      } else {
        setErrorMessage({
          tokenOneAmount: null,
        });
      }
    } else {
      setTokenOneAmount(null);
      setTokenTwoAmount(null);
      handleChangeAmount(tokenOne, tokenTwo, 0, setTokenTwoAmount);
    }
  }

  //Change amount fucntion to set value on amount change for token two
  function changeTokenTwoAmount(e) {
    setTokenTwoAmount(e.target.value);
    if (e.target.value) {
      if (Number(e.target.value) > 0) {
        handleChangeAmount(
          tokenTwo,
          tokenOne,
          e.target.value,
          setTokenOneAmount
        );
      }
      if (
        Number(e.target.value) >
        Number(
          !isPending && balanceData
            ? formatUnits(balanceData, tokenOne.decimals)
            : "0.00"
        )
      ) {
        setErrorMessage({ tokenOneAmount: "Insufficient balance" });
      } else {
        setErrorMessage({
          tokenOneAmount: null,
        });
      }
    } else {
      handleChangeAmount(tokenTwo, tokenOne, 0, setTokenOneAmount);
      setTokenOneAmount(null);
      setTokenTwoAmount(null);
    }
  }

  const handleChangeAmount = useCallback(
    debounce((tokenTwo, tokenOne, amount, setTokenOneAmount) => {
      getAmount(tokenTwo, tokenOne, amount, setTokenOneAmount);
    }, 1000),
    [tokenOneAmount, tokenTwo, tokenOne]
  );

  function switchTokens() {
    // Store current token amounts in temporary variables
    const oneAmount = tokenOneAmount; // Amount of token one
    const twoAmount = tokenTwoAmount; // Amount of token two

    // Swap the amounts between the two tokens
    setTokenOneAmount(twoAmount); // Set token one amount to token two's amount
    setTokenTwoAmount(oneAmount); // Set token two amount to token one's amount

    // Store current tokens in temporary variables
    const one = tokenOne; // Token one details
    const two = tokenTwo; // Token two details

    // Swap the tokens between token one and token two
    setTokenOne(two); // Set token one to token two
    setTokenTwo(one); // Set token two to token one
    handleChangeAmount(two, one, twoAmount, setTokenTwoAmount); // Handle the amount change for the swapped tokens (to ensure amounts are updated correctly)
  }

  //modal open function
  function openModal(asset) {
    setChangeToken(asset);
    setIsSelectTokenOpen(true);
  }

  //chain modal open function
  function openChainModal(chain) {
    setChangeChain(chain);
    setIsSelectChainOpen(true);
  }

  //Check allowance value
  const { data, isPending } = useReadContract({
    abi: APPROVE_ABI,
    address: tokenOne?.address,
    functionName: "allowance",
    args: [props.address, RouterAddress],
  });
  const handleTransfer = async () => {
    setIsSwapLoading(true);
    let txHash = null;
    const tkn = Number(+tokenOneAmount); //convert amount in number
    const slipamount = tkn - calculateAmount(tkn, slippage); //slippage count
    // eslint-disable-next-line no-undef
    let totalPrice = BigInt(convertToDecimal(tkn, +tokenOne?.decimals));
    setErrorMessage({ common: "" });

    try {
      setTransationStatus("spendingCap");
      //checking selected token is ETH or not
      if (!ETH_TOKENS_ONE.includes(tokenOne?.address)) {
        //if token two is ETH then appove for token one
        if (!(totalPrice <= data)) {
          const allowanceHash = await writeContractAsync({
            abi: APPROVE_ABI,
            address: tokenOne?.address,
            functionName: "approve",
            args: [RouterAddress, convertToDecimal(+tkn, +tokenOne?.decimals)],
          });

          await client.waitForTransactionReceipt({
            confirmations: 1,
            hash: allowanceHash,
          });
        }
      }
      setTransationStatus("confirm"); // Set timeout state to true if the transaction takes longer than 60 seconds

      // ETH TO TOKEN SWAP
      if (ETH_TOKENS_ONE.includes(tokenOne.address)) {
        txHash = await writeContractAsync({
          //calling swap funtion of swapExactMATICForTokens if swappint ETH to token
          abi: RouterAbi,
          address: RouterAddress,
          functionName: "swapExactMATICForTokens",
          // eslint-disable-next-line no-undef
          value: BigInt(convertToDecimal(+tkn, +tokenOne?.decimals)),

          args: [
            convertToDecimal(slipamount, +tokenOne?.decimals),
            [tokenOne?.address, tokenTwo?.address],
            address,
            deadline,
          ],
        });
      } else if (ETH_TOKENS_TWO.includes(tokenTwo.address)) {
        //calling swap funtion of swapExactTokensForMATIC if swapping token to ETH
        txHash = await writeContractAsync({
          abi: RouterAbi,
          address: RouterAddress,
          functionName: "swapExactTokensForMATIC",
          args: [
            convertToDecimal(+tkn, +tokenOne?.decimals),
            convertToDecimal(tokenTwoAmount),
            [tokenOne?.address, tokenTwo?.address],
            address,
            deadline,
          ],
        });
      } else {
        //calling swap funtion of swapExactTokensForTokens if Both token ERC20

        const slip = tokenTwoAmount - calculateAmount(tokenTwoAmount, slippage);

        txHash = await writeContractAsync({
          abi: RouterAbi,
          address: RouterAddress,
          functionName: "swapExactTokensForTokens",
          args: [
            convertToDecimal(+tkn, +tokenOne?.decimals),
            convertToDecimal(slip, +tokenTwo?.decimals),
            [tokenOne?.address, tokenTwo?.address],
            address,
            deadline,
          ],
        });
      }
      setTransationStatus("submitting");
      //checking txHash response
      const res = await client.waitForTransactionReceipt({
        confirmations: 1,
        hash: txHash,
      });

      //checking status is success or not
      if (res.status === "success") {
        //data for sending in api
        const data = {
          transactionHash: res.transactionHash,
          accountWalletPublicAddress: props.address,
          token1: tokenOne?._id,
          token2: tokenTwo?._id,
          amountToken2: Number(tokenTwoAmount),
          amountToken1: Number(tokenOneAmount),
        };

        //API call for save swap transaction
        dispatch(AddSwapTransaction(data));
        setSwapSuccess(true);

        // Set timeout state to true if the transaction takes longer than 60 seconds
        setTimeout(() => {
          setSwapSuccess(false);
          setTokenOne(null);
          setTokenTwo(null);
          setTokenOneAmount(null);
          setTokenTwoAmount(null);
          setIsSwapLoading(false);
          setSlippageAmount(0);
          tokenTwoRefetch();
          tokenoneRefetch();
          setTransationStatus("");
          setIsOpen3(false);
        }, 10000);
      }
    } catch (error) {
      //error handling
      setTransationStatus("");
      setIsSwapLoading(false);
      setIsOpen3(false);
      setErrorMessage({
        common: error?.shortMessage || error?.message,
      });

      console.log({ error });
    } finally {
      //error handling
      setTransationStatus("");
      setIsSwapLoading(false);
    }
  };

  const handleSelectToken = (token) => {
    // Reset error message whenever a new token is selected
    setErrorMessage("");

    // Check which token is being changed (either tokenOne or tokenTwo)
    if (changeToken === 1) {
      // If changing tokenOne:
      setTokenOneAmount(null); // Reset token one amount
      setTokenTwoAmount(null); // Reset token two amount
      setSlippageAmount(0); // Reset slippage amount
      setTokenOne(token); // Set tokenOne to the selected token
      setTokenTwo(null); // Set tokenTwo to null since token two is not selected yet
    } else {
      // If changing tokenTwo:
      setTokenTwo(token); // Set tokenTwo to the selected token
      // Handle the amount calculation for tokenOne and tokenTwo after setting tokenTwo
      handleChangeAmount(tokenOne, token, tokenOneAmount, setTokenTwoAmount);
    }

    // Close the token selection modal after selecting a token
    setIsSelectTokenOpen(false);
  };

  const handleSelectChain = (chain) => {
    // Check which chain is being changed (either chainOne or chainTwo)
    if (changeChain === 1) {
      // If changing chainOne (sell chain):
      setSelectedChainOne(chain);
      // Reset tokens when chain changes as tokens are chain-specific
      setTokenOne(null);
      setTokenOneAmount(null);
      setTokenTwoAmount(null);
    } else {
      // If changing chainTwo (buy chain):
      setSelectedChainTwo(chain);
      // Reset token two when chain changes
      setTokenTwo(null);
      setTokenTwoAmount(null);
    }

    // Close the chain selection modal after selecting a chain
    setIsSelectChainOpen(false);
  };

  //Getting gas price for swap funtion
  const getGasPrice = async () => {
    let args = ETH_TOKENS_ONE.includes(tokenOne.address)
      ? [
          convertToDecimal(tokenOneAmount, +tokenOne?.decimals),
          [tokenOne?.address, tokenTwo?.address],
          address,
          deadline,
        ]
      : ETH_TOKENS_TWO.includes(tokenTwo.address)
      ? [
          convertToDecimal(+tokenOneAmount, +tokenOne?.decimals),
          convertToDecimal(tokenTwoAmount),
          [tokenOne?.address, tokenTwo?.address],
          address,
          deadline,
        ]
      : [
          convertToDecimal(+tokenOneAmount, +tokenOne?.decimals),
          convertToDecimal(tokenTwoAmount, +tokenTwo?.decimals),
          [tokenOne?.address, tokenTwo?.address],
          address,
          deadline,
        ];
    const gas = await client.getGasPrice({
      abi: RouterAbi,
      address: RouterAddress,
      functionName: ETH_TOKENS_ONE.includes(tokenOne.address)
        ? "swapExactMATICForTokens"
        : ETH_TOKENS_TWO.includes(tokenTwo.address)
        ? "swapExactTokensForMATIC"
        : "swapExactTokensForTokens",
      args: args,
    });

    setGasPrice(formatUnits(gas, +tokenOne?.decimals));
  };

  const validatePositiveInteger = (value, token) => {
    // Check if the value contains '+' or '-' anywhere in the string
    if (/[+-]/.test(value)) {
      setInputError((prev) => ({
        ...prev,
        [token]: "Please enter a valid numeric value without '+' or '-'.",
      }));
      return;
    }

    // Validate that the value is a positive number (including decimals)
    const isValid = /^[0-9]*\.?[0-9]+$/.test(value) && parseFloat(value) > 0;

    if (!isValid) {
      setInputError((prev) => ({
        ...prev,
        [token]: "Please enter a valid numeric value greater than 0.",
      }));
    } else {
      setInputError((prev) => ({
        ...prev,
        [token]: null, // Clear the error for valid input
      }));
    }
  };

  //Exchange rate funtion for 1 token
  const getExchangeRates = async () => {
    try {
      // Fetch token1 per token2
      const result1 = await client.readContract({
        abi: RouterAbi,
        address: RouterAddress,
        functionName: "getAmountsOut",
        args: [
          convertToDecimal(1, +tokenOne?.decimals)?.toString(),
          [tokenOne?.address, tokenTwo?.address],
        ],
      });

      const rate1 = formatUnits(result1[1], tokenTwo?.decimals);
      setAmountPerToken(rate1);

      // Fetch token2 per token1
    } catch (err) {
      console.error("Error fetching exchange rates:", err);
    }
  };

  useEffect(() => {
    getExchangeRates();
  }, [tokenOne, tokenTwo]);

  //get amount funtion for token value
  const getAmount = async (tkn1, tkn2, amount, setAmount) => {
    // setAmount(0);
    setgetAmountLoading(true);

    try {
      const result = await client.readContract({
        abi: RouterAbi,
        address: RouterAddress,
        functionName: "getAmountsOut",
        args: [
          convertToDecimal(amount, +tkn1?.decimals)?.toString(),
          [tkn1?.address, tkn2?.address],
        ],
      });
      setAmount(formatUnits(result[1], tkn2?.decimals));
      setSlippageAmount(
        calculateAmount(formatUnits(result[1], tkn2?.decimals), slippage)
      );

      setgetAmountLoading(false);
      return result;
    } catch (err) {
      setAmount(null);
      setgetAmountLoading(false);
      console.log(err);
      return 0;
    }
  };

  //useEffect for Get token api call
  useEffect(() => {
    if (isConnected) {
      dispatch(getSlippage("add"));
    }

    dispatch(tokenStats());
  }, []);

  //useEffect for Slippage value
  useEffect(() => {
    if (slippage) {
      setSlippageAmount(calculateAmount(tokenTwoAmount, slippage));
    }
  }, [slippage]);

  //useEffect for validation check
  useEffect(() => {
    if (tokenOneAmount && tokenTwoAmount) {
      validatePositiveInteger(tokenOneAmount, "tokenOne");
      validatePositiveInteger(tokenTwoAmount, "tokenTwo");
    }
  }, [tokenTwoAmount, tokenOneAmount]);

  useEffect(() => {
    // Set an interval to call the function every 5 minutes (300000ms)
    const intervalId = setInterval(() => {
      if (tokenOne && tokenTwo && !getAmountLoading) {
        handleChangeAmount(
          tokenOne,
          tokenTwo,
          tokenOneAmount,
          setTokenTwoAmount
        );
        getExchangeRates();
      }
    }, 60000); // 1 minutes interval

    // Call the function immediately when the component mounts

    // Cleanup: Clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [tokenOne, tokenTwo, tokenOneAmount]);

  return (
    <>
      <div
        className={`py-3 w-100 swapHead ${
          tokenDetails ? "swapHead-small" : ""
        }`}
      >
        <span>Swap Tokens Cross chain</span>
        <img
          src={settings}
          alt="settinngIcon"
          onClick={() => setOpenSettings(true)}
        />
      </div>

      <SettingsModal
        type="swap"
        open={openSettings}
        setOpenSettings={setOpenSettings}
      />

      <ConnectWalletModal
        title="Connect Wallet"
        open={isOpen}
        setIsconnect={setIsOpen}
      />

      {/* select token model  */}
      <SelectTokenModal
        tokenOne={tokenOne}
        isOpen={isSelectTokenOpen}
        onClose={() => {
          setIsSelectTokenOpen(false);
        }}
        onSelectToken={handleSelectToken}
        recentSearches={[]}
        tokens={tokenData}
        theme={Theme}
        changeToken={changeToken}
      />

      {/* select chain model  */}
      <SelectChainModal
        selectedChain={changeChain === 1 ? selectedChainOne : selectedChainTwo}
        isOpen={isSelectChainOpen}
        onClose={() => {
          setIsSelectChainOpen(false);
        }}
        onSelectChain={handleSelectChain}
        theme={Theme}
      />

      {/* Swapping model */}
      <Modal
        open={isOpen3}
        onCancel={() => {
          if (!isSwapLoading) {
            setIsSwapLoading(false);
            setIsOpen3(false);
          }
        }}
        footer={null}
        // closeIcon={<CloseOutlined className="modal-closeIcon" />}
        title={swapSuccess ? "" : "You're swapping"}
        width={400}
        style={{
          marginTop: swapSuccess && "150px",
        }}
        className={`swap-modal-main ${
          Theme === "light" ? "antd-light" : "antd-dark"
        }`}
        maskClosable={!isSwapLoading}
      >
        {swapSuccess ? (
          <>
            <SuccessBox
              tokenOne={tokenOne}
              transactionStatus="success"
              tokenTwo={tokenTwo}
              tokenOneAmount={tokenOneAmount}
              tokenTwoAmount={tokenTwoAmount}
              onClose={() => setIsOpen3(false)}
            />
          </>
        ) : (
          <div
            className={`swap-modal ${Theme === "light" ? "antd-light " : ""} `}
          >
            {/* Amount to Swap */}
            <div className="swap-amount">
              <div
                className={`swap-box ${Theme === "light" ? "bg-gray " : ""} `}
              >
                <Typography.Text className="swap-box-text">
                  {tokenOneAmount} {tokenOne?.ticker}
                </Typography.Text>
                <img
                  src={tokenOne?.img}
                  alt={tokenOne?.ticker}
                  className="token-icon"
                />
              </div>
              <Typography.Text className="swap-to">to</Typography.Text>
              <div
                className={`swap-box ${Theme === "light" ? "bg-gray " : ""} `}
              >
                <Typography.Text className="swap-box-text">
                  {tokenTwoAmount} {tokenTwo?.ticker}
                </Typography.Text>
                <img
                  src={tokenTwo?.img}
                  alt={tokenTwo?.ticker}
                  className="token-icon"
                />
              </div>
            </div>

            <Divider className="modal-divider" />
            {/* Fees Section */}
            <div
              className={`fees-section ${Theme === "light" ? "bg-gray " : ""} `}
            >
              <div className={`fees-row`}>
                <Typography.Text
                  className={` ${
                    Theme === "light" ? "bg-gray " : ""
                  } fees-leftText`}
                >
                  Network Fee{" "}
                  <Tooltip
                    className="tootip-icon"
                    overlayClassName="tooltip-card"
                    color={Theme === "dark" ? "#23242F" : "#F3F4F6"}
                    placement="topLeft"
                    arrowPointAtCenter={true}
                    title="This is the cost to process your transaction on the blockchain. Payfunds does not receive any share of these fees."
                  >
                    <InfoCircleFilled
                      style={{
                        color: "#8B8CA7",
                        fontSize: "14px",
                        marginLeft: "4px",
                      }}
                    />
                  </Tooltip>
                </Typography.Text>
                <Typography.Text className={`fees-rightText`}>
                  {gasPrice} ETH
                </Typography.Text>
              </div>
              {/* <div className={`fees-row`}>
                <Typography.Text className={`  fees-leftText`}>
                  Fee
                  <Tooltip
                    className="tootip-icon"
                    overlayClassName="tooltip-card"
                    placement="topLeft"
                    arrowPointAtCenter={true}
                    title="Fees are applied to ensure the best experience with Payfunds, and have already been factored into this quote."
                  >
                    <InfoCircleOutlined
                      // className={`${Theme === "light" ? "antd-light" : ""} `}
                      style={{
                        //   color: "#888",
                        fontSize: "14px",
                        marginLeft: "4px",
                      }}
                    />
                  </Tooltip>
                </Typography.Text>
                <Typography.Text className={`  fees-rightText`}>
                  0.005 POL ($6.95 USD)
                </Typography.Text>
              </div> */}
              <div className={`fees-row`}>
                <Typography.Text className={` fees-leftText`}>
                  Rate
                </Typography.Text>
                <Typography.Text className={`  fees-rightText`}>
                  1 {tokenOne?.ticker} = {amountPerToken} {tokenTwo?.ticker}
                </Typography.Text>
              </div>
              <div className="fees-row">
                <Typography.Text className={` fees-leftText`}>
                  Max Slippage{" "}
                  <Tooltip
                    color={Theme === "dark" ? "#23242F" : "#F3F4F6"}
                    title={
                      <div className="slippage-tooltip">
                        <span>
                          If the price slips any further, your transaction will
                          revert. Below is the minimum amount you are guaranteed
                          to receive.
                        </span>
                        {/* <div className="warn">
                          <WarningOutlined
                            twoToneColor="#ffa500"
                            fontSize="12"
                          />
                          Slippage may be higher than necessary
                        </div> */}
                        <div
                          className={`slippage-value-box `}
                          style={{
                            backgroundColor: Theme === "dark" ? "" : "#fff ",
                          }}
                        >
                          <div>Receive at least</div>
                          <div className="slippage-value">
                            {tokenTwoAmount ||
                              0 - calculateAmount(tokenTwoAmount, slippage) ||
                              0}{" "}
                            {tokenTwo?.ticker}
                          </div>
                        </div>
                      </div>
                    }
                    className="tootip-icon"
                    overlayClassName="tooltip-card max-w-[400px]"
                    placement="topLeft"
                  >
                    <InfoCircleFilled
                    // className={`${Theme === "light" ? "antd-light" : ""} `}
                    />
                  </Tooltip>
                </Typography.Text>
                <Typography.Text className={` fees-rightText`}>
                  {slippage || 0}%
                </Typography.Text>
              </div>
              <Typography.Text className={`guranteed-feesText`}>
                You are guaranteed to receive: {tokenTwoAmount - slippageAmount}{" "}
                {tokenTwo?.ticker}
              </Typography.Text>
            </div>
            {isSwapLoading && <NoteBox />}
            {/* Swap Button */}
            <Button
              // type="primary"
              className="swapButton h-auto  swapBtnLight"
              onClick={handleTransfer}
              disabled={isSwapLoading || getAmountLoading}
            >
              {getAmountLoading ? (
                <>
                  <FadeLoader size={22} />
                  Finalizing Quote
                </>
              ) : isSwapLoading ? (
                <>
                  <FadeLoader />
                  {transactionStatus === "spendingCap"
                    ? "Confirm spending cap request in wallet"
                    : transactionStatus === "confirm"
                    ? "Confirm transaction in wallet"
                    : transactionStatus === "submitting"
                    ? "Swapping in progress"
                    : "Swapping in progress"}
                </>
              ) : (
                "Swap"
              )}
            </Button>
          </div>
        )}
      </Modal>
      <div
        className={`${Theme === "dark" ? "tradeBox" : "tradeBox-light"}`}
        aria-disabled={isPending}
      >
        <div className="inputs">
          <div className="inputs_top d-flex flex-column gap-2">
            <div className="inputs_label d-flex justify-content-between ">
              <div className="inputs_label_left">Sell --</div>
              <div className="inputs_label_right" onClick={() => openModal(1)}>
                {tokenOne?.img && (
                  <img
                    src={tokenOne?.img}
                    alt="currencyIcon"
                    width={"14px"}
                    height={"14px"}
                  />
                )}
                <span>{tokenOne?.ticker || "Select Token"}</span>
                <img
                  src={Theme === "dark" ? dropDownW : dropDownB}
                  alt="arrowIcon"
                />
              </div>
            </div>
            {/* Chain selector for sell/source chain */}
            <div className="inputs_label d-flex justify-content-between">
              <div className="inputs_label_left" style={{ fontSize: "12px", color: "#8B8CA7" }}>From Chain</div>
              <div className="inputs_label_right" onClick={() => openChainModal(1)} style={{ cursor: "pointer" }}>
                {selectedChainOne?.img && (
                  <img
                    src={selectedChainOne?.img}
                    alt="chainIcon"
                    width={"14px"}
                    height={"14px"}
                  />
                )}
                <span style={{ fontSize: "12px" }}>{selectedChainOne?.name || "Select Chain"}</span>
                <img
                  src={Theme === "dark" ? dropDownW : dropDownB}
                  alt="arrowIcon"
                  width={"10px"}
                  height={"10px"}
                />
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <Input
                placeholder="0.00"
                inputMode="decimal"
                min={0}
                value={tokenOneAmount}
                onChange={(e) => {
                  validatePositiveInteger(e.target.value, "tokenOne");
                  changeAmount(e);
                }}
                className={` text-center  mb-0 ${
                  Theme === "dark" ? "swapInput" : "swapInputLight"
                }`}
                onClick={(e) => {
                  if (!tokenOneAmount && !tokenOne) {
                    openModal(1);
                  }
                }}
              />
              {inputError.tokenOne && (
                <div className="inputError mt-1">{inputError.tokenOne}</div>
              )}
              {!isConnected && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    cursor: "pointer",
                    background: "trasparent",
                  }}
                  onClick={() => setIsOpen(true)}
                />
              )}

              <div className="addLiquiCard-balance">
                <span>
                  Balance:{" "}
                  {ETH_TOKENS_ONE.includes(tokenOne?.address)
                    ? Number(nativBalance?.formatted)
                    : !isPending && balanceData
                    ? formatUnits(balanceData, tokenOne?.decimals)
                    : "0.00"}{" "}
                  {tokenOne?.ticker}{" "}
                  <span
                    style={{ cursor: "pointer", color: "#c95454" }}
                    onClick={() => {
                      setTokenOneAmount(
                        ETH_TOKENS_ONE.includes(tokenOne?.address)
                          ? Number(nativBalance?.formatted)
                          : !isPending && balanceData
                          ? formatUnits(balanceData, tokenOne?.decimals)
                          : null
                      );
                      if (balanceData) {
                        handleChangeAmount(
                          tokenOne,
                          tokenTwo,
                          formatUnits(balanceData, tokenOne?.decimals),
                          setTokenTwoAmount
                        );
                      }
                    }}
                  >
                    MAX
                  </span>
                </span>
                {errorMessage?.tokenOneAmount && (
                  <span
                    className="errorBox"
                    style={{ fontSize: "12px", color: "#c95454" }}
                  >
                    - {errorMessage?.tokenOneAmount || ""}
                  </span>
                )}
              </div>
            </div>
          </div>
          <img
            src={Theme === "dark" ? down : downB}
            onClick={() => {
              switchTokens();
            }}
            alt="down_arrow"
            width={"30px"}
            height={"30px"}
            className="mx-auto "
            style={{
              mixBlendMode: Theme === "dark" ? "" : "",
              cursor: "pointer",
            }}
          />
          <div className="inputs_top d-flex flex-column gap-2">
            <div className="inputs_label d-flex justify-content-between">
              <div className="inputs_label_left">Buy --</div>
              <div className="inputs_label_right" onClick={() => openModal(2)}>
                {tokenTwo?.img && (
                  <img
                    src={tokenTwo?.img}
                    alt="currencyIcon"
                    width={"14px"}
                    height={"14px"}
                  />
                )}
                <span>{tokenTwo?.ticker || "Select Token"}</span>
                <img
                  src={Theme === "dark" ? dropDownW : dropDownB}
                  alt="arrowIcon"
                />
              </div>
            </div>
            {/* Chain selector for buy/destination chain */}
            <div className="inputs_label d-flex justify-content-between">
              <div className="inputs_label_left" style={{ fontSize: "12px", color: "#8B8CA7" }}>To Chain</div>
              <div className="inputs_label_right" onClick={() => openChainModal(2)} style={{ cursor: "pointer" }}>
                {selectedChainTwo?.img && (
                  <img
                    src={selectedChainTwo?.img}
                    alt="chainIcon"
                    width={"14px"}
                    height={"14px"}
                  />
                )}
                <span style={{ fontSize: "12px" }}>{selectedChainTwo?.name || "Select Chain"}</span>
                <img
                  src={Theme === "dark" ? dropDownW : dropDownB}
                  alt="arrowIcon"
                  width={"10px"}
                  height={"10px"}
                />
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <Input
                placeholder="0.00"
                inputMode="decimal"
                onClick={(e) => {
                  if (!tokenTwoAmount && !tokenTwo) {
                    openModal(2);
                  }
                }}
                value={tokenTwoAmount}
                onChange={(e) => {
                  validatePositiveInteger(e.target.value, "tokenTwo");
                  changeTokenTwoAmount(e);
                }}
                // disabled={tokenTwo?.symbol === "Select Token"} // Disable input if no token is selected
                className={`text-center mb-0 ${
                  Theme === "dark" ? "swapInput" : "swapInputLight"
                }`}
              />
              {inputError.tokenOne && (
                <div className="inputError mt-1">{inputError.tokenTwo}</div>
              )}
              {!isConnected && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    cursor: "pointer",
                    background: "trasparent", // Ensure it's invisible but clickable
                  }}
                  onClick={() => setIsOpen(true)} // Open dropdown on click
                />
              )}
              <div className="addLiquiCard-balance">
                <span>
                  Balance:{" "}
                  {ETH_TOKENS_TWO.includes(tokenTwo?.address)
                    ? Number(nativBalance?.formatted)
                    : !isPending && tokenTwobalanceData
                    ? formatUnits(tokenTwobalanceData, tokenTwo?.decimals)
                    : "0.00"}{" "}
                  {tokenTwo?.ticker}{" "}
                </span>
              </div>
              {errorMessage?.common && (
                <div className="errorBox mt-2"> {errorMessage?.common}</div>
              )}
            </div>
          </div>
        </div>

        {!isConnected ? (
          <Button
            className={`swapButton h-auto swapBtnLight`}
            onClick={() => setIsOpen(true)}
          >
            Connect your Wallet
          </Button>
        ) : (
          <Button
            className={`swapButton h-auto  swapBtnLight`}
            disabled={
              !tokenOneAmount ||
              errorMessage?.tokenOneAmount ||
              !!inputError.tokenOne ||
              !!inputError.tokenTwo ||
              getAmountLoading
            }
            onClick={() => {
              if (
                ETH_TOKENS_ONE.includes(tokenOne?.address)
                  ? Number(tokenOneAmount) <= Number(nativBalance?.formatted)
                  : Number(tokenOneAmount) <=
                    formatUnits(balanceData || 0, tokenOne?.decimals)
              ) {
                setErrorMessage({ common: "" });

                if (tokenOneAmount && tokenTwoAmount) {
                  getGasPrice();
                  setIsOpen3(true);
                } else if (!tokenTwo) {
                  setErrorMessage({ common: "Please select token" });
                } else {
                  setErrorMessage({ common: "Please enter token amount" });
                }
              } else {
                setErrorMessage({
                  common: "Please add amount less than your balance or equal",
                });
              }
            }}
          >
            {getAmountLoading ? (
              <>
                <FadeLoader size={22} />
                Finalizing Quote
              </>
            ) : !tokenTwo ? (
              "Select Token"
            ) : !tokenOneAmount ? (
              "Enter an Amount"
            ) : (
              "Proceed"
            )}
          </Button>
        )}
      </div>
    </>
  );
}

export default SwapModalCross;
