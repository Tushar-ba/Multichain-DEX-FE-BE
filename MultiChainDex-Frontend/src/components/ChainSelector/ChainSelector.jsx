import React, { useState } from 'react';
import { Dropdown, Button } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { useGlobalChain } from '../../Context/GlobalChainContext/GlobalChainContext';
import useUserContext from '../../Context/useUserContext';
import './ChainSelector.css';

const ChainSelector = () => {
  const { selectedChain, switchToChain, supportedChains } = useGlobalChain();
  const { Theme } = useUserContext();
  const [isOpen, setIsOpen] = useState(false);

  const handleChainSelect = async (chain) => {
    await switchToChain(chain.id);
    setIsOpen(false);
  };

  const items = supportedChains.map((chain) => ({
    key: chain.id,
    label: (
      <div 
        className="chain-option"
        onClick={() => handleChainSelect(chain)}
      >
        <span className="chain-icon">{chain.icon}</span>
        <span className="chain-name">{chain.name}</span>
        {selectedChain.id === chain.id && (
          <span className="selected-indicator">✓</span>
        )}
      </div>
    ),
  }));

  return (
    <Dropdown
      menu={{ items }}
      trigger={['click']}
      open={isOpen}
      onOpenChange={setIsOpen}
      placement="bottomRight"
    >
      <Button 
        className={`chain-selector ${Theme === 'dark' ? 'dark' : 'light'}`}
        size="middle"
      >
        <span className="chain-icon">{selectedChain.icon}</span>
        <span className="chain-name">{selectedChain.name}</span>
        <DownOutlined className="dropdown-icon" />
      </Button>
    </Dropdown>
  );
};

export default ChainSelector; 