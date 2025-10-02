// src/services/SolanaService.js
import { getApiUrl } from '../config/api';

// Keep imports lightweight at module load time. We'll dynamically import
// @solana/web3.js when we actually need to create a Connection or use PublicKey.
let Connection = null;
let PublicKey = null;

const SOLANA_RPC_URL = process.env.REACT_APP_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
const TOKEN_MINT_ADDRESS = process.env.REACT_APP_TOKEN_MINT_ADDRESS;

class SolanaService {
  constructor() {
    this.connection = null;
    this.initialized = false;
    this.cluster = 'devnet';
    this.initializeConnection();
  }

  async initializeConnection() {
    try {
      if (!SOLANA_RPC_URL) {
        console.warn('SOLANA_RPC_URL not configured');
        this.initialized = false;
        return;
      }

      // Dynamically load the web3 module and create the connection lazily.
      if (!Connection || !PublicKey) {
        try {
          const web3 = await import('@solana/web3.js');
          Connection = web3.Connection;
          PublicKey = web3.PublicKey;
        } catch (impErr) {
          console.warn('Unable to import @solana/web3.js at runtime:', impErr);
        }
      }

      if (Connection) {
        this.connection = new Connection(SOLANA_RPC_URL, 'confirmed');

        try {
          const version = await this.connection.getVersion();
          console.log('\u2705 Solana connection established:', version);
          this.initialized = true;
        } catch (connectionError) {
          console.warn('\u26a0\ufe0f Solana connection test failed, but service available:', connectionError.message);
          this.initialized = true;
        }
      } else {
        console.warn('Solana Connection unavailable because @solana/web3.js failed to load');
        this.initialized = false;
      }
      
    } catch (error) {
      console.error('❌ Failed to initialize Solana connection:', error);
      this.initialized = false;
    }
  }

  isReady() {
    return this.initialized && this.connection;
  }

  async checkSolanaStatus() {
    try {
      const response = await fetch(getApiUrl('/solana/status'));
      if (!response.ok) {
        throw new Error('Failed to fetch Solana status');
      }
      return await response.json();
    } catch (error) {
      console.error('Error checking Solana status:', error);
      return { success: false, solana_enabled: false, error: error.message };
    }
  }

  async mintToken() {
    try {
      const response = await fetch(getApiUrl('/solana/mint_token'), { method: 'POST' });
      return await response.json();
    } catch (error) {
      console.error('Error minting token:', error);
      return { success: false, error: error.message };
    }
  }

  async getTokenBalance(walletAddress) {
    if (!walletAddress) return { success: false, balance: 0, formatted_balance: "0" };
    try {
      const response = await fetch(getApiUrl(`/token_balance/${walletAddress}`));
      return await response.json();
    } catch (error) {
      console.error('Error getting token balance:', error);
      return { success: false, balance: 0, formatted_balance: "0", error: error.message };
    }
  }

  async getTransactionHistory(walletAddress) {
    if (!walletAddress) return { success: false, history: [] };
    try {
      const response = await fetch(getApiUrl(`/solana/history/${walletAddress}`));
      return await response.json();
    } catch (error) {
      console.error('Error getting transaction history:', error);
      return { success: false, history: [], error: error.message };
    }
  }

  async claimTokens(sessionId, walletAddress) {
    try {
      const response = await fetch(getApiUrl('/claim_tokens'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          wallet_address: walletAddress
        })
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error claiming tokens:', error);
      throw error;
    }
  }

  async validateWalletAddress(address) {
    try {
      if (!PublicKey) {
        const web3 = await import('@solana/web3.js');
        PublicKey = web3.PublicKey;
      }

      new PublicKey(address);
      return true;
    } catch {
      return false;
    }
  }

  getExplorerUrl(transactionId) {
    if (!transactionId) return '';
    return `https://explorer.solana.com/tx/${transactionId}?cluster=${this.cluster}`;
  }

  getConfig() {
    return {
      rpcUrl: SOLANA_RPC_URL,
      tokenMint: TOKEN_MINT_ADDRESS,
      initialized: this.initialized
    };
  }
}

const solanaServiceInstance = new SolanaService();
export default solanaServiceInstance;