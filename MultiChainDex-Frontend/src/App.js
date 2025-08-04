/* eslint-disable react-hooks/exhaustive-deps */
import { Routes, Route } from "react-router-dom";
import { useAccount } from "wagmi";
// import { MetaMaskConnector } from "wagmi/connectors/metaMask";
// import { WalletConnectConnector } from "wagmi/connectors/walletConnect";
import Header from "./components/Header";
import Swap from "./components/Swap";
import SwapCross from "./components/Swap-cross";
import Tokens from "./components/Tokens";
import "./App.css";
import Pool from "./components/Pool";
import useUserContext from "./Context/useUserContext";
import AccountAnalytics from "./pages/accountAnalytics/AccountAnalytics";
import TokenDetails from "./components/TokenDetails";
import RemoveLiquidity from "./pages/removeLiquidity/RemoveLiquidity";
import AddLiquidity from "./pages/addLiquidity/AddLiquidity";
import PoolDetails from "./components/PoolDetails";
import { useEffect, useRef, useState } from "react";
import { CoachMark } from "react-coach-mark";
import { Button, Modal } from "antd";
import CommonCard from "./components/productTour/CommonCard";
import { io } from "socket.io-client";

import { Helmet } from "react-helmet";
import PrivacyPolicy from "./pages/Privacy-policy";
import TermsAndCondition from "./pages/Privacy-policy/TermsAndCondition";

function App() {
  const { Theme } = useUserContext();
  const { address, isConnected } = useAccount();
  const [startTour, setStartTour] = useState(false);
  const [rerender, setRerender] = useState(0);
  const [activatedNumber, setActivateNumber] = useState(-1);
  const { setIsPriceEvent } = useUserContext();
  const [callTransaction, setCallTransaction] = useState(false);

  // const handleDisconnect = async () => {
  //   console.log("11", 11);
  //   // dispatch({ type: "RESET_APP" });
  //   // navigate("/");
  //   // localStorage.removeItem("PayfundToken");
  //   await disconnect();
  // };
  // const fetchToken = async () => {
  //   try {
  //     let data;
  //     const referralCode = searchParams.get("referral_code");

  //     if (referralCode) {
  //       data = {
  //         walletAddress: address,
  //         referralCode: referralCode, // ✅ Only add if exists
  //       };
  //     } else {
  //       data = {
  //         walletAddress: address,
  //       };
  //     }
  //     const res = await axiosMain.post("/user", data);

  //     console.log("res", res);
  //     if (res?.data?.statusCode === 200) {
  //       localStorage.setItem("PayfundToken", res?.data?.data?.token);
  //     } else {
  //       handleDisconnect();
  //     }

  //     if (callTransaction) {
  //       setTimeout(() => {
  //         dispatch(liquiTxnStat());
  //       }, 1000);
  //     }
  //   } catch (error) {
  //     handleDisconnect();
  //   }
  // };

  // useEffect(() => {
  //   if (isConnected) {
  //     fetchToken();
  //   } else {
  //     localStorage.removeItem("PayfundToken");
  //   }
  // }, [isConnected]);
  useEffect(() => {
    if (
      sessionStorage.getItem("tourStatus") === "skipped" ||
      localStorage.getItem("tourStatus") === "complate" ||
      !(window.location.pathname === "/")
    ) {
      setStartTour(false);
      setActivateNumber(-1);
    } else {
      setStartTour(true);
      setActivateNumber(-1);
    }

    if (!isConnected) {
      localStorage.removeItem("PayfundToken");
    }
  }, []);

  const ref1 = useRef(null);
  const refs = {
    exploreRef: useRef(null),
    poolRef: useRef(null),
    helpRef: useRef(null),
  };
  useEffect(() => {
    setRerender(rerender + 1);
  }, [ref1.current]);
  const coachList = [
    {
      activate: activatedNumber === 0,
      component: (
        <CommonCard
          title={"Swap Feature"}
          onClose={() => setActivateNumber(-1)}
          active={activatedNumber}
          total={5}
          desc={"This is the place where the user can swap their tokens."}
          onNext={() => {
            setActivateNumber(activatedNumber + 1);
          }}
          onSkip={() => {
            setActivateNumber(-1);
            sessionStorage.setItem("tourStatus", "skipped");
          }}
        />
      ),
      reference: ref1,
      tooltip: { position: "left", zIndex: 999 },
    },
    {
      activate: activatedNumber === 1,
      component: (
        <CommonCard
          onClose={() => setActivateNumber(-1)}
          title={"Explore"}
          active={activatedNumber}
          total={5}
          desc={
            "Here you will be able to explore all the available tokens and their pools on the platform."
          }
          onNext={() => {
            setActivateNumber(activatedNumber + 1);
          }}
          onSkip={() => {
            setActivateNumber(-1);
            sessionStorage.setItem("tourStatus", "skipped");
          }}
        />
      ),
      reference: refs?.exploreRef,
      tooltip: { position: "bottom", zIndex: 999 },
    },
    {
      activate: activatedNumber === 2,
      component: (
        <CommonCard
          title={"Liquidity"}
          active={activatedNumber}
          onClose={() => setActivateNumber(-1)}
          total={5}
          desc={
            "Here you will be able to explore all the available pools and invest on pools."
          }
          onSkip={() => {
            setActivateNumber(-1);
            sessionStorage.setItem("tourStatus", "skipped");
          }}
          onNext={() => {
            setActivateNumber(activatedNumber + 1);
          }}
        />
      ),
      reference: refs?.poolRef,
      tooltip: { position: "bottom", zIndex: 999 },
    },
    {
      activate: activatedNumber === 3,
      component: (
        <CommonCard
          title={"Help Centre"}
          active={activatedNumber}
          onClose={() => setActivateNumber(-1)}
          total={5}
          isLast
          desc={"You will be able to contact support team for any grievances."}
          onNext={() => {
            localStorage.setItem("tourStatus", "complate");
            setActivateNumber(-1);
          }}
          // onSkip={() => {
          //               setActivateNumber(-1);

          // }}
        />
      ),
      reference: refs?.helpRef,
      tooltip: { position: "bottom", zIndex: 999 },
    },
  ];
  const coach = coachList[activatedNumber];
  const socket = io(process.env.REACT_APP_SOCKET_URL);
  socket.on("connect", (data) => {
    console.log("Socket connected");
  });
  useEffect(() => {
    function getPrice(value) {
      if (value.message === "price") {
        setIsPriceEvent(true);
        setTimeout(() => {
          setIsPriceEvent(false);
        }, 1000);
      } else {
        setIsPriceEvent(false);
      }
    }

    socket.on("price_updated", getPrice);
    // Cleanup on unmount
    return () => {
      socket.off("price_updated", getPrice);
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>PayFunds </title>
        <meta
          name="description"
          content="PayFunds Decentralized Exchange Platform"
        />
      </Helmet>
      <div
        className={`App ${
          Theme === "dark" ? "darkTheme antd-dark" : "lightTheme antd-light"
        }`}
      >
        {activatedNumber >= 0 && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0)",
              zIndex: 998, // Set below coach mark but above other content
              pointerEvents: "all",
            }}
          />
        )}
        <Header
          ref={refs}
          isConnected={isConnected}
          address={address}
          callTransaction={callTransaction}
        />
        <div className="mainWindow">
          <Routes>
            <Route
              path="*"
              element={
                <Swap ref={ref1} isConnected={isConnected} address={address} />
              }
            />
            <Route
              path="/"
              element={
                <Swap ref={ref1} isConnected={isConnected} address={address} />
              }
            />
            <Route
              path="/swap-cross"
              element={
                <SwapCross ref={ref1} isConnected={isConnected} address={address} />
              }
            />
            <Route
              path="/swap-cross"
              element={
                <SwapCross ref={ref1} isConnected={isConnected} address={address} />
              }
            />
            <Route path="/explore" element={<Tokens />} />
            <Route
              path="/liquidity"
              element={
                <Pool
                  setCallTransaction={setCallTransaction}
                  isConnected={isConnected}
                />
              }
            />
            <Route path="/accountAnalytics" element={<AccountAnalytics />} />
            <Route
              path="/token/:tokenId"
              element={
                <TokenDetails isConnected={isConnected} address={address} />
              }
            />
            <Route path="/liquidity/remove/:id" element={<RemoveLiquidity />} />
            <Route
              path="/liquidity/add/:id"
              element={<AddLiquidity isConnected={isConnected} />}
            />
            <Route
              path="/addLiquidity"
              element={<AddLiquidity isConnected={isConnected} />}
            />
            <Route
              path="/pool/:poolId"
              element={
                <PoolDetails isConnected={isConnected} address={address} />
              }
            />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route
              path="/terms-and-condition"
              element={<TermsAndCondition />}
            />
          </Routes>
        </div>

        <Modal
          open={startTour}
          onCancel={() => setStartTour(false)}
          footer={null}
          closeIcon={null}
          title="Product Tour"
          width={400}
          className={`swap-modal-main product-tour-model ${
            Theme === "light" ? "antd-light" : "antd-dark"
          }`}
          maskClosable={false}
        >
          <div className="product-tour-model-body">
            <span>
              This is a quick product tour so that you are well versed with all
              the features we offer!
            </span>
            <div className="product-tour-model-footer">
              <div className="p-t-count">1 of 5</div>
              <div className="footer-btn-wrap">
                <Button
                  className={`p-t-secondery-btn h-auto ${
                    Theme === "dark"
                      ? "p-t-secondery-btn-dark"
                      : "p-t-secondery-btn-light"
                  } `}
                  onClick={() => {
                    setStartTour(false);
                    sessionStorage.setItem("tourStatus", "skipped");
                  }}
                >
                  Skip
                </Button>{" "}
                <Button
                  className={`p-t-btn  h-auto ${
                    Theme === "dark" ? "" : "swapBtnLight"
                  }`}
                  onClick={() => {
                    setActivateNumber(0);
                    setStartTour(false);
                  }}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </Modal>

        <CoachMark {...coach} />
      </div>
    </>
  );
}

export default App;
