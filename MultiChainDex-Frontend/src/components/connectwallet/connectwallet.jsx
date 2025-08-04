/* eslint-disable no-unused-vars */
import { Modal } from "antd";
import { useState } from "react";
import { useConnect, useSignMessage, useChainId } from "wagmi";
import meta from "../../assets/images/meta.png";
import walletConnect from "../../assets/images/walletConnect.png";
import useUserContext from "../../Context/useUserContext";
import { useChainContext } from "../../Context/ChainContext/ChainProvider";
import "../../App.css";
import FadeLoader from "../Loader/FadeLoader";
import successIcon from "../../assets/images/success.svg";

const walletData = {
  MetaMask: {
    name: "MetaMask",
    icon: meta,
  },
  WalletConnect: {
    name: "WalletConnect",
    icon: walletConnect,
  },
};

const ConnectWalletModal = ({
  open,
  title,
  subTitle,
  setIsconnect,
  connectingWallet,
  setConnectingWallet,
}) => {
  const { Theme } = useUserContext();
  const chainId = useChainId();
  const { selectedChain, supportedChains, chainIdToName } = useChainContext();
  const { connectors, connectAsync } = useConnect();
  const { signMessageAsync } = useSignMessage();

  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedChainId, setSelectedChainId] = useState(chainId || supportedChains[0].id);

  const connectWallet = async (connector, chainId) => {
    try {
      setConnectingWallet(connector.name);
      const addressList = await connectAsync({
        connector,
        chainId: Number(chainId)
      });
      
      // get Signature for first account only
      const result = await signMessageAsync({ message: "Signature" });

      setIsSuccess(true);

      setTimeout(() => {
        setIsconnect(false);
        setIsSuccess(false);
      }, 3000);
      // window.location.reload();
    } catch (err) {
      console.log({ err });
      setConnectingWallet(null);
    }
  };

  return (
    <Modal
      open={open}
      footer={null}
      onCancel={() => {
        setIsconnect(false);
      }}
      centered
      title={title || "Connect Wallet"}
      className={`wallet-modal-main  ${
        Theme === "light" ? "antd-light" : "antd-dark"
      }`}
    >
      {!isSuccess ? (
        <div className="wallet-modal">
          {/* Chain Selection */}
          <div className="chain-selector mb-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="inputs_label_left">Select Network</div>
              <select
                value={selectedChainId}
                onChange={(e) => setSelectedChainId(Number(e.target.value))}
                className={`form-select ${Theme === "dark" ? "bg-dark text-light" : "bg-light text-dark"}`}
                style={{ width: 'auto', minWidth: '150px' }}
              >
                {supportedChains.map((chain) => (
                  <option key={chain.id} value={chain.id}>
                    {chainIdToName[chain.id]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className={`wallet-options ${
              Theme === "light" ? "antd-light" : ""
            } `}
            style={{ borderRadius: Theme === "light" ? "2rem" : "" }}
          >
            {connectors
              .filter((item) => item?.name === walletData[item?.name]?.name)
              .sort((a, b) => {
                const order = ["MetaMask", "WalletConnect"];
                return order.indexOf(a.name) - order.indexOf(b.name);
              })
              .map((connector) => (
                <div
                  key={connector.uid}
                  // className=""
                  className={`wallet-item ${
                    Theme === "light" ? "bg-gray" : ""
                  } `}
                  onClick={() => connectWallet(connector, selectedChainId)}
                >
                  <div className="item-box">
                    {connectingWallet === connector.name ? (
                      <div className="wallet-icon">
                        <FadeLoader />
                      </div>
                    ) : (
                      <img
                        src={walletData[connector?.name]?.icon}
                        alt={walletData[connector?.name]?.name}
                        className="wallet-icon"
                      />
                    )}
                    <div>{walletData[connector?.name]?.name}</div>
                  </div>
                  {connector?.name === "MetaMask" &&
                    window.ethereum &&
                    window.ethereum.isMetaMask && <span>Installed</span>}
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="wallet-success">
          <img src={successIcon} alt="succesIcon" />
          Wallet Connected
        </div>
      )}
    </Modal>
  );
};

export default ConnectWalletModal;
