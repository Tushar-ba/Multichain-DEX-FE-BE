import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useUserContext from "../../Context/useUserContext";
import left from "../../assets/images/arrowleftW.svg";
import leftB from "../../assets/images/arrowleftB.svg";
import AddLiquidityCard from "../../components/addLiquidityCard/AddLiquidityCard";
import ConnectWalletModal from "../../components/connectwallet/connectwallet";
import { useDispatch } from "react-redux";
import settings from "../../assets/images/settings.svg";
import { getPoolDetails, getSlippage } from "../../store/actions";
import { useSelector } from "react-redux";
import SettingsModal from "../../components/Model/SettingsModal";
const AddLiquidity = ({ isConnected, createPair = false }) => {
  const [open, setOpen] = useState(false);
  const [openSetting, setOpenSetting] = useState(false);
  const dispatch = useDispatch();
  const { id } = useParams();
  const { Theme } = useUserContext();
  const { poolDetailsData } = useSelector((state) => state.token);

  useEffect(() => {
    if (id) {
      dispatch(getSlippage("add"));

      dispatch(getPoolDetails(id));
    }
  }, [id]);

  return (
    <>
      <div className="removeLiquidity-main">
        <div className="removeLiquidity-head">
          <div className="removeLiquidity-headTop">
            <Link to={"/liquidity"}>
              <img src={Theme === "dark" ? left : leftB} alt="arrowIcon" />
            </Link>
            <span> Add Liquidity </span>
          </div>
          <div className="removeLiquidity-headbottom">
            Tip: When you add liquidity, you will receive pool tokens
            representing your position. These tokens automatically earn fees
            proportional to your share of the pool, and can be redeemed at any
            time
          </div>
        </div>
        <div className="removeLiquidity-card">
          <img
            src={settings}
            height={20}
            width={20}
            style={{
              cursor: "pointer",
            }}
            alt="settinngIcon"
            onClick={() => setOpenSetting(true)}
          />
          <AddLiquidityCard
            isConnected={isConnected}
            setOpen={setOpen}
            open={open}
            // createPair={createPair}
            poolData={poolDetailsData}
          />
        </div>
        <SettingsModal
          type="add"
          open={openSetting}
          setOpenSettings={setOpenSetting}
        />
      </div>

      <ConnectWalletModal
        title="Connect Wallet"
        open={open}
        setIsconnect={setOpen}
        // setModalSec={setModalSec}
      />
    </>
  );
};

export default AddLiquidity;
