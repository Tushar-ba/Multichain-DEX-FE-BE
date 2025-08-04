import React, { createContext, useContext, useState, useEffect } from 'react';
import { useChainId, useSwitchChain } from 'wagmi';

const GlobalChainContext = createContext();

export const useGlobalChain = () => {
  const context = useContext(GlobalChainContext);
  if (!context) {
    throw new Error('useGlobalChain must be used within a GlobalChainProvider');
  }
  return context;
};

export const GlobalChainProvider = ({ children }) => {
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  
  // Default supported chains - testnets only
  const supportedChains = [
    {
      id: 11155111,
      name: 'Sepolia',
      icon: '🔴',
      rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com'
    },
    {
      id: 80002,
      name: 'Polygon Amoy',
      icon: '🟣',
      rpcUrl: 'https://rpc-amoy.polygon.technology'
    },
    {
      id: 421614,
      name: 'Arbitrum Sepolia',
      icon: '🔵',
      rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc'
    },
    {
      id: 17000,
      name: 'Holesky',
      icon: '🔴',
      rpcUrl: 'https://eth-holesky.g.alchemy.com/v2/your-api-key'
    },
    {
      id: 97,
      name: 'BSC Testnet',
      icon: '🟡',
      rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545'
    },
    {
      id: 84532,
      name: 'Base Sepolia',
      icon: '🔵',
      rpcUrl: 'https://sepolia.base.org'
    },
    {
      id: 11155420,
      name: 'Optimism Sepolia',
      icon: '🔴',
      rpcUrl: 'https://sepolia.optimism.io'
    },
    {
      id: 43113,
      name: 'Avalanche Fuji',
      icon: '🔴',
      rpcUrl: 'https://avalanche-fuji.drpc.org'
    }
  ];

  const [selectedChain, setSelectedChain] = useState(() => {
    // Initialize with current chain or default to Sepolia
    const currentChain = supportedChains.find(chain => chain.id === chainId);
    return currentChain || supportedChains[0];
  });

  // Update selected chain when wallet chain changes
  useEffect(() => {
    if (chainId) {
      const chain = supportedChains.find(chain => chain.id === chainId);
      if (chain) {
        setSelectedChain(chain);
      }
    }
  }, [chainId]);

  const switchToChain = async (chainId) => {
    try {
      await switchChain({ chainId });
      const chain = supportedChains.find(chain => chain.id === chainId);
      if (chain) {
        setSelectedChain(chain);
      }
    } catch (error) {
      console.error('Failed to switch chain:', error);
    }
  };

  const value = {
    selectedChain,
    setSelectedChain,
    switchToChain,
    supportedChains,
    chainId
  };

  return (
    <GlobalChainContext.Provider value={value}>
      {children}
    </GlobalChainContext.Provider>
  );
}; 