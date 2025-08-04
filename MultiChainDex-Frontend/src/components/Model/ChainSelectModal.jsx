import { useCallback, useEffect, useState } from "react";
import useUserContext from "../../Context/useUserContext";
import { Input, Modal, Typography } from "antd";
import { SearchOutlined } from "@mui/icons-material";

import eth from "../../eth.svg";

// Import chain configurations
import {
  polygonAmoy,
  polygon,
  arbitrumSepolia,
  sepolia,
  holesky,
  bscTestnet,
  baseSepolia,
  optimism,
  avalanche
} from "wagmi/chains";

// Define chain data with additional properties for display
const chainData = [
  {
    ...polygonAmoy,
    img: "https://s2.coinmarketcap.com/static/img/coins/32x32/3890.png",
    ticker: "MATIC",
    name: "Polygon Amoy Testnet"
  },
  {
    ...polygon,
    img: "https://s2.coinmarketcap.com/static/img/coins/32x32/3890.png",
    ticker: "MATIC",
    name: "Polygon Mainnet"
  },
  {
    ...arbitrumSepolia,
    img: eth,
    ticker: "ETH",
    name: "Arbitrum Sepolia"
  },
  {
    ...sepolia,
    img: eth,
    ticker: "ETH",
    name: "Ethereum Sepolia"
  },
  {
    ...holesky,
    img: eth,
    ticker: "ETH",
    name: "Ethereum Holesky"
  },
  {
    ...bscTestnet,
    img: "https://s2.coinmarketcap.com/static/img/coins/32x32/1839.png",
    ticker: "BNB",
    name: "BSC Testnet"
  },
  {
    ...baseSepolia,
    img: eth,
    ticker: "ETH",
    name: "Base Sepolia"
  },
  {
    ...optimism,
    img: "https://s2.coinmarketcap.com/static/img/coins/32x32/11840.png",
    ticker: "ETH",
    name: "Optimism"
  },
  {
    ...avalanche,
    img: "https://s2.coinmarketcap.com/static/img/coins/32x32/5805.png",
    ticker: "AVAX",
    name: "Avalanche"
  }
];

export const SelectChainModal = ({
  isOpen,
  onClose,
  onSelectChain,
  theme,
  selectedChain,
}) => {
  const [search, setSearch] = useState("");
  const [filteredChains, setFilteredChains] = useState(chainData);
  const [recentChains, setRecentChains] = useState(() => {
    const storedState = localStorage.getItem("recentChains");
    return storedState ? JSON.parse(storedState) : [];
  });
  const { Theme } = useUserContext();

  // Filter chains based on search
  const handleSearch = useCallback((query) => {
    if (!query.trim()) {
      setFilteredChains(chainData);
      return;
    }
    
    const filtered = chainData.filter((chain) =>
      chain.name.toLowerCase().includes(query.toLowerCase()) ||
      chain.ticker.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredChains(filtered);
  }, []);

  // Add chain to recent selections
  const addToRecent = (chain) => {
    setRecentChains((prevState) => {
      if (prevState.find((val) => val.id === chain.id)) {
        return prevState; // Do nothing if the chain is already in the array
      }
      
      const newState = [chain, ...prevState]; // Add at the start
      
      // Keep only the last 3 recent chains
      if (newState.length > 3) {
        newState.pop();
      }
      
      // Save to localStorage
      localStorage.setItem("recentChains", JSON.stringify(newState));
      
      return newState;
    });
  };

  useEffect(() => {
    handleSearch(search);
  }, [search, handleSearch]);

  return (
    <Modal
      open={isOpen}
      onCancel={() => {
        setSearch("");
        onClose();
      }}
      footer={null}
      className={`token-modal-main ${
        Theme === "light" ? "antd-light" : "antd-dark"
      }`}
      title="Select Chain"
    >
      <div className={`wallet-modal ${theme === "light" ? "antd-light" : " "}`}>
        <Input
          placeholder="Search by chain name"
          value={search}
          prefix={<SearchOutlined style={{ color: "#8B8CA7" }} />}
          className={`tokenModalInput ${Theme === "dark" ? "" : "antd-light"}`}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            maxHeight: "500px",
            overflowY: "auto",
          }}
        >
          {search === "" && recentChains?.length > 0 && (
            <div className="token-section">
              <Typography.Text
                className={`token-sectionHead ${
                  Theme === "light" ? "antd-light " : ""
                } `}
              >
                Recent Chains
              </Typography.Text>
              {recentChains.map((chain, index) => {
                if (chain.id === selectedChain?.id) {
                  return null;
                }
                return (
                  <div
                    className={`token-item ${
                      index === 0 && "token-item_borderTop"
                    }`}
                    key={chain.id}
                    onClick={() => {
                      onSelectChain(chain);
                      setSearch("");
                      onClose();
                    }}
                  >
                    <img
                      src={chain.img}
                      alt={chain.name}
                      className="token-icon"
                      width={"24px"}
                      height={"24px"}
                    />
                    <div>
                      <Typography.Text className="token-text">
                        {chain.name}
                      </Typography.Text>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="token-section">
            <Typography.Text
              className={`token-sectionHead ${
                Theme === "light" ? "antd-light " : ""
              } `}
            >
              {search !== "" ? "Search Results" : "Chains"}
            </Typography.Text>
            
            {filteredChains.length > 0 ? (
              filteredChains.map((chain, index) => (
                <div
                  onClick={() => {
                    onSelectChain(chain);
                    addToRecent(chain);
                    setSearch("");
                    onClose();
                  }}
                  className={`token-item ${
                    index === 0 && "token-item_borderTop"
                  }`}
                  key={chain.id}
                >
                  <img
                    src={chain.img}
                    alt={chain.ticker}
                    className="token-icon"
                    width={"24px"}
                    height={"24px"}
                  />
                  <div>
                    <Typography.Text className="token-text">
                      {chain.name}
                    </Typography.Text>
                  </div>
                </div>
              ))
            ) : (
              <span className="text-center">No Chain Found</span>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
