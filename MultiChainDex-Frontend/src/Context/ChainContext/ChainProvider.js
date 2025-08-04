import React, { createContext, useContext, useState, useEffect } from 'react';
import { useChainId, useSwitchChain, useConfig } from 'wagmi';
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
} from 'wagmi/chains';

const ChainContext = createContext();

export const supportedChains = [
  polygonAmoy,
  polygon,
  arbitrumSepolia,
  sepolia,
  holesky,
  bscTestnet,
  baseSepolia,
  optimism,
  avalanche
];

export const chainIdToName = {
  [polygonAmoy.id]: 'Polygon Amoy',
  [polygon.id]: 'Polygon',
  [arbitrumSepolia.id]: 'Arbitrum Sepolia',
  [sepolia.id]: 'Sepolia',
  [holesky.id]: 'Holesky',
  [bscTestnet.id]: 'BSC Testnet',
  [baseSepolia.id]: 'Base Sepolia',
  [optimism.id]: 'Optimism',
  [avalanche.id]: 'Avalanche'
};

export const chainNameToId = {
  'Polygon Amoy': polygonAmoy.id,
  'Polygon': polygon.id,
  'Arbitrum Sepolia': arbitrumSepolia.id,
  'Sepolia': sepolia.id,
  'Holesky': holesky.id,
  'BSC Testnet': bscTestnet.id,
  'Base Sepolia': baseSepolia.id,
  'Optimism': optimism.id,
  'Avalanche': avalanche.id
};

export const ChainProvider = ({ children }) => {
  const chainId = useChainId();
  const { chains } = useConfig();
  const { switchChain } = useSwitchChain();
  const [selectedChain, setSelectedChain] = useState(null);

  useEffect(() => {
    // Set initial chain from wallet if connected
    if (chainId) {
      const currentChain = chains.find(chain => chain.id === chainId);
      setSelectedChain(currentChain);
    }
  }, [chainId, chains]);

  const handleChainChange = async (chainName) => {
    try {
      const chainId = chainNameToId[chainName];
      if (switchChain && chainId) {
        await switchChain({ chainId });
      }
      setSelectedChain(chainName);
    } catch (error) {
      console.error('Error switching chain:', error);
    }
  };

  const value = {
    selectedChain,
    setSelectedChain,
    handleChainChange,
    supportedChains,
    chainIdToName
  };

  return (
    <ChainContext.Provider value={value}>
      {children}
    </ChainContext.Provider>
  );
};

export const useChainContext = () => {
  const context = useContext(ChainContext);
  if (!context) {
    throw new Error('useChainContext must be used within a ChainProvider');
  }
  return context;
};
