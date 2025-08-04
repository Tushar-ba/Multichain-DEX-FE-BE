const tokens = [
    // Sepolia Tokens (Chain ID: 11155111)
    {
        address: '0x7d42a5f6D1Ea6F91a6b7D689cd6728ac5d156f2f',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x16715e3E288d66E5121f04170024292ed869A5e4',
        data: {
            name: 'Ethereum',
            symbol: 'ETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x1A9c25FC0D58eEfb8667c1b00306b0E8F818105e',
        data: {
            name: 'Solana',
            symbol: 'SOL',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/solana.jpg',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x7e2b4272C6bED86B8037513264a111d56fc5cf8d',
        data: {
            name: 'TrumpCoin',
            symbol: 'TRUMP',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x0fDd2BF7EafC7661fCb9FA9874DcB0eEc5ff5C3e',
        data: {
            name: 'Dogecoin',
            symbol: 'DGC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/dogecoin-doge-logo.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x04AD9498285B07aac100f15A948f314070a09B28',
        data: {
            name: 'SUI',
            symbol: 'SUI',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/sui-sui-logo.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
        data: {
            name: 'Tether USD',
            symbol: 'USDT',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    {
        address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
        data: {
            name: 'Wrapped Bitcoin',
            symbol: 'WBTC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/wrapped-bitcoin-wbtc-logo.png',
            decimals: 18,
            chain: "Sepolia",
            chainId: 11155111
        }
    },
    
    // Polygon Amoy Tokens (Chain ID: 80002) - Using deployed addresses
    {
        address: '0x53d6df2091A22165d89037926A59F81c0AAD33e0',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    {
        address: '0x0000000000000000000000000000000000001010',
        data: {
            name: 'MATIC',
            symbol: 'MATIC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/polygon-matic-logo.png',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    {
        address: '0xD68fD63DEea890b898AfeCb7A1F4cC28646cC54A',
        data: {
            name: 'TrumpCoin',
            symbol: 'TRUMP',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    {
        address: '0x6645445399582db7C67645b8AD83Bb8877D71f7d',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    {
        address: '0x9Bb3FB3A4df28BcF38B967d16F7c06a447f1AE4A',
        data: {
            name: 'Solana',
            symbol: 'SOL',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/solana.jpg',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    {
        address: '0x3dC326C8123d1129260f88A5D8E6B1FC281f9500',
        data: {
            name: 'SUI',
            symbol: 'SUI',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/sui-sui-logo.png',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    {
        address: '0x1204F716E3431c43ABA28AB442766a1700146c09',
        data: {
            name: 'Dogecoin',
            symbol: 'DOGE',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/dogecoin-doge-logo.png',
            decimals: 18,
            chain: "Polygon Amoy",
            chainId: 80002
        }
    },
    
    // Arbitrum Sepolia Tokens (Chain ID: 421614)
    {
        address: '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Arbitrum Sepolia",
            chainId: 421614
        }
    },
    {
        address: '0x0000000000000000000000000000000000000000',
        data: {
            name: 'Ethereum',
            symbol: 'ETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Arbitrum Sepolia",
            chainId: 421614
        }
    },
    {
        address: '0x912CE59144191C1204E64559FE8253a0e49E6548',
        data: {
            name: 'Arbitrum',
            symbol: 'ARB',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/arbitrum-arb-logo.png',
            decimals: 18,
            chain: "Arbitrum Sepolia",
            chainId: 421614
        }
    },
    {
        address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
        data: {
            name: 'Tether USD',
            symbol: 'USDT',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Arbitrum Sepolia",
            chainId: 421614
        }
    },
    {
        address: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f',
        data: {
            name: 'Wrapped Bitcoin',
            symbol: 'WBTC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/wrapped-bitcoin-wbtc-logo.png',
            decimals: 18,
            chain: "Arbitrum Sepolia",
            chainId: 421614
        }
    },
    {
        address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Arbitrum Sepolia",
            chainId: 421614
        }
    },

    // BSC Testnet Tokens (Chain ID: 97) - Using deployed addresses
    {
        address: '0xBB251a43D8e5EAD9a4CAe64E13177268e59b5073',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },
    {
        address: '0x0000000000000000000000000000000000000000',
        data: {
            name: 'BNB',
            symbol: 'BNB',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/bnb-bnb-logo.png',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },
    {
        address: '0x48bd778Caa0a04FC93AF8ab87B391Ed40C335C95',
        data: {
            name: 'TrumpCoin',
            symbol: 'TRUMP',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },
    {
        address: '0xcEF6B5286eC1d0d2a50d84e2222063424993034D',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },
    {
        address: '0x9EC9E9e2AcF033Cc75EBd055CFd2367Bb4B1c984',
        data: {
            name: 'Solana',
            symbol: 'SOL',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/solana.jpg',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },
    {
        address: '0x87DC2EB8D7D9dE61C8fD6De83eb23331dE133722',
        data: {
            name: 'SUI',
            symbol: 'SUI',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/sui-sui-logo.png',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },
    {
        address: '0x520275aABA38E1403bb7A700eC697a76FB991427',
        data: {
            name: 'Dogecoin',
            symbol: 'DOGE',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/dogecoin-doge-logo.png',
            decimals: 18,
            chain: "BSC Testnet",
            chainId: 97
        }
    },

    // Optimism Sepolia Tokens (Chain ID: 11155420) - Using deployed addresses
    {
        address: '0xf1bE638a1f4Cdbba0078256E54920b33D4639517',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },
    {
        address: '0x0000000000000000000000000000000000000000',
        data: {
            name: 'Ethereum',
            symbol: 'ETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },
    {
        address: '0x4bEABeB5464fc05C00D3f96a5C7F627ef882d251',
        data: {
            name: 'TrumpCoin',
            symbol: 'TRUMP',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },
    {
        address: '0x3bb24b202F287e025Ef69a2666b6531DcdAA6FEA',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },
    {
        address: '0xa215ED57831d3Ac18Eb878c8D354536dE89DA223',
        data: {
            name: 'Solana',
            symbol: 'SOL',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/solana.jpg',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },
    {
        address: '0x42634B27c31dc1235184F32a5D1F086338fB12F0',
        data: {
            name: 'SUI',
            symbol: 'SUI',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/sui-sui-logo.png',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },
    {
        address: '0x0D2839961f851a9c655b6A834B3D95547a45d7db',
        data: {
            name: 'Dogecoin',
            symbol: 'DOGE',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/dogecoin-doge-logo.png',
            decimals: 18,
            chain: "Optimism Sepolia",
            chainId: 11155420
        }
    },

    // Avalanche Fuji Tokens (Chain ID: 43113) - Using deployed addresses
    {
        address: '0x6eF270de76beaD742E3f82083b8b0EA2C3E45Bd1',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },
    {
        address: '0x0000000000000000000000000000000000000000',
        data: {
            name: 'Avalanche',
            symbol: 'AVAX',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/avalanche-avax-logo.png',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },
    {
        address: '0xC0D63F30c9E187Dd13bdf16b5b1f5d8C0962F410',
        data: {
            name: 'TrumpCoin',
            symbol: 'TRUMP',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },
    {
        address: '0xb3cf5594b3F12F8fF3dC2C583b3BF08c3Bf6DD76',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },
    {
        address: '0x17adf641B9192E7655F1A888084C8a6F9124Ec4a',
        data: {
            name: 'Solana',
            symbol: 'SOL',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/solana.jpg',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },
    {
        address: '0x0945087D95713c9a723E54E5EF79f99F83E2aF96',
        data: {
            name: 'SUI',
            symbol: 'SUI',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/sui-sui-logo.png',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },
    {
        address: '0x5cC933c9DA24e8627AC6EC5f1b173fB3F7248780',
        data: {
            name: 'Dogecoin',
            symbol: 'DOGE',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/dogecoin-doge-logo.png',
            decimals: 18,
            chain: "Avalanche Fuji",
            chainId: 43113
        }
    },

    // Holesky Tokens (Chain ID: 17000)
    {
        address: '0x0000000000000000000000000000000000000000',
        data: {
            name: 'Ethereum',
            symbol: 'ETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Holesky",
            chainId: 17000
        }
    },
    {
        address: '0x7d42a5f6D1Ea6F91a6b7D689cd6728ac5d156f2f',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Holesky",
            chainId: 17000
        }
    },
    {
        address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
        data: {
            name: 'Tether USD',
            symbol: 'USDT',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Holesky",
            chainId: 17000
        }
    },
    {
        address: '0x16715e3E288d66E5121f04170024292ed869A5e4',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Holesky",
            chainId: 17000
        }
    },

    // Base Sepolia Tokens (Chain ID: 84532)
    {
        address: '0x0000000000000000000000000000000000000000',
        data: {
            name: 'Ethereum',
            symbol: 'ETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Base Sepolia",
            chainId: 84532
        }
    },
    {
        address: '0x7d42a5f6D1Ea6F91a6b7D689cd6728ac5d156f2f',
        data: {
            name: 'USD Coin',
            symbol: 'USDC',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/usd-coin-usdc-logo.png',
            decimals: 18,
            chain: "Base Sepolia",
            chainId: 84532
        }
    },
    {
        address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
        data: {
            name: 'Tether USD',
            symbol: 'USDT',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/main/tether-usdt-logo.png',
            decimals: 18,
            chain: "Base Sepolia",
            chainId: 84532
        }
    },
    {
        address: '0x16715e3E288d66E5121f04170024292ed869A5e4',
        data: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            uri: 'https://raw.githubusercontent.com/Tushar-ba/metadata/refs/heads/main/Ethereum-Logo-PNG-Free-Image.png',
            decimals: 18,
            chain: "Base Sepolia",
            chainId: 84532
        }
    }
]
 
export { tokens }
 
 