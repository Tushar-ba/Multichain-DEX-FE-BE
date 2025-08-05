import React, { useEffect, useState } from "react";
import { Drawer, Button, Tabs, List } from "antd";
import { CopyOutlined } from "@ant-design/icons";
import meta from "../../assets/images/meta.png";
import wallet from "../../assets/images/trust.png";
import wave from "../../assets/images/wave.png";
import { Link, useNavigate } from "react-router-dom";
import useUserContext from "../../Context/useUserContext";
import { useAccount, useDisconnect, useBalance, useReadContract } from "wagmi";
import { getCryptoIcon } from "../../helper/helper";
import { useDispatch, useSelector } from "react-redux";
import { getActivity, liquiTxnStat } from "../../store/actions";
import { KeyboardDoubleArrowRightOutlined } from "@mui/icons-material";
import { copyClip, separateByDate, timeAgo } from "../../helper/func";
import "./style.css";
import PoolItemCard from "./PoolItemCard";
import axiosMain from "../../http/axios/axios_main";
import { useGlobalChain } from "../../Context/GlobalChainContext/GlobalChainContext";

const SideDrawer = ({ open, onClose }) => {
  const [tokenBalances, setTokenBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { Theme } = useUserContext();
  const dispatch = useDispatch();
  const { liquiTxnsList, isLoading } = useSelector((state) => state.liquidity);
  const { ActivityData, isGetActivityLoading } = useSelector(
    (state) => state.wallet
  );

  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const { selectedChain } = useGlobalChain();

  // Fetch tokens for the selected chain
  useEffect(() => {
    const fetchTokenBalances = async () => {
      if (!address || !selectedChain) {
        console.log('Missing address or selectedChain:', { address: !!address, selectedChain: !!selectedChain });
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);

      try {
        console.log('Fetching tokens for chain:', selectedChain.name, 'Chain ID:', selectedChain.id);
        
        // Get tokens list
        const response = await axiosMain.get('/api/v1/token/get-token-to-display');
        
        if (response.data && response.data.isSuccess && response.data.data) {
          const tokens = response.data.data;
          console.log('All tokens from backend:', tokens.length, 'tokens');
          
          // Filter tokens by selected chain
          const filteredTokens = tokens.filter(token => {
            const matchesChain = token.data.chain === selectedChain.name || 
                                token.data.chainId === selectedChain.id;
            return matchesChain;
          });
          
          console.log('Filtered tokens for', selectedChain.name, ':', filteredTokens.length, 'tokens');
          
          if (filteredTokens.length === 0) {
            console.warn('No tokens found for chain:', selectedChain.name);
            setError(`No tokens available for ${selectedChain.name}`);
            setTokenBalances([]);
            return;
          }
          
          const transformedTokens = filteredTokens.map((token) => ({
            name: token.data.name,
            symbol: token.data.symbol,
            address: token.address,
            balance: "0.00", // Default balance
            image: token.data.uri,
            uri: token.data.uri,
            decimals: token.data.decimals,
            chain: token.data.chain,
            chainId: token.data.chainId,
            _id: token.address,
            ticker: token.data.symbol
          }));

          setTokenBalances(transformedTokens);
          console.log('Transformed tokens:', transformedTokens);
        } else {
          throw new Error("Failed to fetch tokens from backend");
        }
      } catch (err) {
        console.error("Error fetching tokens:", err);
        setError(err.message);
        setTokenBalances([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTokenBalances();
  }, [address, selectedChain]);

  useEffect(() => {
    if (!window.location.pathname.includes("/liquidity")) {
      dispatch(liquiTxnStat());
    }
    dispatch(getActivity());
  }, [address]);

  // Fetch balances for tokens
  useEffect(() => {
    if (!address || tokenBalances.length === 0 || !selectedChain) {
      console.log('Skipping balance fetch:', { 
        hasAddress: !!address, 
        tokenCount: tokenBalances.length, 
        hasChain: !!selectedChain 
      });
      return;
    }

    const fetchBalances = async () => {
      setBalanceLoading(true);
      try {
        console.log('Fetching balances for:', tokenBalances.length, 'tokens on chain:', selectedChain.name);
        console.log('Wallet address:', address);
        
        const requestPayload = {
          address,
          tokens: tokenBalances.map(token => ({
            address: token.address,
            symbol: token.symbol,
            chainId: selectedChain.id,
            decimals: token.decimals
          }))
        };
        
        console.log('Balance request payload:', requestPayload);
        
        const response = await axiosMain.post('/api/v1/token/get-balances', requestPayload);
        console.log('Balances response:', response.data);

        if (response.data && response.data.isSuccess && response.data.data) {
          const balances = response.data.data;
          console.log('Received balances:', balances);
          
          const updatedTokens = tokenBalances.map(token => {
            const balance = balances[token.address];
            const formattedBalance = balance ? parseFloat(balance).toFixed(4) : "0.00";
            console.log(`Token ${token.symbol}: ${formattedBalance}`);
            return {
              ...token,
              balance: formattedBalance
            };
          });
          
          setTokenBalances(updatedTokens);
          console.log('Updated token balances:', updatedTokens);
        } else {
          console.error('Invalid response from balance endpoint:', response.data);
          setError('Failed to fetch balances from server');
        }
      } catch (error) {
        console.error('Error fetching balances from backend:', error);
        setError('Failed to fetch token balances');
      } finally {
        setBalanceLoading(false);
      }
    };

    // Fetch balances immediately
    fetchBalances();
    
    // Set up interval for balance updates (every 60 seconds)
    const interval = setInterval(fetchBalances, 60000);
    
    return () => clearInterval(interval);
  }, [address, selectedChain, tokenBalances.length]);

  const result = separateByDate(ActivityData || []);

  return (
    <>
      <Drawer
        className={`sideDrawer ${
          Theme === "dark" ? "antd-dark" : "antd-light"
        }`}
        closeIcon={
          <KeyboardDoubleArrowRightOutlined
            sx={{
              color: Theme === "dark" ? "white" : "black",
            }}
          />
        }
        title={
          <div className="sideDrawer-title">
            <span className="sideDrawer-titleText">
              <img src={meta} alt="metaIcon" />{" "}
              {address && address?.slice(0, 4) + "..." + address?.slice(-4)}
              <CopyOutlined
                style={{ marginLeft: 8, color: "inherit", cursor: "pointer" }}
                onClick={() => {
                  copyClip(address);
                }}
              />
            </span>
            <div
              className="sideDrawer-disconnect"
              onClick={async () => {
                await disconnect();
                dispatch({ type: "RESET_APP" });
                navigate("/");
                onClose();
              }}
            >
              Disconnect
            </div>
          </div>
        }
        placement="right"
        onClose={onClose}
        open={open}
        width={350}
        footer={
          <div>
            <Link to={"/accountAnalytics"}>
              <Button
                type="default"
                block
                className="sideDrawer_footerButton"
                onClick={onClose}
              >
                Account Analytics
              </Button>
            </Link>
          </div>
        }
      >
        <Tabs
          defaultActiveKey="1"
          className={`tabs_ ${
            Theme === "dark" ? "no-data-dark" : "no-data-light"
          }`}
          items={[
            {
              key: "1",
              label: "Tokens",
              children: (
                <>
                  {error && (
                    <div style={{ 
                      color: '#ff4d4f', 
                      padding: '10px', 
                      textAlign: 'center',
                      fontSize: '14px'
                    }}>
                      {error}
                    </div>
                  )}
                  {!address && (
                    <div style={{ 
                      color: '#888', 
                      padding: '20px', 
                      textAlign: 'center',
                      fontSize: '14px'
                    }}>
                      Please connect your wallet to view tokens
                    </div>
                  )}
                  {address && !selectedChain && (
                    <div style={{ 
                      color: '#888', 
                      padding: '20px', 
                      textAlign: 'center',
                      fontSize: '14px'
                    }}>
                      Please select a chain to view tokens
                    </div>
                  )}
                  {address && selectedChain && (
                    <List
                      dataSource={tokenBalances}
                      loading={loading || balanceLoading}
                      locale={{
                        emptyText: (
                          <div style={{ 
                            color: '#888', 
                            padding: '20px', 
                            textAlign: 'center',
                            fontSize: '14px'
                          }}>
                            {loading ? 'Loading tokens...' : 'No tokens found for this chain'}
                          </div>
                        )
                      }}
                      renderItem={(item) => (
                        <List.Item>
                          <div className="sideDrawer_tabsTokens">
                            <div className="sideDrawer_tabsTokens_img">
                              <img
                                src={item?.image || item?.uri || getCryptoIcon()}
                                alt={`${item?.symbol} icon`}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = getCryptoIcon();
                                }}
                                style={{ 
                                  width: '24px', 
                                  height: '24px', 
                                  objectFit: 'contain',
                                  borderRadius: '50%',
                                  display: 'block'
                                }}
                                loading="lazy"
                              />
                            </div>
                            <div className="sideDrawer_tabsTokens_text">
                              <div className="tabsTokens_head">
                                {item?.name} - {item?.symbol}
                              </div>
                              <div className="tabsTokens_bottom">
                                {item?.balance} {item?.symbol}
                                {item?.chain && (
                                  <span style={{ color: '#888', fontSize: '12px', marginLeft: '8px' }}>
                                    ({item?.chain})
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </List.Item>
                      )}
                    />
                  )}
                </>
              ),
            },
            {
              key: "2",
              label: "Liquidity",
              children: (
                <>
                  {!isLoading &&
                    (Array.isArray(liquiTxnsList) && liquiTxnsList.length !== 0 ? (
                      <List
                        dataSource={liquiTxnsList}
                        renderItem={(item) => (
                          <List.Item>
                            <PoolItemCard item={item} />
                          </List.Item>
                        )}
                      />
                    ) : (
                      <div className="sideDrawer_tabsPool">
                        <div className="sideDrawer_tabsPool_img">
                          <img src={wave} alt="wavePng" />
                        </div>
                        <div className="sideDrawer_tabsPools_text">
                          Open a new position or create a pool to get started
                        </div>
                        <Link to={"/liquidity"}>
                          <div
                            className="sideDrawer_tabsPool_button"
                            onClick={onClose}
                          >
                            Get Started
                          </div>
                        </Link>
                      </div>
                    ))}
                </>
              ),
            },
            {
              key: "3",
              label: "Activity",
              className: "activity-tab pe-2",
              children: (
                <>
                  {isGetActivityLoading ? (
                    <div className="box">
                      <div className="loader"></div>
                    </div>
                  ) : (
                    <>
                      {/* Check if any data exists */}
                      {result.todayArray.length > 0 ||
                      result.thisWeek.length > 0 ||
                      result.thisYear.length > 0 ? (
                        <>
                          {result.todayArray.length > 0 && (
                            <>
                              <div className="sideDrawer_tabsActivity_DivieText">
                                Today
                              </div>
                              <div className="main-list-wrap">
                                {result.todayArray.map((item) => (
                                  <div className="item-wrap" key={item?._id}>
                                    <div className="sideDrawer_tabsActivity">
                                      <div className="sideDrawer_tabsTokens">
                                        <div className="sideDrawer_tabsTokens_img">
                                          <img src={meta} alt="" />
                                        </div>
                                        <div className="sideDrawer_tabsTokens_text">
                                          <div className="tabsTokens_head">
                                            {item?.type}
                                          </div>
                                          <div className="tabsTokens_bottom">
                                            {item?.amountToken1}{" "}
                                            {item?.token1?.ticker} for{" "}
                                            {item?.amountToken2}{" "}
                                            {item?.token2?.ticker}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div style={{ color: "#aaa" }}>
                                      {timeAgo(item?.createdAt)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {result.thisWeek.length > 0 && (
                            <>
                              <div className="sideDrawer_tabsActivity_DivieText">
                                This week
                              </div>
                              <div className="main-list-wrap">
                                {result.thisWeek.map((item) => (
                                  <div className="item-wrap" key={item?._id}>
                                    <div className="sideDrawer_tabsActivity">
                                      <div className="sideDrawer_tabsTokens">
                                        <div className="sideDrawer_tabsTokens_img">
                                          <img src={meta} alt="" />
                                        </div>
                                        <div className="sideDrawer_tabsTokens_text">
                                          <div className="tabsTokens_head">
                                            {item?.type}
                                          </div>
                                          <div className="tabsTokens_bottom">
                                            {item?.amountToken1}{" "}
                                            {item?.token1?.ticker} for{" "}
                                            {item?.amountToken2}{" "}
                                            {item?.token2?.ticker}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div style={{ color: "#aaa" }}>
                                      {timeAgo(item?.createdAt)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {result.thisYear.length > 0 && (
                            <>
                              <div className="sideDrawer_tabsActivity_DivieText">
                                This year
                              </div>
                              <div className="main-list-wrap">
                                {result.thisYear?.map((item) => (
                                  <div className="item-wrap" key={item?._id}>
                                    <div className="sideDrawer_tabsActivity">
                                      <div className="sideDrawer_tabsTokens">
                                        <div className="sideDrawer_tabsTokens_img">
                                          <img src={meta} alt="" />
                                        </div>
                                        <div className="sideDrawer_tabsTokens_text">
                                          <div className="tabsTokens_head">
                                            {item?.type}
                                          </div>
                                          <div className="tabsTokens_bottom">
                                            {item?.amountToken1}{" "}
                                            {item?.token1?.ticker} for{" "}
                                            {item?.amountToken2}{" "}
                                            {item?.token2?.ticker}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div style={{ color: "#aaa" }}>
                                      {timeAgo(item?.createdAt)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </>
                      ) : (
                        <div className="d-flex flex-column  align-items-center my-4  gap-2">
                          <svg
                            width="64"
                            height="41"
                            viewBox="0 0 64 41"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <title>Simple Empty</title>
                            <g
                              transform="translate(0 1)"
                              fill="none"
                              fillRule="evenodd"
                            >
                              <ellipse
                                fill="#f5f5f5"
                                cx="32"
                                cy="33"
                                rx="32"
                                ry="7"
                              ></ellipse>
                              <g fillRule="nonzero" stroke="#d9d9d9">
                                <path d="M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z"></path>
                                <path
                                  d="M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35h-40.1C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z"
                                  fill="#fafafa"
                                ></path>
                              </g>
                            </g>
                          </svg>
                          <div
                            className={
                              Theme === "dark" ? "no-data-dark" : "no-data-light"
                            }
                          >
                            No data
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              ),
            },
          ]}
        />
      </Drawer>
    </>
  );
};

export default SideDrawer;
