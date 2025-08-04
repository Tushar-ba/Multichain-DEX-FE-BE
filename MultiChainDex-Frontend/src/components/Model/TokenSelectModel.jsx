import { useDispatch, useSelector } from "react-redux";
import { debounce } from "../../helper/func";
import { tokenStats } from "../../store/actions";
import { useCallback, useEffect, useState } from "react";
import useUserContext from "../../Context/useUserContext";
import { Input, Modal, Typography } from "antd";
import { getCryptoIcon } from "../../helper/helper";
import { SearchOutlined } from "@mui/icons-material";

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
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [recentToken, setRecentToken] = useState(() => {
    const storedState = localStorage.getItem("recentToken");
    return storedState ? JSON.parse(storedState) : [];
  });
  const { Theme } = useUserContext();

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
      dispatch(
        tokenStats(generateUrl(query, changeToken !== 1 ? tokenOne?._id : null))
      );
    }, 1000),
    [changeToken]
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
    if (isOpen) {
      if (changeToken === 1) {
        dispatch(tokenStats());
      } else if (tokenOne) {
        dispatch(tokenStats(generateUrl(search, tokenOne?._id)));
      } else {
        dispatch(tokenStats());
      }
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
            Selected Chain: {selectedChain}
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
                      (item) =>
                        item._id ===
                        tokenData?.find((t) => t._id === item._id)?._id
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
                            const newTok = tokenData.find(
                              (item) => item._id === token._id
                            );
                            onSelectToken(newTok);
                            setSearch("");

                            onClose();
                          }}
                        >
                          <img
                            src={token.image || token.img}
                            alt={token.name}
                            className="token-icon"
                            width={"24px"}
                            height={"24px"}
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
              {tokenData?.length > 0 ? (
                <div className="token-section">
                  <Typography.Text
                    className={`token-sectionHead ${
                      Theme === "light" ? "antd-light " : ""
                    } `}
                  >
                    Tokens
                  </Typography.Text>
                  {tokenData?.map((token, index) => (
                    <div
                      onClick={() => {
                        const newTok = tokenData.find(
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
                        src={token.image || token.img}
                        alt={token.ticker}
                        className="token-icon"
                        width={"24px"}
                        height={"24px"}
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
