/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useState } from "react";
import useUserContext from "../../Context/useUserContext";
import { formatUnits } from "ethers";
import { Button, Input } from "antd";
import { PlusCircleOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useGlobalChain } from "../../Context/GlobalChainContext/GlobalChainContext";
import { AddLiquidityTransaction, tokenStats } from "../../store/actions";
import axiosMain from "../../http/axios/axios_main";
import {
  useAccount,
  useBalance,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { APPROVE_ABI, RouterAbi, SolulabTokenAbi } from "../../contract";
import {
  ETH_TOKENS_ONE,
  ETH_TOKENS_TWO,
  FactoryAddress,
  RouterAddress,
} from "../../contract/address";
import {
  calculateAmount,
  client,
  convertToDecimal,
  deadline,
  debounce,
} from "../../helper/func";
import { createPublicClient, http, parseUnits } from "viem";
import { mainnet } from "viem/chains";
import RecieveModal from "../Model/RecieveModal";
import TransactionProgressModal from "../Model/TransactionProgressModal";
import dropDownW from "../../assets/images/downWhite.svg";
import dropDownB from "../../assets/images/downblack.svg";
import { useParams } from "react-router-dom";
import { SelectTokenModal } from "../Model/TokenSelectModel";

const AddLiquidityCard = ({
  setOpen,
  isConnected,
  createPair = false,
  poolData,
}) => {
  const { id } = useParams(); // Get the id parameter from the URL (usually used to fetch or identify a specific resource)

  const dispatch = useDispatch(); // Dispatch function from Redux to dispatch actions to the store (e.g., updating state, fetching data)

  const { Theme } = useUserContext(); // Access the user theme context (this could be light/dark mode or other user-specific UI settings)
  const { selectedChain, supportedChains } = useGlobalChain(); // Get chain info from global context

  const { slippage } = useSelector((state) => state.slippage); // Access the slippage value from the Redux store (likely for token swap/slippage tolerance settings)

  const { tokenData } = useSelector((state) => state.token); // Access the token data from the Redux store (could contain available tokens, user balances, etc.)

  const { address } = useAccount(); // Get the connected user's wallet address using the `useAccount` hook (part of web3 or wallet connection)

  const { writeContractAsync } = useWriteContract(); // Hook for interacting with smart contracts (e.g., writing to the blockchain asynchronously)

  const [token1PerToken2, setToken1PerToken2] = useState(null); // Stores the value of token1 in terms of token2
  const [token2PerToken1, setToken2PerToken1] = useState(null); // Stores the value of token2 in terms of token1
  const [isSelectTokenOpen, setIsSelectTokenOpen] = useState(false); // Modal visibility state to control if the token selection modal is open or closed
  const [availableTokens, setAvailableTokens] = useState([]); // Stores the list of available tokens from the backend
  const [tokenLoading, setTokenLoading] = useState(true); // Loading state for token fetching
  const [balanceLoading, setBalanceLoading] = useState(false); // Loading state for balance fetching
  const [tokenBalances, setTokenBalances] = useState({}); // Store balances from backend
  // Remove local selectedChain state since we're using global chain context

  const [selectedTokenOne, setSelectedTokenOne] = useState(null); // Stores the selected token for the first token input (e.g., token one in the swap)
  const [selectedTokenTwo, setSelectedTokenTwo] = useState(null); // Stores the selected token for the second token input (e.g., token otwone in the swap)

  const [changeToken, setChangeToken] = useState(1); // State to track which token the user is currently changing (1 = tokenOne, 2 = tokenTwo)

  const [tokenOneAmount, setTokenOneAmount] = useState(null); // Amount state for the first token (amount of tokenOne)

  const [tokenTwoAmount, setTokenTwoAmount] = useState(null); // Amount state for the second token (amount of tokenTwo)

  const [executionTime, setExecutionTime] = useState(null); // State to track the execution time of the transaction (likely for estimating or showing time remaining)

  const [open2, setOpen2] = useState(false); // State to control visibility of a secondary modal (open/close logic for a second modal)

  const [transactionModalOpen, setTransactionModalOpen] = useState(false); // Transaction modal visibility state, showing whether the transaction modal is open or closed

  const [transactionStatus, setTransationStatus] = useState(""); // State to track the status of the transaction (e.g., success, failure, pending)

  const [errorMessage, setErrorMessage] = useState(""); // Stores any error messages related to the swap, transaction, or input fields

  const [getAmountLoading, setgetAmountLoading] = useState(false); // Loading state for getting the token amount (this could be a flag to show a loading spinner while fetching data)

  // Tracks errors in the token input fields (e.g., invalid input for tokenOne or tokenTwo amounts)
  const [inputError, setInputError] = useState({
    tokenOne: null,
    tokenTwo: null,
  });

  //useeffect to fetch token data
  useEffect(() => {
    fetchAvailableTokens(); // Fetch tokens from backend
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChain]); // Refetch when global selected chain changes

  // Helper function to get balance for a specific token
  const getTokenBalance = (token) => {
    if (!token) return "0.00";
    
    // For native tokens, use wagmi balance
    if (ETH_TOKENS_ONE.includes(token.address) || ETH_TOKENS_TWO.includes(token.address)) {
      return nativBalance?.formatted ? Number(nativBalance.formatted).toFixed(4) : "0.00";
    }
    
    // For other tokens, use backend balance
    return tokenBalances[token.address] || "0.00";
  };

  // Fetch balances for selected tokens
  useEffect(() => {
    if (!address || !selectedChain || (!selectedTokenOne && !selectedTokenTwo)) {
      return;
    }

    const fetchBalances = async () => {
      setBalanceLoading(true);
      try {
        const tokensToFetch = [];
        
        if (selectedTokenOne) {
          tokensToFetch.push({
            address: selectedTokenOne.address,
            symbol: selectedTokenOne.symbol,
            chainId: selectedChain.id,
            decimals: selectedTokenOne.decimals
          });
        }
        
        if (selectedTokenTwo) {
          tokensToFetch.push({
            address: selectedTokenTwo.address,
            symbol: selectedTokenTwo.symbol,
            chainId: selectedChain.id,
            decimals: selectedTokenTwo.decimals
          });
        }

        if (tokensToFetch.length === 0) {
          setBalanceLoading(false);
          return;
        }

        console.log('Fetching balances for selected tokens:', tokensToFetch);
        
        const response = await axiosMain.post('/api/v1/token/get-balances', {
          address,
          tokens: tokensToFetch
        });

        if (response.data && response.data.isSuccess && response.data.data) {
          setTokenBalances(response.data.data);
          console.log('Received balances:', response.data.data);
        }
      } catch (error) {
        console.error('Error fetching balances:', error);
      } finally {
        setBalanceLoading(false);
      }
    };

    fetchBalances();
  }, [address, selectedChain, selectedTokenOne, selectedTokenTwo]);

  //function to fetch tokens from backend
  const fetchAvailableTokens = async () => {
    setTokenLoading(true);
    try {
      console.log('Fetching tokens for chain:', selectedChain?.name);
      const response = await axiosMain.get('/api/v1/token/get-token-to-display');
      if (response.data && response.data.isSuccess && response.data.data) {
        const transformedTokens = response.data.data.map((token) => ({
          _id: token.address, // Use address as ID since we need it for filtering
          name: token.data.name,
          symbol: token.data.symbol,
          address: token.address,
          img: token.data.uri,
          image: token.data.uri, // Add image for compatibility
          decimals: token.data.decimals,
          chain: token.data.chain,
          chainId: token.data.chainId,
          ticker: token.data.symbol
        }));

        console.log('All transformed tokens:', transformedTokens);

        // Filter tokens by global selected chain
        const filteredTokens = selectedChain 
          ? transformedTokens.filter(token => token.chain === selectedChain.name)
          : transformedTokens;

        console.log('Filtered tokens for chain', selectedChain?.name, ':', filteredTokens);
        setAvailableTokens(filteredTokens);
      }
    } catch (err) {
      console.error("Error fetching tokens:", err.message);
      setAvailableTokens([]);
    } finally {
      setTokenLoading(false);
    }
  };

  //function to create menu of token
  const createMenuItems = (excludeToken) => {
    // If tokens are still loading, return empty array
    if (tokenLoading) return [];
    
    console.log('Available tokens:', availableTokens);
    console.log('Selected chain:', selectedChain);
    console.log('Exclude token:', excludeToken);
    
    // Filter tokens by global selected chain and exclude the selected token
    const filteredTokens = availableTokens.filter(token => {
      const matchesChain = token.chain === selectedChain?.name;
      const notExcluded = token.address !== excludeToken?.address;
      console.log(`Token ${token.symbol}: chain=${token.chain}, selectedChain=${selectedChain?.name}, matchesChain=${matchesChain}, notExcluded=${notExcluded}`);
      return matchesChain && notExcluded;
    });
    
    console.log('Filtered tokens for menu:', filteredTokens);
    return filteredTokens;
  };

  // Chain selection is now handled globally through the navbar

  //get pair address hook using two token address
  const { data: pairContractoftokens, refetch: pairRefetch } = useReadContract({
    functionName: "getPair",
    abi: [
      {
        inputs: [
          {
            internalType: "address",
            name: "tokenA",
            type: "address",
          },
          {
            internalType: "address",
            name: "tokenB",
            type: "address",
          },
        ],
        name: "getPair",
        outputs: [
          {
            internalType: "address",
            name: "",
            type: "address",
          },
        ],
        stateMutability: "view",
        type: "function",
      },
    ],
    args: [selectedTokenOne?.address, selectedTokenTwo?.address],
    address: FactoryAddress,
  });

  //get Reserves balance using pair contract
  const { data: reserves, refetch: reservesRefetch } = useReadContract({
    functionName: "getReserves",
    abi: SolulabTokenAbi,
    address:
      pairContractoftokens ||
      (poolData && poolData?.pool_id?.pairContract) ||
      "0x0",
  });

  //get token one address of pair using pair contract
  const { data: tokenoneadd } = useReadContract({
    functionName: "token0",
    abi: SolulabTokenAbi,
    address:
      (poolData && poolData?.pool_id?.pairContract) ||
      pairContractoftokens ||
      "0x0",
  });

  const { data: nativBalance } = useBalance({
    address: address, // The contract address whose balance you want
  });

  //get balance of token one
  const {
    data: balanceData,
    isPending,
    refetch: refetchTKOne,
  } = useReadContract({
    functionName: "balanceOf",
    abi: SolulabTokenAbi,
    args: [address],
    address: selectedTokenOne?.address || "0x0",
  });

  //get balance of token two
  const {
    data: balanceDatatkn2,
    isTkn2Pending,
    refetch: refetchTKTwo,
  } = useReadContract({
    functionName: "balanceOf",
    abi: SolulabTokenAbi,
    args: [address],
    address: selectedTokenTwo?.address || "0x0",
  });

  const handleSelectToken = async (token) => {
    console.log('Selecting token:', token);
    console.log('Selected chain:', selectedChain);
    
    // Ensure the token is from the selected chain
    if (token.chain !== selectedChain?.name) {
      setErrorMessage("Selected token must be from the selected chain");
      return;
    }

    // Check if the user is selecting tokenOne or tokenTwo based on the `changeToken` state
    if (changeToken === 1) {
      setTokenOneAmount(null); // Reset the amount of tokenOne since a new token is selected
      setTokenTwoAmount(null); // Reset the amount of tokenTwo as it will need to be recalculated
      setSelectedTokenOne(token); // Set tokenOne to the selected token
      
      // If tokenTwo exists and is from a different chain, reset it
      if (selectedTokenTwo && selectedTokenTwo.chain !== token.chain) {
        setSelectedTokenTwo(null);
      }
    } else {
      // If selecting tokenTwo:
      // Ensure tokenTwo is from the same chain as tokenOne
      if (selectedTokenOne && token.chain !== selectedTokenOne.chain) {
        setErrorMessage("Both tokens must be from the same chain");
        return;
      }

      setSelectedTokenTwo(token); // Set tokenTwo to the selected token
      await pairRefetch();
      await reservesRefetch();

      // If tokenOne is selected and an amount is entered for tokenOne, calculate the amount for tokenTwo
      if (selectedTokenOne && tokenOneAmount) {
        getExchangeRates(); // Fetch exchange rates for the new token selection
        handleChangeAmount(
          selectedTokenOne, // tokenOne
          token, // tokenTwo
          tokenOneAmount, // amount for tokenOne
          setTokenTwoAmount // function to set the amount for tokenTwo
        );
      }
    }

    // Clear any error messages
    setErrorMessage("");
    // Close the token selection modal after selecting a token
    setIsSelectTokenOpen(false);
  };

  //function for add liquidity
  const handleTransfer = async () => {
    //timer start
    const startTime = performance.now();
    const tkn = Number(+tokenOneAmount); //convert in to number
    const tkn2 = Number(+tokenTwoAmount);

    //slippage calculation
    const minTkn1 = calculateAmount(tkn, slippage);
    const minTkn2 = calculateAmount(tkn2, slippage);

    let txHash = {};
    //checking token one is ETH or not
    if (
      ETH_TOKENS_ONE.includes(selectedTokenOne?.address)
        ? Number(convertToDecimal(+tkn, +selectedTokenOne?.decimals)) <
          Number(nativBalance?.value)
        : Number(convertToDecimal(+tkn, +selectedTokenOne?.decimals)) <
          Number(balanceData)
    ) {
      setTransationStatus("spendingCap");
      setErrorMessage("");
      try {
        let poolId = null;
        setTransactionModalOpen(true);

        //checking token one and token two is ETH or not

        if (
          ETH_TOKENS_ONE.includes(selectedTokenOne.address) ||
          ETH_TOKENS_TWO.includes(selectedTokenTwo.address)
        ) {
          // Approve Token Two if one is ETH else approve one
          const allowanceHash2 = await writeContractAsync({
            abi: ETH_TOKENS_ONE.includes(selectedTokenOne.address)
              ? APPROVE_ABI
              : APPROVE_ABI,
            address: ETH_TOKENS_ONE.includes(selectedTokenOne.address)
              ? selectedTokenTwo?.address
              : selectedTokenOne?.address,
            functionName: "approve",
            args: [
              RouterAddress,
              ETH_TOKENS_ONE.includes(selectedTokenOne.address)
                ? convertToDecimal(+tkn2, +selectedTokenTwo?.decimals)
                : convertToDecimal(+tkn, +selectedTokenOne?.decimals),
            ],
          });

          await client.waitForTransactionReceipt({
            confirmations: 1,
            hash: allowanceHash2,
          });
        } else {
          // Approve Token One
          const allowanceHash = await writeContractAsync({
            abi: APPROVE_ABI,
            address: selectedTokenOne?.address,
            functionName: "approve",
            args: [
              RouterAddress,
              convertToDecimal(+tkn, +selectedTokenOne?.decimals),
            ],
          });

          // Approve Token Two
          const allowanceHash2 = await writeContractAsync({
            abi: APPROVE_ABI,
            address: selectedTokenTwo?.address,
            functionName: "approve",
            args: [
              RouterAddress,
              convertToDecimal(+tkn2, +selectedTokenTwo?.decimals),
            ],
          });

          // Wait for both approvals
          await client.waitForTransactionReceipt({
            confirmations: 1,
            hash: allowanceHash,
          });

          await client.waitForTransactionReceipt({
            confirmations: 1,
            hash: allowanceHash2,
          });
        }

        setTransationStatus("confirming");
        if (
          ETH_TOKENS_ONE.includes(selectedTokenOne.address) ||
          ETH_TOKENS_TWO.includes(selectedTokenTwo.address)
        ) {
          //checking which token is ETH respectivly send the value in args abd  Add Liquidity for ETH-TOKENS
          txHash = await writeContractAsync({
            abi: RouterAbi,
            address: RouterAddress,
            functionName: "addLiquidityMATIC",
            value: ETH_TOKENS_ONE.includes(selectedTokenOne.address)
              ? // eslint-disable-next-line no-undef
                convertToDecimal(+tkn, +selectedTokenOne?.decimals)
              : // eslint-disable-next-line no-undef
                convertToDecimal(+tkn2, +selectedTokenTwo?.decimals),
            args: [
              ETH_TOKENS_ONE.includes(selectedTokenOne.address)
                ? selectedTokenTwo?.address
                : selectedTokenOne?.address,

              ETH_TOKENS_ONE.includes(selectedTokenOne.address)
                ? convertToDecimal(+tkn2, +selectedTokenTwo?.decimals)
                : convertToDecimal(+tkn, +selectedTokenOne?.decimals),

              ETH_TOKENS_ONE.includes(selectedTokenOne.address)
                ? convertToDecimal(
                    (tkn2 - minTkn2).toFixed(selectedTokenTwo?.decimals),
                    +selectedTokenTwo?.decimals
                  )
                : convertToDecimal(
                    (tkn - minTkn1).toFixed(selectedTokenOne?.decimals),
                    +selectedTokenOne?.decimals
                  ),

              ETH_TOKENS_ONE.includes(selectedTokenOne.address)
                ? convertToDecimal(
                    (tkn - minTkn1).toFixed(selectedTokenOne.decimals),
                    +selectedTokenOne?.decimals
                  )
                : convertToDecimal(
                    (tkn2 - minTkn2).toFixed(selectedTokenTwo.decimals),
                    +selectedTokenTwo?.decimals
                  ),

              address,

              deadline,
            ],
          });
        } else {
          // Add Liquidity for TOKENS if both are ERC20 token
          txHash = await writeContractAsync({
            abi: RouterAbi,
            address: RouterAddress,
            functionName: "addLiquidity",
            args: [
              selectedTokenOne?.address,
              selectedTokenTwo?.address,
              convertToDecimal(+tkn, +selectedTokenOne?.decimals),
              convertToDecimal(+tkn2, +selectedTokenTwo?.decimals),
              convertToDecimal(+minTkn1, +selectedTokenOne?.decimals),
              convertToDecimal(+minTkn2, +selectedTokenTwo?.decimals),
              address,
              deadline,
            ],
          });
        }

        setTransationStatus("submitting");
        // Wait for the addLiquidity transaction to complete
        const res = await client.waitForTransactionReceipt({
          confirmations: 1,
          hash: txHash,
        });

        if (res.status === "success") {
          setTransationStatus("success");
          //api for save the transaction details
          const apiData = {
            transactionHash: res.transactionHash,
            accountWalletPublicAddress: address,
            token1: selectedTokenOne._id,
            token2: selectedTokenTwo._id,
            amountToken2: Number(tokenTwoAmount),
            amountToken1: Number(tokenOneAmount),
            type: "Add",
          };

          if (poolId) {
            apiData.pool_id = poolId;
          }

          dispatch(AddLiquidityTransaction(apiData));

          setTimeout(() => {
            handleClose();
          }, 10000);
        }
      } catch (error) {
        //error handling
        console.log({ error });
        setTransationStatus("failed");
        setErrorMessage(error?.shortMessage || error?.message);
      } finally {
        const endTime = performance.now();
        const timeTaken = endTime - startTime;
        setExecutionTime(timeTaken.toFixed(2));
      }
    } else {
      // setIsLoading(false);
      setTransationStatus("failed");
      setErrorMessage("Insufficient balance,Please check.");
    }
  };

  //handle on close and resetting data
  const handleClose = () => {
    setTransactionModalOpen(false);
    setOpen2(false);
    setTokenOneAmount(null);
    setTokenTwoAmount(null);
    refetchTKOne();
    refetchTKTwo();
    if (!id) {
      setSelectedTokenOne(null);
      setSelectedTokenTwo(null);
    }
    setOpen2(false);
  };

  //open modal function
  const openModal = (asset) => {
    setChangeToken(asset);
    setIsSelectTokenOpen(!isSelectTokenOpen);
  };

  //change amount of token one
  function changeAmount(e) {
    if (e.target.value) {
      setTokenOneAmount(e.target.value);
      handleChangeAmount(
        selectedTokenOne,
        selectedTokenTwo,
        e.target.value,
        setTokenTwoAmount
      );

      if (
        Number(e.target.value) >
        Number(
          ETH_TOKENS_ONE.includes(selectedTokenOne?.address)
            ? Number(nativBalance?.formatted)
            : !isPending && balanceData
            ? formatUnits(balanceData, selectedTokenOne?.decimals)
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
    }
  }

  //change amount of token two
  function changeTokenTwoAmount(e) {
    if (e.target.value) {
      setTokenTwoAmount(e.target.value);
      handleChangeAmount(
        selectedTokenTwo,
        selectedTokenOne,
        e.target.value,
        setTokenOneAmount
      );
      if (
        Number(e.target.value) >
        Number(
          ETH_TOKENS_ONE.includes(selectedTokenTwo?.address)
            ? Number(nativBalance?.formatted)
            : !isPending && balanceDatatkn2
            ? formatUnits(balanceDatatkn2, selectedTokenTwo?.decimals)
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
    }
  }

  //get amount api for token value
  const getAmount = async (tkn1, tkn2, amount, setAmount) => {
    setgetAmountLoading(true);
    try {
      if (tkn1 && tkn2 && amount) {
        const response = await axiosMain.post('/api/v1/token/get-quote', {
          tokenIn: tkn1.address,
          tokenOut: tkn2.address,
          amountIn: parseUnits(amount, tkn1.decimals).toString(),
          reserves: {
            reserve0: reserves[0].toString(),
            reserve1: reserves[1].toString()
          },
          tokenInIsToken0: tkn1.address === tokenoneadd
        });

        if (response.data && response.data.isSuccess) {
          const result = response.data.data.quote;
          setAmount(formatUnits(result, tkn2.decimals));
          return result;
        }
      }
      return 0;
    } catch (err) {
      console.error("Error getting quote:", err);
      return 0;
    } finally {
      setgetAmountLoading(false);
    }
  };

  //debounce for get amount function
  // const handleChangeAmount = debounce(
  //   (tokenTwo, tokenOne, amount, setTokenOneAmount) => {
  //     getAmount(tokenTwo, tokenOne, amount, setTokenOneAmount);
  //   },
  //   1000
  // );
  const handleChangeAmount = useCallback(
    debounce((tokenTwo, tokenOne, amount, setAmount) => {
      getAmount(tokenTwo, tokenOne, amount, setAmount);
    }, 1000),
    [reserves]
  );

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

  //useeffect for reserve reeftch
  useEffect(() => {
    if (pairContractoftokens) {
      reservesRefetch();
    }
  }, [pairContractoftokens]);
  //fetching exchangeRates of tokens
  //get Exchange rate api
  const getExchangeRates = async () => {
    try {
      if (!selectedTokenOne || !selectedTokenTwo || !reserves) return;

      const response = await axiosMain.post('/api/v1/token/get-exchange-rates', {
        token1: {
          address: selectedTokenOne.address,
          decimals: selectedTokenOne.decimals
        },
        token2: {
          address: selectedTokenTwo.address,
          decimals: selectedTokenTwo.decimals
        },
        reserves: {
          reserve0: reserves[0].toString(),
          reserve1: reserves[1].toString()
        },
        token1IsToken0: selectedTokenOne.address === tokenoneadd
      });

      if (response.data && response.data.isSuccess) {
        const { token1PerToken2, token2PerToken1 } = response.data.data;
        setToken1PerToken2(token1PerToken2);
        setToken2PerToken1(token2PerToken1);
      }
    } catch (error) {
      console.error("Error getting exchange rates:", error);
      setToken1PerToken2(null);
      setToken2PerToken1(null);
    }
  };

  //useeffect for get Exchange rate api on token and amount change
  useEffect(() => {
    if (selectedTokenOne && selectedTokenTwo) {
      getExchangeRates();
    }
  }, [selectedTokenOne, selectedTokenTwo, reserves]);

  //use effect for exchange rate change on every minutes
  useEffect(() => {
    // Set an interval to call the function every 1 minutes
    const intervalId = setInterval(() => {
      if (selectedTokenOne && selectedTokenTwo) {
        handleChangeAmount(
          selectedTokenOne,
          selectedTokenTwo,
          tokenOneAmount,
          setTokenTwoAmount
        );

        getExchangeRates();
      }
    }, 60000); // 1 minutes interval

    // Cleanup: Clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [selectedTokenOne, selectedTokenTwo, tokenOneAmount]);

  //useeffect for set token on pooldata change
  useEffect(() => {
    if (poolData && id) {
      setSelectedTokenOne(poolData?.token1);
      setSelectedTokenTwo(poolData?.token2);
    } else {
      setSelectedTokenOne(null);
      setSelectedTokenTwo(null);
    }
  }, [poolData, id]);

  //validation check on amount change
  useEffect(() => {
    if (tokenOneAmount && tokenTwoAmount) {
      validatePositiveInteger(tokenOneAmount, "tokenOne");
      validatePositiveInteger(tokenTwoAmount, "tokenTwo");
    }
  }, [tokenTwoAmount, tokenOneAmount]);
  return (
    <>
      <div
        className={`${Theme === "dark" ? "tradeBox" : "tradeBox-light"} w-100`}
        // aria-disabled={isPending}
      >
        {/* Chain Selection - Now handled globally in navbar */}
        <div className="chain-selector mb-3">
          <div className="d-flex justify-content-between align-items-center">
            <div className="inputs_label_left">Selected Chain: {selectedChain?.name || 'All Chains'}</div>
          </div>
        </div>
        <div className="inputs">
          <div className="inputs_top d-flex flex-column gap-2">
            <div className="inputs_label d-flex justify-content-between ">
              <div className="inputs_label_left">Token 1 --</div>
              <div
                className="inputs_label_right"
                onClick={() => !id && openModal(1)}
              >
                {selectedTokenOne?.img && (
                  <img
                    src={selectedTokenOne?.img}
                    alt="currencyIcon"
                    width={"14px"}
                    height={"14px"}
                  />
                )}
                <span>{selectedTokenOne?.ticker || "Select Token"}</span>
                {!id && (
                  <img
                    src={Theme === "dark" ? dropDownW : dropDownB}
                    alt="arrowIcon"
                  />
                )}
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <Input
                placeholder="0.00"
                value={tokenOneAmount}
                onChange={(e) => {
                  validatePositiveInteger(e.target.value, "tokenOne");
                  changeAmount(e);
                }}
                className={` text-center  mb-0 ${
                  Theme === "dark" ? "swapInput" : "swapInputLight"
                }`}
                onClick={() => {
                  if (!tokenOneAmount && !selectedTokenOne) {
                    openModal(1);
                  }
                }}
              />
              {!isConnected && (
                <div
                  onClick={() => setOpen(true)}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    cursor: "pointer",
                    background: "trasparent",
                  }}
                />
              )}
            </div>
            {inputError.tokenOne && (
              <div className="inputError">{inputError.tokenOne}</div>
            )}
            <div className="addLiquiCard-balance">
              {errorMessage?.tokenOneAmount && (
                <p className="mb-0">
                  <span style={{ color: "#c95454" }}>
                    {errorMessage?.tokenOneAmount}
                  </span>
                </p>
              )}
              {isConnected && (
                <div className="addLiquiCard-balance">
                  Balance:{" "}
                  {balanceLoading ? (
                    "Loading..."
                  ) : (
                    <>
                      {getTokenBalance(selectedTokenOne)}{" "}
                      {selectedTokenOne?.ticker}{" "}
                      <span
                        style={{ cursor: "pointer", color: "#c95454" }}
                        onClick={() => {
                          const maxAmount = getTokenBalance(selectedTokenOne);
                          
                          setTokenOneAmount(maxAmount);

                          if (maxAmount && maxAmount !== "0.00") {
                            handleChangeAmount(
                              selectedTokenOne,
                              selectedTokenTwo,
                              maxAmount,
                              setTokenTwoAmount
                            );
                          }
                          setErrorMessage({
                            tokenOneAmount: null,
                          });
                        }}
                      >
                        MAX
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          <PlusCircleOutlined
            color="#fff"
            width={"32px"}
            height={"32px"}
            className="addLiquiCard-plusIcon"
          />
          <div className="inputs_top d-flex flex-column gap-2">
            <div className="inputs_label d-flex justify-content-between ">
              <div className="inputs_label_left">Token 2 --</div>
              <div
                className="inputs_label_right"
                onClick={() => !id && openModal(2)}
              >
                {selectedTokenTwo?.img && (
                  <img
                    src={selectedTokenTwo?.img}
                    alt="currencyIcon"
                    width={"14px"}
                    height={"14px"}
                  />
                )}
                <span>{selectedTokenTwo?.ticker || "Select Token"}</span>
                {!id && (
                  <img
                    src={Theme === "dark" ? dropDownW : dropDownB}
                    alt="arrowIcon"
                  />
                )}
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <Input
                placeholder="0.00"
                value={tokenTwoAmount}
                onChange={(e) => {
                  validatePositiveInteger(e.target.value, "tokenTwo");
                  changeTokenTwoAmount(e);
                }}
                className={`text-center  mb-0 ${
                  Theme === "dark" ? "swapInput" : "swapInputLight"
                }`}
                onClick={() => {
                  if (!tokenTwoAmount && !selectedTokenTwo) {
                    openModal(2);
                  }
                }}
              />
              {!isConnected && (
                <div
                  onClick={() => setOpen(true)}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    cursor: "pointer",
                    background: "trasparent",
                  }}
                />
              )}
            </div>
            {inputError.tokenTwo && (
              <div className="inputError" style={{ color: "#c95454" }}>
                {inputError.tokenTwo}
              </div>
            )}
            <div className="addLiquiCard-balance">
              Balance:{" "}
              {balanceLoading ? (
                "Loading..."
              ) : (
                <>
                  {getTokenBalance(selectedTokenTwo)}{" "}
                  {selectedTokenTwo?.ticker}
                </>
              )}
            </div>
          </div>
        </div>
        {token1PerToken2 && token2PerToken1 && (
          <div className="addLiquiCardShare">
            <div className="addLiquiCardShareChild1">Price</div>
            <div
              className={`addLiquiCardShareChild2  ${
                Theme === "light" && "addLiquiCardShareChild2-light"
              }`}
            >
              <div className="addLiquiCardShareChild2-top">
                <div className="addLiquiCardShareChild2-top-child">
                  {token2PerToken1}
                  <span>
                    {selectedTokenOne?.ticker} per {selectedTokenTwo?.ticker}
                  </span>
                </div>
                <div className="addLiquiCardShareChild2-top-child">
                  {token1PerToken2}
                  <span>
                    {selectedTokenTwo?.ticker} per {selectedTokenOne?.ticker}
                  </span>
                </div>
              </div>
              {/* <div className="addLiquiCardShareChild2-bottom">
                .40% <span>Share of Pool</span>
              </div> */}
            </div>
          </div>
        )}
        {!isConnected ? (
          <Button
            className={` swapButton h-auto swapBtnLight`}
            // disabled={isLoading || !tokenOneAmount || !tokenTwoAmount}
            onClick={() => {
              setOpen(true);
              // setWalletConnected(true);
            }}
          >
            Connect your Wallet
          </Button>
        ) : (
          <Button
            className={`swapButton h-auto swapBtnLight`}
            disabled={
              !tokenOneAmount ||
              errorMessage?.tokenOneAmount ||
              !!inputError.tokenOne ||
              !!inputError.tokenTwo ||
              (!open2 && getAmountLoading)
            }
            onClick={() => {
              if (errorMessage && errorMessage?.tokenOneAmount) {
                return;
              }
              setOpen2(true);
              // handleTransfer()
            }}
          >
            {!open2 && getAmountLoading
              ? "Finalizing Quote"
              : !tokenOneAmount
              ? "Enter an amount"
              : "Supply"}
          </Button>
        )}
      </div>
      {}
      <RecieveModal
        open={open2}
        setOpen={setOpen2}
        // setProgress={setProgress}
        addLiqui={true}
        getAmountLoading={getAmountLoading}
        handleTransfer={handleTransfer}
        addLiquiData={{
          selectedTokenOne: selectedTokenOne,
          selectedTokenTwo: selectedTokenTwo,
          tokenOneAmount: tokenOneAmount,
          tokenTwoAmount: tokenTwoAmount,
          token1PerToken2: token1PerToken2,
          token2PerToken1: token2PerToken1,
        }}
        // data={}
      />
      <TransactionProgressModal
        transactionStatus={transactionStatus}
        setTransationStatus={setTransationStatus}
        addLiqui={true}
        transactionModalOpen={transactionModalOpen}
        setTransactionModalOpen={setTransactionModalOpen}
        error={errorMessage}
        token1={selectedTokenOne}
        token2={selectedTokenTwo}
        tokenTwoAmount={tokenTwoAmount}
        tokenOneAmount={tokenOneAmount}
        executionTime={executionTime}
      />
      {isSelectTokenOpen && (
        <SelectTokenModal
          tokenOne={selectedTokenOne}
          isOpen={isSelectTokenOpen}
          onClose={() => {
            setIsSelectTokenOpen(false);
          }}
          changeToken={changeToken}
          onSelectToken={handleSelectToken}
          tokens={createMenuItems(selectedTokenOne)}
          theme={Theme}
          loading={tokenLoading}
          selectedChain={selectedChain?.name}
          errorMessage={errorMessage}
        />
      )}
    </>
  );
};

export default AddLiquidityCard;
