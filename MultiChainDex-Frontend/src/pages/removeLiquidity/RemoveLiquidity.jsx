import React, { useEffect, useState } from "react";
import left from "../../assets/images/arrowleftW.svg";
import leftB from "../../assets/images/arrowleftB.svg";
import RemoveLiquidityCard from "../../components/removeLiquidityCard/RemoveLiquidityCard";
import { Link, useParams } from "react-router-dom";
import useUserContext from "../../Context/useUserContext";
import { useDispatch, useSelector } from "react-redux";
import { getPoolDetails, getSlippage } from "../../store/actions";
import settings from "../../assets/images/settings.svg";
import SettingsModal from "../../components/Model/SettingsModal";

const RemoveLiquidity = () => {
  const dispatch = useDispatch();
  const { Theme } = useUserContext();
  const { isGetPoolDetailsLoading } = useSelector((state) => state.token);
  const { id } = useParams();
  const [openSetting, setOpenSetting] = useState(false);

  // const poolData = id && JSON.parse(decodeURIComponent(id));
  useEffect(() => {
    dispatch(getSlippage("remove"));

    if (id) {
      dispatch(getPoolDetails(id));
    }
  }, []);

  return (
    <>
      <div className="removeLiquidity-main">
        <div className="removeLiquidity-head">
          <div className="removeLiquidity-headTop">
            <Link to={"/liquidity"}>
              <img src={Theme === "dark" ? left : leftB} alt="arrowIcon" />
            </Link>
            <span>Remove Liquidity</span>
          </div>
          <div className="removeLiquidity-headbottom">
            Tip: Removing pool tokens converts your position back into
            underlying tokens at the current rate, proportional to your share of
            the pool. Accrued fees are included in the amounts you receive.
          </div>
        </div>
        {!isGetPoolDetailsLoading ? (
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
            <RemoveLiquidityCard />
            <SettingsModal
              type="remove"
              open={openSetting}
              setOpenSettings={setOpenSetting}
            />
          </div>
        ) : (
          <div className="loader"></div>
        )}
      </div>
      {/* <RecieveModal open={open} setOpen={setOpen} setProgress={setProgress}/>
      <TransactionProgressModal progress={progress} setProgress={setProgress} /> */}
    </>
  );
};

export default RemoveLiquidity;
