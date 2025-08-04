import React, { useEffect, useState } from "react";
import { Drawer, Button, Tabs, List } from "antd";
import { CopyOutlined } from "@ant-design/icons";
import meta from "../../assets/images/meta.png";
import wallet from "../../assets/images/trust.png";
import wave from "../../assets/images/wave.png";
import { Link, useNavigate } from "react-router-dom";
import useUserContext from "../../Context/useUserContext";
import { useAccount, useDisconnect } from "wagmi";
import { getCryptoIcon } from "../../helper/helper";
import { useDispatch, useSelector } from "react-redux";
import { getActivity, liquiTxnStat } from "../../store/actions";
import { KeyboardDoubleArrowRightOutlined } from "@mui/icons-material";
import { copyClip, separateByDate, timeAgo } from "../../helper/func";
import "./style.css";
import PoolItemCard from "./PoolItemCard";
import axiosMain from "../../http/axios/axios_main";
const SideDrawer = ({ open, onClose }) => {
  const [tokenBalances, setTokenBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { Theme } = useUserContext();
  const dispatch = useDispatch();
  const { liquiTxnsList, isLoading } = useSelector((state) => state.liquidity);
  const { ActivityData, isGetActivityLoading } = useSelector(
    (state) => state.wallet
  );

  const { address } = useAccount();
  const { disconnect } = useDisconnect();

  useEffect(() => {
    const fetchTokenBalances = async () => {
      setLoading(true);

      try {
        // Debug: Log the base URL being used
        console.log('Base URL:', axiosMain.defaults.baseURL);
        console.log('Environment variable:', process.env.REACT_APP_END_POINT_URL);
        
        // Fetch tokens from backend API (using proxy)
        const response = await axiosMain.get('/api/v1/token/get-token-to-display');
        
        if (response.data && response.data.isSuccess && response.data.data) {
          // Transform the backend data to match the expected format
          const transformedTokens = response.data.data.map((token) => ({
            name: token.data.name,
            symbol: token.data.symbol,
            address: token.address,
            balance: "0.00", // Default balance since we're not getting real balances yet
            image: token.data.uri, // Use the image URI from backend
            decimals: token.data.decimals,
            chain: token.data.chain
          }));

          setTokenBalances(transformedTokens);
          console.log(transformedTokens);
        } else {
          throw new Error("Failed to fetch tokens from backend");
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Error fetching tokens:", err.message);
        setLoading(false);
        // Fallback to empty array on error
        setTokenBalances([]);
      }
    };

    fetchTokenBalances();
  }, []);

  useEffect(() => {
    if (!window.location.pathname.includes("/liquidity")) {
      dispatch(liquiTxnStat());
    }
    dispatch(getActivity());
  }, [address]);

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
                <List
                  dataSource={tokenBalances}
                  loading={loading}
                  renderItem={(item) => (
                    <List.Item>
                      <div className="sideDrawer_tabsTokens">
                        <div className="sideDrawer_tabsTokens_img">
                          <img
                            src={item?.image}
                            alt="tokensIcon"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getCryptoIcon();
                            }}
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
