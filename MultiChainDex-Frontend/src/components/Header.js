import React, { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import ConnectWalletModal from "./connectwallet/connectwallet";
import {
  DARK_THEME_LOGO,
  LIGHT_THEME_LOGO,
  SOLULAB_LOGO_DARK,
  SOLULAB_LOGO_LIGHT,
} from "../assets/images";
import { Button } from "reactstrap";
import useUserContext from "../Context/useUserContext";
import SideDrawer from "./sideDrawer/SideDrawer";
import AppDownloadModal from "./Model/AppDownload";
import { Dropdown } from "antd";
import { CaretDownOutlined } from "@ant-design/icons";
import { useDisconnect } from "wagmi";
import axiosMain from "../http/axios/axios_main";
import { liquiTxnStat } from "../store/actions";
import { useDispatch } from "react-redux";
import { Alert, Snackbar } from "@mui/material";
import ChainSelector from "./ChainSelector/ChainSelector";

const Header = React.forwardRef((props, ref) => {
  const [isConnect, setIsconnect] = useState(false);
  const [walletDetails, setWalletDetails] = useState(false);
  const [isDownloadModal, setIsDownloadModal] = useState(false);
  const [modalSec, setModalSec] = useState(false);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const { Theme, Switchtheme } = useUserContext();
  const [connectingWallet, setConnectingWallet] = useState(null);
  const location = useLocation();
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "error",
  });

  const { address, isConnected, callTransaction } = props;

  const onClose = () => {
    setToast({
      open: false,
      message: "",
      severity: "error",
    });
  };
  const toggleHamburgerMenu = () => {
    setIsHamburgerOpen(!isHamburgerOpen);
  };
  const toggleDrawer = () => {
    setWalletDetails(!walletDetails);
  };
  const toggleApp = () => {
    setIsDownloadModal(!isDownloadModal);
  };

  const itemsHeader = [
    {
      key: "1",
      label: (
        <Link
          to={process.env.REACT_APP_ZENDESK_URL}
          ref={ref?.helpRef}
          className="link"
          target="_blank"
        >
          Help Center{" "}
        </Link>
      ),
    },
    {
      key: "2",
      label: <Link to={"/privacy-policy"}>Privacy Policy </Link>,
    },
    {
      key: "3",
      label: <Link to={"/terms-and-condition"}>Terms of Service</Link>,
    },
    {
      key: "4",
      label: (
        <div
          style={{
            color: Theme === "dark" ? "white" : "black",
          }}
          onClick={() => setIsDownloadModal(!isDownloadModal)}
        >
          Download PayFunds{" "}
        </div>
      ),
    },
  ];
  const [searchParams] = useSearchParams();

  const { disconnect } = useDisconnect();
  const dispatch = useDispatch();

  const handleDisconnect = async () => {
    console.log("11", 11);
    dispatch({ type: "RESET_APP" });
    // navigate("/");
    localStorage.removeItem("PayfundToken");
    setConnectingWallet(null);
    await disconnect();
  };

  const fetchToken = async () => {
    try {
      // For development: Create a mock token when backend is not available
      const mockToken = "dev-mock-token-" + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("PayfundToken", mockToken);
      
      // Comment out the actual API call for now
      /*
      let data;
      const referralCode = searchParams.get("referral_code");

      if (referralCode) {
        data = {
          walletAddress: address,
          referralCode: referralCode, // ✅ Only add if exists
        };
      } else {
        data = {
          walletAddress: address,
        };
      }
      const res = await axiosMain.post("/user", data);

      console.log("res", res);
      if (res?.data?.statusCode === 200) {
        localStorage.setItem("PayfundToken", res?.data?.data?.token);
      } else {
        setToast({
          ...toast,
          open: true,
          message: res?.data?.message || "Something went wrong!",
        });
        handleDisconnect();
      }
      */

      if (callTransaction) {
        setTimeout(() => {
          dispatch(liquiTxnStat());
        }, 1000);
      }
    } catch (error) {
      console.log("Development mode - ignoring API error");
      // Set a mock token anyway to prevent further errors
      const mockToken = "dev-mock-token-" + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("PayfundToken", mockToken);
      
      /* Original error handling
      console.log("error", error);
      setToast({
        ...toast,
        open: true,
        message: error.response?.data?.message || "Something went wrong!",
      });
      handleDisconnect();
      */
    }
  };

  useEffect(() => {
    if (isConnected) {
      fetchToken();
    } else {
      localStorage.removeItem("PayfundToken");
    }
  }, [isConnected]);

  return (
    <header>
      <div className="leftH mt-3 d-flex align-items-center gap-3">
        <Dropdown
          menu={{ items: itemsHeader }}
          placement="bottomLeft"
          overlayClassName={`${Theme === "dark" ? "antd-dark" : "antd-light"}`}
        >
          <Link to={"/"} className=" d-flex align-items-center">
            <img
              src={Theme === "dark" ? SOLULAB_LOGO_DARK : SOLULAB_LOGO_LIGHT}
              alt="logo"
              className="logo"
            />
            <CaretDownOutlined />
          </Link>
        </Dropdown>
        <div className="d-flex">
          <Link to="/" className="link">
            <div
              className={`headerItem ${
                location.pathname === "/" ? "headerItem-active" : ""
              }`}
            >
              Swap
            </div>
          </Link>
          <Link to="/swap-cross" className="link">
            <div
              className={`headerItem ${
                location.pathname === "/" ? "headerItem-active" : ""
              }`}
            >
              Swap cross chain
            </div>
          </Link>
          <Link to="/explore" ref={ref?.exploreRef} className="link">
            <div
              className={`headerItem ${
                location.pathname === "/explore" ? "headerItem-active" : ""
              }`}
            >
              Explore
            </div>
          </Link>
          <Link to="/liquidity" ref={ref?.poolRef} className="link">
            <div
              className={`headerItem ${
                location.pathname === "/liquidity" ? "headerItem-active" : ""
              }`}
            >
              Liquidity
            </div>
          </Link>
        </div>
      </div>
      <div className="d-none d-xl-flex mt-3 gap-2 align-items-center">
        {/* <Link to="#" className="link"> */}
        {/* <div className="headerItem link" onClick={toggleApp}>Download Payfunds</div> */}
        <div className="mt-0">
          <Button
            className={`headerItem other-btn`}
            style={{
              boxShadow: "none",
              border: "none",
              background: Theme === "light" ? "#ffffff" : "transparent",
            }}
            onClick={toggleApp}
          >
            Download PayFunds
          </Button>
        </div>
        {/* </Link> */}
        <Link
          to={process.env.REACT_APP_ZENDESK_URL}
          ref={ref?.helpRef}
          className="link"
          target="_blank"
        >
          <div
            className={`headerItem other-btn ${
              location.pathname === "/helpCeneter" ? "headerItem-active" : ""
            }`}
          >
            Help Center
          </div>
        </Link>
        <div className="ms-3">
          <ChainSelector />
        </div>
        <div className="ms-3">
          <Button
            className="rounded-pill btn-red"
            outline
            onClick={() => {
              !isConnected
                ? setIsconnect(!isConnect)
                : setWalletDetails(!walletDetails);
            }}
          >
            {isConnected
              ? address.slice(0, 4) + "..." + address.slice(38)
              : "Connect your Wallet"}
          </Button>
        </div>
        <div className="ms-3">
          <div className="theme-btn" onClick={() => Switchtheme()}>
            <img
              src={Theme === "dark" ? DARK_THEME_LOGO : LIGHT_THEME_LOGO}
              alt="theme"
            />
          </div>
        </div>
        {/* <div
          className="connectButton"
          onClick={() => {
            !isConnected && setIsconnect(!isConnect);
          }}
        >
         
        </div> */}
      </div>

      {!isHamburgerOpen && (
        <div className="d-xl-none mt-0 d-flex justify-content-end">
          <div className="mt-4">
            <Button
              className="hamburger-btn"
              onClick={toggleHamburgerMenu}
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
              }}
            >
              <span
                style={{
                  fontSize: "1.5rem",
                  color: Theme === "dark" ? "#fff" : "#000",
                }}
              >
                ☰
              </span>
            </Button>
          </div>
        </div>
      )}

      {isHamburgerOpen && (
        <div
          className="hamburger-menu  rounded shadow mt-2 px-3 "
          style={{
            zIndex: 2,
            height: "280px",
            backgroundColor: Theme === "dark" ? "#121413" : "#f2f2f2",
          }}
        >
          <div className="d-flex theme-btn mb-scr mt-2 d-flex justify-content-between">
            <div>
              <img
                src={Theme === "dark" ? SOLULAB_LOGO_DARK : SOLULAB_LOGO_LIGHT}
                alt="logo"
                width={130}
                className="mob-logo mt-1"
              />
            </div>
            <div className="text-end mt-0">
              <div className="mb-scr text-end mt-0">
                <Button
                  className="hamburger-btn fs-2"
                  onClick={toggleHamburgerMenu}
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: 0,
                  }}
                >
                  <span
                    style={{
                      color: Theme === "dark" ? "#fff" : "#000",
                    }}
                  >
                    &times;
                  </span>
                </Button>
              </div>
            </div>
          </div>
          {/* <div className="fs-1 lg-scr text-end">
            <Button
              className="hamburger-btn fs-2"
              onClick={toggleHamburgerMenu}
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
              }}
            >
              <span
                style={{
                  color: Theme === "dark" ? "#fff" : "#000",
                }}
              >
                &times;
              </span>
            </Button>
          </div> */}
          <div
            className="theme-btn mt-2 d-flex justify-content-between"
            onClick={() => Switchtheme()}
          >
            <div className="headerItem">Theme</div>
            <div className="mt-2">
              <img
                src={Theme === "dark" ? DARK_THEME_LOGO : LIGHT_THEME_LOGO}
                alt="theme"
                className="theme-img"
                width={50}
              />
            </div>
          </div>
          <Button
            className={`headerItem ${
              Theme === "light" ? "text-dark" : "text-light"
            } other-btn`}
            style={{
              boxShadow: "none",
              border: "none",
              background: "transparent",
              width: "100%",
              textAlign: "left",
            }}
            onClick={toggleApp}
          >
            Download PayFunds
          </Button>
          <Link to="/tokens" className="link">
            <div className="headerItem other-btn">Help Center</div>
          </Link>
          <Button
            className="rounded-pill btn-red w-100 mt-2"
            outline
            onClick={() => {
              !isConnected
                ? setIsconnect(!isConnect)
                : setWalletDetails(!walletDetails);
            }}
          >
            {isConnected
              ? address.slice(0, 4) + "..." + address.slice(38)
              : "Connect your Wallet"}
          </Button>
        </div>
      )}
      {isConnect && (
        <ConnectWalletModal
          title="Connect Wallet"
          open={isConnect}
          setIsconnect={setIsconnect}
          setModalSec={setModalSec}
          connectingWallet={connectingWallet}
          setConnectingWallet={setConnectingWallet}
        />
      )}
      {walletDetails && (
        <SideDrawer open={walletDetails} onClose={() => toggleDrawer()} />
      )}
      <AppDownloadModal
        onCancel={() => setIsDownloadModal(false)}
        isOpen={isDownloadModal}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={6000}
        onClose={() => onClose()}
      >
        <Alert
          onClose={() => onClose()}
          severity={toast.severity || "success"}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </header>
  );
});

export default Header;
