import { useDispatch, useSelector } from "react-redux";
import { debounce } from "../../helper/func";
import { tokenStats } from "../../store/actions";
import { useCallback, useEffect, useState } from "react";
import useUserContext from "../../Context/useUserContext";
import { Input, Modal, Typography } from "antd";
import { getCryptoIcon } from "../../helper/helper";
import { SearchOutlined } from "@mui/icons-material";
import axiosMain from "../../http/axios/axios_main";
import { useGlobalChain } from "../../Context/GlobalChainContext/GlobalChainContext";

export const SelectTokenModal = ({
  isOpen,
  onClose,
  onSelectToken,
  theme,
  tokenOne,
  changeToken,
  selectedChain,
  errorMessage,
}) => {
  const { isLoading: tokenLoading, tokenData } = useSelector(
    (state) => state.token
  );
  
  // Add local state for tokens if needed
  const [localTokenData, setLocalTokenData] = useState([]);
  const [allTokens, setAllTokens] = useState([]); // Store all tokens for filtering
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [recentToken, setRecentToken] = useState(() => {
    const storedState = localStorage.getItem("recentToken");
    return storedState ? JSON.parse(storedState) : [];
  });
  const { Theme } = useUserContext();
  const { selectedChain: globalSelectedChain } = useGlobalChain();

  function generateUrl(query = null, id = null) {
    // Create the search query string if a search term is provided
    const searchParam = query ? `search=${encodeURIComponent(query)}` : "";

    // Add the ID parameter if provided
    const idParam =
      changeToken !== 1 && id ? `_token=${encodeURIComponent(id)}` : "";

    // Combine the parameters with `&` if both are present
    const queryParams = [searchParam, idParam]
      .filter((param) => param)
      .join("&");

    // Construct the final URL query string
    return queryParams ? `?${queryParams}` : "";
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearch = useCallback(
    debounce((query) => {
      // Filter tokens locally instead of making API calls
      if (allTokens.length > 0) {
        const filteredTokens = allTokens.filter(token => 
          (!globalSelectedChain || token.chain === globalSelectedChain.name) &&
          (token.name.toLowerCase().includes(query.toLowerCase()) ||
           token.symbol.toLowerCase().includes(query.toLowerCase()) ||
           token.address.toLowerCase().includes(query.toLowerCase()))
        );
        setLocalTokenData(filteredTokens);
      }
    }, 300),
    [allTokens, globalSelectedChain]
  );
  // if (tokenLoading) return <div className="loader"></div>;
  const addValue = (value) => {
    setRecentToken((prevState) => {
      // Ensure we have the image URL
      const tokenWithImage = {
        ...value,
        img: value.image || value.img, // Use image as primary source
        image: value.image || value.img,
        ticker: value.ticker || value.symbol // Support both ticker and symbol
      };

      if (prevState.find((val) => val._id === value._id)) {
        // Update the existing token's image URL if it exists
        const updatedState = prevState.map(token => 
          token._id === value._id ? tokenWithImage : token
        );
        localStorage.setItem("recentToken", JSON.stringify(updatedState));
        return updatedState;
      }

      // Add the new value to the existing array
      const newState = [tokenWithImage, ...prevState];

      // If the state has more than 2 items, remove the last one
      if (newState.length > 2) {
        newState.pop();
      }

      // Save the updated state to localStorage
      localStorage.setItem("recentToken", JSON.stringify(newState));

      return newState;
    });
  };
  useEffect(() => {
    const fetchTokensDirectly = async () => {
      if (isOpen) {
        try {
          const response = await axiosMain.get('/api/v1/token/get-token-to-display');
          if (response.data && response.data.isSuccess && response.data.data) {
            const tokens = response.data.data.map((token) => ({
              _id: token.address,
              name: token.data.name,
              symbol: token.data.symbol,
              address: token.address,
              img: token.data.uri,
              image: token.data.uri,
              decimals: token.data.decimals,
              chain: token.data.chain,
              chainId: token.data.chainId,
              ticker: token.data.symbol
            }));
            
            // Filter tokens by global selected chain
            const filteredTokens = globalSelectedChain 
              ? tokens.filter(token => token.chain === globalSelectedChain.name)
              : tokens;
            
            setAllTokens(tokens);
            setLocalTokenData(filteredTokens);
          }
        } catch (error) {
          console.error('Error fetching tokens directly:', error);
        }
      }
    };

    fetchTokensDirectly();
  }, [isOpen]); // Only fetch when modal opens

  // Update displayed tokens when selected chain changes
  useEffect(() => {
    if (allTokens.length > 0) {
      const filteredTokens = allTokens.filter(token => 
        !globalSelectedChain || token.chain === globalSelectedChain.name
      );
      setLocalTokenData(filteredTokens);
    }
  }, [globalSelectedChain, allTokens]);

  // Clear search when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearch("");
    }
  }, [isOpen]);
  return (
    <Modal
      open={isOpen}
      onCancel={() => {
        setSearch("");
        onClose();
      }}
      footer={null}
      // closeIcon={<CloseOutlined  className="modal"/>}
      className={`token-modal-main ${
        Theme === "light" ? "antd-light" : "antd-dark"
      }`}
      title="Select Token"
    >
      <div className={`wallet-modal ${theme === "light" ? "antd-light" : " "}`}>
        {/* Chain Display */}
        <div className="chain-info mb-3">
          <Typography.Text className={`token-sectionHead ${Theme === "light" ? "antd-light" : ""}`}>
            Selected Chain: {globalSelectedChain?.name || 'All Chains'}
          </Typography.Text>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="error-message mb-3" style={{ color: '#c95454' }}>
            {errorMessage}
          </div>
        )}

        <Input
          placeholder="Search by token or address"
          value={search}
          prefix={<SearchOutlined style={{ color: "#8B8CA7" }} />}
          className={`tokenModalInput ${Theme === "dark" ? "" : "antd-light"}`}
          onChange={(e) => {
            setSearch(e.target.value);
            handleSearch(e.target.value);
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
          {search !== ""
            ? null
            : recentToken?.length > 0 && (
                <div className="token-section">
                  <Typography.Text
                    className={`token-sectionHead ${
                      Theme === "light" ? "antd-light " : ""
                    } `}
                  >
                    Recent Searches
                  </Typography.Text>
                  {recentToken
                    ?.filter(
                      (item) => {
                        const availableTokens = localTokenData || tokenData;
                        const foundToken = availableTokens?.find((t) => t._id === item._id);
                        return foundToken && (!globalSelectedChain || foundToken.chain === globalSelectedChain.name);
                      }
                    )
                    ?.map((token, index) => {
                      if (token._id === tokenOne?._id) {
                        return <></>;
                      }
                      return (
                        <div
                          className={`token-item ${
                            index === 0 && "token-item_borderTop"
                          }`}
                          key={index}
                          onClick={() => {
                            const availableTokens = localTokenData || tokenData;
                            const newTok = availableTokens.find(
                              (item) => item._id === token._id
                            );
                            onSelectToken(newTok);
                            setSearch("");

                            onClose();
                          }}
                        >
                          <img
                            src={token.image || token.img || token.uri || getCryptoIcon()}
                            alt={token.name}
                            className="token-icon"
                            width={"24px"}
                            height={"24px"}
                            style={{ 
                              objectFit: 'contain',
                              borderRadius: '50%',
                              display: 'block' // Prevent layout shifts
                            }}
                            loading="lazy" // Add lazy loading
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = getCryptoIcon();
                            }}
                          />
                          <div>
                            <Typography.Text className="token-text">
                              {token.name} - {token.ticker}
                            </Typography.Text>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

          {tokenLoading ? (
            <div
              className="loader"
              style={{
                margin: "auto",
              }}
            ></div>
          ) : (
            <>
              {(tokenData?.length > 0 || localTokenData?.length > 0) ? (
                <div className="token-section">
                  <Typography.Text
                    className={`token-sectionHead ${
                      Theme === "light" ? "antd-light " : ""
                    } `}
                  >
                    Tokens
                  </Typography.Text>
                  {(localTokenData || tokenData)?.filter(token => 
                    !selectedChain || token.chain === selectedChain
                  )?.map((token, index) => (
                    <div
                      onClick={() => {
                        const availableTokens = localTokenData || tokenData;
                        const newTok = availableTokens.find(
                          (item) => item._id === token._id
                        );

                        onSelectToken(newTok);
                        addValue(newTok);
                        setSearch("");
                        onClose();
                      }}
                      className={`token-item ${
                        index === 0 && "token-item_borderTop"
                      }`}
                      key={index}
                    >
                      <img
                        src={token.image || token.img || token.uri || getCryptoIcon()}
                        alt={token.ticker}
                        className="token-icon"
                        width={"24px"}
                        height={"24px"}
                        style={{ 
                          objectFit: 'contain',
                          borderRadius: '50%',
                          display: 'block' // Prevent layout shifts
                        }}
                        loading="lazy" // Add lazy loading
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = getCryptoIcon();
                        }}
                      />
                      <div>
                        <Typography.Text className="token-text">
                          {token.name} - {token.ticker}
                        </Typography.Text>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-center ">No Token Found</span>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
