import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, createConfig, http } from "wagmi";
import { walletConnect } from "wagmi/connectors";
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
import { BrowserRouter } from "react-router-dom";
import createSagaMiddleware from "redux-saga";
import { applyMiddleware, compose, createStore } from "redux";
import rootReducer from "./store/reducer";
import {
  watchDashboard,
  watchToken,
  watchSlippage,
  watchLiquidity,
  watchWallet,
  watchPoolDetail,
} from "./store/sagas";
import { Provider } from "react-redux";
import UserState from "./Context/UserContext/UserState";
import { ChainProvider } from "./Context/ChainContext/ChainProvider";
import { GlobalChainProvider } from "./Context/GlobalChainContext/GlobalChainContext";

const projectId = "8c963e6e044549c04fdc38419fd26a01";

export const config = createConfig({
  chains: [
    polygonAmoy,
    polygon,
    arbitrumSepolia,
    sepolia,
    holesky,
    bscTestnet,
    baseSepolia,
    optimism,
    avalanche
  ],
  connectors: [walletConnect({ projectId })],
  transports: {
    [polygonAmoy.id]: http(),
    [polygon.id]: http(),
    [arbitrumSepolia.id]: http(),
    [sepolia.id]: http(),
    [holesky.id]: http(),
    [bscTestnet.id]: http(),
    [baseSepolia.id]: http(),
    [optimism.id]: http(),
    [avalanche.id]: http(),
  },
  // Set default chain to Polygon Amoy
  defaultChainId: polygonAmoy.id,
});
const queryClient = new QueryClient();

const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

const sagaMiddleware = createSagaMiddleware();

const store = createStore(
  rootReducer,
  composeEnhancers(applyMiddleware(sagaMiddleware))
);

sagaMiddleware.run(watchDashboard);
sagaMiddleware.run(watchToken);
sagaMiddleware.run(watchSlippage);
sagaMiddleware.run(watchLiquidity);
sagaMiddleware.run(watchWallet);
sagaMiddleware.run(watchPoolDetail);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <UserState>
              <ChainProvider>
                <GlobalChainProvider>
                  <App />
                </GlobalChainProvider>
              </ChainProvider>
            </UserState>
          </BrowserRouter>
        </QueryClientProvider>
      </WagmiProvider>
    </Provider>
  </React.StrictMode>
);
