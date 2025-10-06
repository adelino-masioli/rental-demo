import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './WalletConnection.css';

const WalletConnection = () => {
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState('');
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          const provider = new ethers.BrowserProvider(window.ethereum);
          setProvider(provider);
          setAccount(accounts[0]);
          setIsConnected(true);
          await getBalance(accounts[0], provider);
        }
      } catch (err) {
        console.error('Error checking wallet connection:', err);
      }
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    try {
      setError('');
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(provider);
      setAccount(accounts[0]);
      setIsConnected(true);
      await getBalance(accounts[0], provider);

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    } catch (err) {
      if (err.code === 4001) {
        setError('Connection rejected by user');
      } else {
        setError('Failed to connect wallet: ' + err.message);
      }
    }
  };

  const disconnectWallet = () => {
    setAccount('');
    setBalance('');
    setIsConnected(false);
    setError('');
    setProvider(null);
    
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      setAccount(accounts[0]);
      if (provider) {
        getBalance(accounts[0], provider);
      }
    }
  };

  const handleChainChanged = () => {
    window.location.reload();
  };

  const getBalance = async (address, provider) => {
    try {
      const balance = await provider.getBalance(address);
      const balanceInEth = ethers.formatEther(balance);
      setBalance(parseFloat(balanceInEth).toFixed(4));
    } catch (err) {
      console.error('Error getting balance:', err);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="wallet-connection">
      <div className="wallet-container">
        {!isConnected ? (
          <button 
            className="connect-btn"
            onClick={connectWallet}
          >
            Connect Wallet
          </button>
        ) : (
          <div className="wallet-info">
            <div className="wallet-address">
              <span className="label">Address:</span>
              <span className="address">{formatAddress(account)}</span>
            </div>
            {balance && (
              <div className="wallet-balance">
                <span className="label">Balance:</span>
                <span className="balance">{balance} ETH</span>
              </div>
            )}
            <button 
              className="disconnect-btn"
              onClick={disconnectWallet}
            >
              Disconnect
            </button>
          </div>
        )}
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletConnection;
