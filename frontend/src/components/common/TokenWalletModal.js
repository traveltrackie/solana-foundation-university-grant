import React, { useState, useEffect, useMemo, useCallback } from 'react';
import styled from 'styled-components';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useGameStore } from '../../state/gameStore';
import { EnhancedButton } from './AdventureComponents';
import LoadingSpinner from './LoadingSpinner';
import Modal from './Modal';
import { gameAPI } from '../../services/api';
import SolanaService from '../../services/solana';


// Styled Components for TokenWalletModal content

// New Header Styles
const ModalHeaderBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-m) var(--spacing-l);
  border-bottom: 1px solid rgba(var(--color-supporting-rgb), 0.2);
  background-color: rgba(var(--color-surface-rgb), 0.03); /* Subtle Mahogany tint for header */
`;

const WalletInfo = styled.div`
  display: flex;
  /* align-items: center; Align items to start if stacking vertically */
  flex-direction: column; /* Stack label and address */
  align-items: flex-start; /* Align items to the left */
  gap: var(--spacing-xxs); /* Small gap between label and address */
`;

const InfoLabel = styled.span`
  font-family: var(--font-family-body);
  font-size: var(--font-body-small); /* Small font size */
  color: rgba(var(--color-surface-rgb), 0.7); /* Muted Rich Mahogany */
  font-weight: 500; /* Medium weight for clarity */
`;

const WalletAddressDisplay = styled.div`
  font-family: var(--font-family-monospace);
  font-size: var(--font-body-small);
  color: var(--color-surface);
  background-color: rgba(var(--color-neutral-rgb), 0.5); /* Parchment slightly see-through */
  padding: var(--spacing-xs) var(--spacing-s);
  border-radius: var(--border-radius-small);
  border: 1px solid rgba(var(--color-supporting-rgb), 0.3);
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);

  .copy-icon {
    cursor: pointer;
    font-size: 1rem; /* Smaller icon */
    color: var(--color-secondary); /* Adventure Orange */
    &:hover {
      color: var(--color-primary); /* Treasure Gold */
    }
  }
`;

const FullAddressTooltip = styled.span`
  visibility: hidden;
  width: auto;
  background-color: var(--color-surface); /* Rich Mahogany */
  color: var(--color-neutral); /* Parchment Cream */
  text-align: center;
  border-radius: var(--border-radius-small);
  padding: var(--spacing-xs) var(--spacing-s);
  position: absolute;
  z-index: var(--z-index-tooltip);
  bottom: 125%; /* Position above the item */
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity var(--transition-short);
  font-family: var(--font-family-monospace);
  font-size: var(--font-body-small);
  white-space: nowrap;
  box-shadow: var(--elevation-2);

  &::after { /* Tooltip arrow */
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -5px;
    border-width: 5px;
    border-style: solid;
    border-color: var(--color-surface) transparent transparent transparent;
  }
`;

const TruncatedAddress = styled.span`
  cursor: help;
  position: relative; /* For tooltip positioning */
  &:hover ${FullAddressTooltip} {
    visibility: visible;
    opacity: 1;
  }
`;

const ConnectionStatusBadge = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: var(--font-body-small);
  font-weight: 500; /* Poppins Medium */
  padding: var(--spacing-xs) var(--spacing-s);
  border-radius: var(--border-radius-full); /* Pill shape */

  &.connected {
    background-color: rgba(var(--color-accent-rgb), 0.15); /* Emerald Green tint */
    color: var(--color-accent);
    border: 1px solid rgba(var(--color-accent-rgb), 0.3);
  }
  &.disconnected {
    background-color: rgba(var(--color-secondary-rgb), 0.15); /* Adventure Orange tint */
    color: var(--color-secondary);
    border: 1px solid rgba(var(--color-secondary-rgb), 0.3);
  }
  &.loading {
    background-color: rgba(var(--color-tertiary-rgb), 0.15); /* Deep Ocean Blue tint */
    color: var(--color-tertiary);
    border: 1px solid rgba(var(--color-tertiary-rgb), 0.3);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: var(--border-radius-full);
    background-color: currentColor; /* Inherits color from parent text */
  }
`;


const WalletContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-l); /* Spacing between sections */
  padding: var(--spacing-l); /* Padding for the main content area below header */
`;

const Section = styled.div`
  padding: var(--spacing-l);
  background-color: rgba(var(--color-neutral-rgb), 0.7); /* More opaque Parchment */
  border-radius: var(--border-radius-large); /* M3 Large */
  border: 1px solid var(--card-border-color);
  box-shadow: var(--elevation-1);
`;

const SectionTitle = styled.h4` /* Already h4, using theme vars now */
  font-family: var(--font-family-secondary-heading); /* Poppins */
  color: var(--color-tertiary); /* Deep Ocean Blue */
  font-size: var(--font-title-medium); /* M3 Title Medium */
  margin: 0 0 var(--spacing-m) 0; /* Consistent margin */
  display: flex;
  align-items: center;
  gap: var(--spacing-s); /* Consistent gap */

  .material-icons-round {
    color: var(--color-tertiary); /* Deep Ocean Blue for icon */
    font-size: 1.5em; /* Slightly larger icon relative to text */
    margin-bottom: -2px; /* Fine-tune alignment */
  }
`;

const StyledTokenAmountInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--color-supporting);
  border-radius: var(--border-radius-medium);
  background: var(--color-neutral);
  color: var(--color-surface);
  font-family: var(--font-family-body); /* Standard body font */
  font-size: var(--font-body-medium); /* Standard body font size */
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2px rgba(var(--color-primary-rgb), 0.3);
  }

  /* Hide number input spinners for a cleaner look - optional */
  &[type=number]::-webkit-inner-spin-button,
  &[type=number]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  &[type=number] {
    -moz-appearance: textfield; /* Firefox */
  }
`;

// Status Display
const StatusCard = styled(Section)`
  background-color: rgba(var(--color-tertiary-rgb), 0.05);
  border-color: rgba(var(--color-tertiary-rgb), 0.2);
`;
const StatusContent = styled.div``;
const StatusLoading = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-surface);
`;
const StatusDisplay = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;
const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;
const StatusDot = styled.span`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: ${props => props.active ? 'var(--color-accent)' : 'var(--color-secondary)'};
  box-shadow: 0 0 0 2px ${props => props.active ? 'rgba(var(--color-accent-rgb), 0.2)' : 'rgba(var(--color-secondary-rgb), 0.2)'};
`;
const StatusInfo = styled.div`
  display: flex;
  flex-direction: column;
`;
const StatusText = styled.span`
  font-weight: 600;
  color: var(--color-surface);
`;
const NetworkInfo = styled.span`
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.7);
`;
const StatusError = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-secondary);
`;


// Balance Display
const BalanceCard = styled(Section)`
  /* background: linear-gradient(145deg, rgba(var(--color-primary-rgb), 0.8), rgba(var(--color-secondary-rgb), 0.8)); /* Gold to Orange, slightly transparent */
  background-color: rgba(var(--color-surface-rgb), 0.03); /* Subtle Mahogany tint, similar to ModalHeaderBar */
  /* color: var(--color-surface); /* Rich Mahogany text on the gradient */ /* This will be inherited or set by children */
  text-align: center;
  padding: var(--spacing-l); /* Adjusted padding slightly */
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-s); /* Adjusted gap */
`;

const BalanceDisplayWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-s);
  margin-bottom: var(--spacing-xs);
`;

const TokenLogo = styled.span`
  font-size: var(--font-display-medium); /* Large icon */
  color: var(--color-surface); /* Rich Mahogany */
  /* Using Material Icon as placeholder, could be an <img> */
  &.material-icons-round {
    opacity: 0.8;
  }
`;

const BalanceAmount = styled.div`
  font-family: var(--font-family-primary-heading); /* Cinzel */
  font-size: var(--font-display-medium); /* Large, prominent */
  font-weight: 700;
  line-height: 1.1;
  color: var(--color-surface);
`;

const BalanceTokenLabel = styled.span`
  font-family: var(--font-family-body); /* Poppins */
  font-size: var(--font-title-small); /* Smaller label */
  font-weight: 500;
  margin-left: var(--spacing-xs);
  opacity: 0.9;
  color: var(--color-surface);
  align-self: flex-end; /* Align with bottom of amount */
  margin-bottom: 0.5rem; /* Adjust alignment */
`;

const LastUpdatedDisplay = styled.p`
  font-family: var(--font-family-body);
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.7); /* Muted Rich Mahogany */
  opacity: 1; /* Color already has alpha */
  margin: var(--spacing-xs) 0 0 0;
  text-align: center;
  width: 100%;
`;

const BalanceSubtitle = styled.p`
  font-family: var(--font-family-body);
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.7); /* Muted Rich Mahogany */
  opacity: 1; /* Color already has alpha */
  margin: var(--spacing-xxs) 0 0 0; /* Adjusted margin for subtitle */
  text-align: left; /* Align to left as per usage */
  width: 100%;
`;


// Unified Send Tokens Section Styles
const SendTokensFormWrapper = styled.div`
  margin-top: var(--spacing-m);
  padding-top: var(--spacing-m);
  border-top: 1px solid rgba(var(--color-supporting-rgb), 0.2);
`;

const FormRow = styled.div`
  display: flex;
  gap: var(--spacing-s);
  align-items: flex-end; /* Align items to bottom for mixed height inputs/buttons */
  margin-bottom: var(--spacing-m);

  & > .form-group {
    flex-grow: 1;
    margin-bottom: 0; /* Remove margin from FormGroup when in FormRow */
  }
`;

const InputWithAdornment = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;

  input {
    padding-right: 40px; /* Space for the icon */
  }
`;

const InputAdornmentButton = styled.button`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 0 var(--spacing-s);
  cursor: pointer;
  color: var(--color-secondary); /* Adventure Orange */

  .material-icons-round {
    font-size: 1.25rem;
  }

  &:hover {
    color: var(--color-primary); /* Treasure Gold */
  }
`;


const AmountInputWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-s);
`;

const MaxButton = styled(EnhancedButton)`
  padding: var(--spacing-xs) var(--spacing-s) !important;
  min-height: 38px !important; /* Match input height approx */
  height: 38px !important;
  font-size: var(--font-body-small) !important;
  background-color: rgba(var(--color-supporting-rgb), 0.2) !important;
  color: var(--color-supporting) !important;
  border-radius: var(--border-radius-medium) !important;
  font-weight: 500 !important;

  &:hover:not(:disabled) {
    background-color: rgba(var(--color-supporting-rgb), 0.3) !important;
  }
`;

const GasFeeDisplay = styled.div`
  font-family: var(--font-family-body);
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.7);
  margin-top: var(--spacing-xs);
  text-align: right;
`;

// Transfer Section (for the "Game Prize Wallet" button)
const TransferOptions = styled.div`
  display: grid;
  gap: 16px;
`;
const TransferOptionCard = styled(Section)`
  padding: 16px; // Override section padding
`;
const TransferOptionContent = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  @media (max-width: 480px) {
    flex-direction: column;
    align-items: stretch;
  }
`;
const TransferOptionInfo = styled.div`
  text-align: left;
  h5 {
    font-family: var(--font-family-secondary-heading);
    color: var(--color-tertiary);
    font-size: var(--font-body-large);
    margin: 0 0 4px 0;
  }
  p {
    font-family: var(--font-family-body);
    font-size: var(--font-body-small);
    color: rgba(var(--color-surface-rgb), 0.8);
    margin: 0;
  }
`;
const CustomTransferHeader = styled.div`
  margin-bottom: 1rem;
`;
const ToggleCustomButton = styled(EnhancedButton)`
  width: 100%;
  justify-content: flex-start;
  color: var(--color-tertiary);
`;
const CustomTransferForm = styled.div`
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(var(--color-supporting-rgb), 0.2);
`;
const FormGroup = styled.div`
  margin-bottom: 1rem;
  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    font-family: var(--font-family-body);
    color: var(--color-surface);
    font-size: var(--font-body-small);
  }
`;
const WalletAddressInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--color-supporting);
  border-radius: var(--border-radius-medium);
  background: var(--color-neutral);
  color: var(--color-surface);
  font-family: monospace;
  font-size: var(--font-body-small);
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2px rgba(var(--color-primary-rgb), 0.3);
  }
`;

// Message Cards (Success/Error)
const MessageCard = styled(Section)`
  padding: 16px;
  text-align: left;
  border-left-width: 4px;

  &.success {
    background-color: rgba(var(--color-accent-rgb), 0.1);
    border-color: var(--color-accent);
    color: var(--color-accent);
    h5 { color: var(--color-accent); }
    .material-icons-round { color: var(--color-accent); }
  }
  &.error {
    background-color: rgba(var(--color-secondary-rgb), 0.1);
    border-color: var(--color-secondary);
    color: var(--color-secondary);
    h5 { color: var(--color-secondary); }
   .material-icons-round { color: var(--color-secondary); }
  }
`;
const MessageContent = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  .material-icons-round {
    font-size: 1.5rem;
    margin-top: 0.125rem;
  }
`;
const MessageText = styled.div`
  h5 {
    font-family: var(--font-family-secondary-heading);
    font-size: var(--font-body-large);
    margin: 0 0 0.5rem 0;
  }
  p {
    font-family: var(--font-family-body);
    font-size: var(--font-body-small);
    color: rgba(var(--color-surface-rgb),0.9);
    margin:0;
  }
  .recipient-info {
    font-family: monospace;
    font-size: var(--font-body-small);
    margin-bottom: 0.5rem !important;
    opacity: 0.8;
  }
`;


// Transaction History
const HistoryCard = styled(Section)`
  max-height: 300px;
  overflow-y: auto;
  padding: 8px; // Reduced padding for list items
`;
const TransactionList = styled.div`
  display: flex;
  flex-direction: column;
`;
const TransactionItem = styled.div`
  display: flex;
  gap: 0.75rem;
  padding: 12px 8px;
  border-bottom: 1px solid rgba(var(--color-supporting-rgb), 0.15);
  transition: background-color 0.2s;

  &:last-child {
    border-bottom: none;
  }
  &.earned .transaction-icon-wrapper, &.reward .transaction-icon-wrapper {
    background: rgba(var(--color-accent-rgb), 0.1);
    color: var(--color-accent);
  }
  &.transfer .transaction-icon-wrapper {
    background: rgba(var(--color-secondary-rgb), 0.1);
    color: var(--color-secondary);
  }
  &.spent .transaction-icon-wrapper { /* Assuming 'spent' is a type */
    background: rgba(var(--color-secondary-rgb), 0.1);
    color: var(--color-secondary);
  }
`;
const TransactionIconWrapper = styled.div`
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
`;
const TransactionDetails = styled.div`
  flex: 1;
  min-width: 0;
  text-align: left;
`;
const TransactionMain = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
`;
const TransactionReason = styled.span`
  font-family: var(--font-family-body);
  font-weight: 500;
  color: var(--color-surface);
  font-size: var(--font-body-medium);
`;
const TransactionAmount = styled.span`
  font-family: var(--font-family-body);
  font-weight: 600;
  font-size: var(--font-body-medium);
  &.earned, &.reward { color: var(--color-accent); }
  &.transfer, &.spent { color: var(--color-secondary); }
`;
const TransactionTime = styled.div`
  font-family: var(--font-family-body);
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.7);
  margin-bottom: 0.25rem;
`;
const TransactionMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;
const TransactionId = styled.span`
  font-family: monospace;
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.6);
`;
const TransactionRecipient = styled.div`
  font-family: monospace;
  font-size: var(--font-body-small);
  color: rgba(var(--color-surface-rgb), 0.7);
  margin-top: 0.25rem;
`;
const NoTransactions = styled.div`
  text-align: center;
  padding: 3rem 1rem;
  color: rgba(var(--color-surface-rgb), 0.7);
  font-family: var(--font-family-body);

  .material-icons-round {
    font-size: 3rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }
  h5 {
    margin: 0 0 0.5rem 0;
    color: var(--color-surface);
    font-family: var(--font-family-secondary-heading);
  }
  p { margin: 0; font-size: var(--font-body-small); }
`;


const TokenWalletModal = ({ isOpen, onClose }) => {
  const { publicKey, connected, connecting, disconnecting, select, disconnect } = useWallet();
  const { setVisible } = useWalletModal();
  const tokensEarned = useGameStore(state => state.tokensEarned);
  const tokenTransactions = useGameStore(state => state.tokenTransactions);
  const sessionId = useGameStore(state => state.sessionId);

  const [loading, setLoading] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const [error, setError] = useState(null);
  const [transferSuccess, setTransferSuccess] = useState(null);
  const [copied, setCopied] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [sendRecipientAddress, setSendRecipientAddress] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [sendFormError, setSendFormError] = useState('');

  const [solanaBalance, setSolanaBalance] = useState(0);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [minting, setMinting] = useState(false);
  const [solanaStatus, setSolanaStatus] = useState(null);


  const userWalletAddress = useMemo(() => publicKey?.toBase58(), [publicKey]);

  const refreshData = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    try {
      const balanceRes = await SolanaService.getTokenBalance(publicKey.toBase58());
      if (balanceRes.success) {
        setSolanaBalance(balanceRes.formatted_balance);
      }
      const historyRes = await SolanaService.getTransactionHistory(publicKey.toBase58());
      if (historyRes.success) {
        setTransactionHistory(historyRes.history);
      }
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to refresh data. Please try again.');
      console.error('Data refresh failed:', err);
      setLastUpdated(null);
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    const checkStatus = async () => {
        const status = await SolanaService.checkSolanaStatus();
        setSolanaStatus(status);
    };
    checkStatus();
  }, []);

  useEffect(() => {
    if (isOpen && connected) {
      refreshData();
      setTransferSuccess(null);
      setCopied(false);
      setSendRecipientAddress('');
      setSendAmount('');
      setSendFormError('');
    }
  }, [isOpen, connected, refreshData]);

  const handleMintToken = async () => {
    setMinting(true);
    setError(null);
    try {
        const res = await SolanaService.mintToken();
        if (res.success) {
            alert(`Token Minted: ${res.mint_address}`);
            const status = await SolanaService.checkSolanaStatus();
            setSolanaStatus(status);
        } else {
            setError(res.error || "Failed to mint token");
        }
    } catch (err) {
        setError("Failed to mint token: " + err.message);
    } finally {
        setMinting(false);
    }
  };
  
  const handleCopyAddress = () => {
    if (!userWalletAddress) return;
    navigator.clipboard.writeText(userWalletAddress).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error('Failed to copy address: ', err);
      setError("Failed to copy address to clipboard.");
    });
  };

  const truncateAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const handleConnect = () => {
    setVisible(true);
  };

  const handleDisconnect = async () => {
    try {
      await disconnect();
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
    }
  };

  const handleTransferToReceiver = useCallback(async () => {
    if (!tokensEarned || tokensEarned <= 0) {
      setError('No tokens to transfer');
      return;
    }
    setTransferLoading(true); setError(null); setTransferSuccess(null); setSendFormError('');
    try {
      const response = await gameAPI.transferTokens(sessionId, tokensEarned, null, 'Game completion reward');
      if (response.success) {
        setTransferSuccess({
          message: `Successfully transferred ${tokensEarned} tokens to the Prize Wallet!`,
          transactionId: response.transaction_id,
          explorerUrl: response.explorer_url,
          recipient: response.recipient
        });
      } else { setError(response.error || 'Transfer to Prize Wallet failed'); }
    } catch (err) { setError('Transfer to Prize Wallet failed: ' + err.message); }
    finally { setTransferLoading(false); }
  }, [tokensEarned, sessionId, disconnect]);

  const handleSendTokens = useCallback(async () => {
    setSendFormError('');
    setError(null);
    setTransferSuccess(null);

    if (!sendRecipientAddress.trim()) {
      setSendFormError('Recipient address is required.');
      return;
    }
    const amount = parseFloat(sendAmount);
    if (isNaN(amount) || amount <= 0) {
      setSendFormError('Please enter a valid amount greater than zero.');
      return;
    }
    if (amount > tokensEarned) {
      setSendFormError('Insufficient balance.');
      return;
    }
    const isValidAddress = await SolanaService.validateWalletAddress(sendRecipientAddress);
    if (!isValidAddress) {
      setSendFormError('Invalid recipient wallet address format.');
      return;
    }

    setTransferLoading(true);
    try {
      const response = await gameAPI.transferTokens(sessionId, amount, sendRecipientAddress, 'User transfer');
      if (response.success) {
        setTransferSuccess({
          message: `Successfully sent ${amount} tokens!`,
          transactionId: response.transaction_id,
          explorerUrl: response.explorer_url,
          recipient: response.recipient
        });
        setSendRecipientAddress('');
        setSendAmount('');
      } else {
        setSendFormError(response.error || 'Transaction failed. Please try again.');
      }
    } catch (err) {
      setSendFormError('Transaction failed: ' + err.message);
      console.error('Send tokens error:', err);
    } finally {
      setTransferLoading(false);
    }
  }, [sendRecipientAddress, sendAmount, tokensEarned, sessionId]);

  const isSendFormValid = useMemo(() => {
    const amount = parseFloat(sendAmount);
    return sendRecipientAddress.trim() !== '' && !isNaN(amount) && amount > 0 && amount <= tokensEarned;
  }, [sendRecipientAddress, sendAmount, tokensEarned]);

  const recentTransactions = useMemo(() =>
    tokenTransactions?.slice(-5).reverse() || [],
    [tokenTransactions]
  );

  const hasTokensToTransfer = useMemo(() =>
    tokensEarned && tokensEarned > 0,
    [tokensEarned]
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Token Wallet" hideTitleBar={true}>
      <ModalHeaderBar>
        <WalletInfo>
          <InfoLabel>Your Wallet:</InfoLabel>
          {userWalletAddress ? (
            <WalletAddressDisplay title={userWalletAddress}>
              <TruncatedAddress>
                {truncateAddress(userWalletAddress)}
                <FullAddressTooltip>{userWalletAddress}</FullAddressTooltip>
              </TruncatedAddress>
              <span className="material-icons-round copy-icon" onClick={handleCopyAddress} title="Copy address">
                {copied ? 'check_circle' : 'content_copy'}
              </span>
            </WalletAddressDisplay>
          ) : (
            <WalletAddressDisplay>Not Connected</WalletAddressDisplay>
          )}
        </WalletInfo>

        {connecting || disconnecting ? (
          <ConnectionStatusBadge className="loading">
            <LoadingSpinner size="small" color="currentColor" />
            <span>{connecting ? 'Connecting...' : 'Disconnecting...'}</span>
          </ConnectionStatusBadge>
        ) : connected ? (
          <ConnectionStatusBadge className="connected">
            <span className="status-dot"></span>
            <span>Connected</span>
          </ConnectionStatusBadge>
        ) : (
           <ConnectionStatusBadge className="disconnected">
            <span className="status-dot"></span>
            <span>Disconnected</span>
          </ConnectionStatusBadge>
        )}
      </ModalHeaderBar>
      <WalletContentWrapper>
        {!connected && (
          <Section>
            <SectionTitle>Connect Your Wallet</SectionTitle>
            <p>Connect your Solana wallet to manage your tokens.</p>
            <EnhancedButton variant="primary" onClick={handleConnect} disabled={connecting}>
              Connect Wallet
            </EnhancedButton>
          </Section>
        )}
        {connected && (
          <>
            <BalanceCard>
              <SectionTitle style={{
                color: 'var(--color-surface)',
                justifyContent: 'center',
                fontSize: 'var(--font-title-medium)',
                marginTop: '0'
              }}>
                 Available Balance
              </SectionTitle>
              <BalanceDisplayWrapper>
                <TokenLogo className="material-icons-round">toll</TokenLogo>
                <BalanceAmount>
                  {loading ? <LoadingSpinner size="small" /> : solanaBalance}
                </BalanceAmount>
                <BalanceTokenLabel>TOKENS</BalanceTokenLabel>
              </BalanceDisplayWrapper>
              {lastUpdated && (
                <LastUpdatedDisplay>
                  Last updated: {lastUpdated.toLocaleDateString()} {lastUpdated.toLocaleTimeString()}
                </LastUpdatedDisplay>
              )}
            </BalanceCard>

            {solanaStatus && !solanaStatus.token_mint && (
                <Section>
                    <SectionTitle>Mint Token</SectionTitle>
                    <p>The game token has not been created yet. Mint it now to enable transfers.</p>
                    <EnhancedButton variant="primary" onClick={handleMintToken} disabled={minting}>
                        {minting ? <LoadingSpinner /> : "Mint Game Token"}
                    </EnhancedButton>
                </Section>
            )}

            {hasTokensToTransfer && (
              <Section>
                <SectionTitle>
                  <span className="material-icons-round">shortcut</span>
                  Transfer Tokens
                </SectionTitle>

                <TransferOptionCard style={{ marginBottom: 'var(--spacing-l)'}}>
                  <TransferOptionContent>
                    <TransferOptionInfo>
                      <h5>Game Prize Wallet</h5>
                      <p>Transfer all your tokens to the official prize wallet.</p>
                    </TransferOptionInfo>
                    <EnhancedButton
                      variant="primary"
                      className="primary-action-button"
                      onClick={handleTransferToReceiver}
                      disabled={transferLoading || tokensEarned <= 0}
                      icon={transferLoading ? null : "emoji_events"}
                    >
                      {transferLoading ? 'Transferring...' : `Transfer All ${tokensEarned || 0}`}
                    </EnhancedButton>
                  </TransferOptionContent>
                </TransferOptionCard>

                <SendTokensFormWrapper>
                  <SectionTitle style={{fontSize: 'var(--font-title-small)', color: 'var(--color-tertiary)'}}>
                    <span className="material-icons-round" style={{fontSize: '1.2em'}}>send</span>
                    Send to Wallet or Business
                  </SectionTitle>
                  <FormGroup className="form-group">
                    <label htmlFor="send-recipient-address">Recipient Wallet Address</label>
                    <InputWithAdornment>
                      <WalletAddressInput
                        id="send-recipient-address"
                        type="text"
                        placeholder="Enter Solana wallet address..."
                        value={sendRecipientAddress}
                        onChange={(e) => setSendRecipientAddress(e.target.value)}
                        disabled={transferLoading}
                      />
                      <InputAdornmentButton title="Scan QR code (placeholder)">
                        <span className="material-icons-round">qr_code_scanner</span>
                      </InputAdornmentButton>
                    </InputWithAdornment>
                  </FormGroup>

                  <FormRow>
                    <FormGroup className="form-group">
                      <label htmlFor="send-amount">Amount to Send</label>
                      <AmountInputWrapper>
                        <StyledTokenAmountInput
                          id="send-amount"
                          type="number"
                          inputMode="decimal"
                          placeholder="0.00"
                          min="0"
                          step="any"
                          value={sendAmount}
                          onChange={(e) => setSendAmount(e.target.value)}
                          disabled={transferLoading || tokensEarned <= 0}
                        />
                        <MaxButton
                          onClick={() => setSendAmount(String(tokensEarned || 0))}
                          disabled={transferLoading || tokensEarned <= 0}
                          title="Send maximum available balance"
                        >
                          MAX
                        </MaxButton>
                      </AmountInputWrapper>
                      {tokensEarned > 0 && <BalanceSubtitle style={{fontSize: 'var(--font-body-small)', textAlign:'left', marginTop: 'var(--spacing-xxs)'}}>Available: {tokensEarned} TOKENS</BalanceSubtitle>}
                    </FormGroup>
                  </FormRow>

                  <GasFeeDisplay>Estimated Gas Fee: $0.00</GasFeeDisplay>

                  {sendFormError && (
                    <MessageCard className="error" style={{marginTop: 'var(--spacing-s)', marginBottom: 'var(--spacing-s)'}}>
                      <MessageContent>
                        <span className="material-icons-round">error</span>
                        <MessageText><p>{sendFormError}</p></MessageText>
                      </MessageContent>
                    </MessageCard>
                  )}

                  <EnhancedButton
                    variant="success"
                    className="green-action-button"
                    onClick={handleSendTokens}
                    disabled={!isSendFormValid || transferLoading}
                    fullWidth
                    icon={transferLoading ? null : "send"}
                    style={{marginTop: 'var(--spacing-m)'}}
                  >
                    {transferLoading ? 'Sending...' : 'Send Tokens'}
                  </EnhancedButton>
                </SendTokensFormWrapper>
              </Section>
            )}

            {transferSuccess && (
              <MessageCard className="success" style={{marginTop: 'var(--spacing-l)'}}>
                <MessageContent>
                  <span className="material-icons-round">check_circle</span>
                  <MessageText>
                    <h5>{transferSuccess.message}</h5>
                    {transferSuccess.recipient &&
                      <p className="recipient-info">To: {transferSuccess.recipient.slice(0,8)}...{transferSuccess.recipient.slice(-8)}</p>
                    }
                    {transferSuccess.explorerUrl && (
                      <EnhancedButton as="a" href={transferSuccess.explorerUrl} target="_blank" rel="noopener noreferrer" variant="tertiary" size="small">
                        View on Explorer
                      </EnhancedButton>
                    )}
                  </MessageText>
                </MessageContent>
              </MessageCard>
            )}

            {error && (
              <MessageCard className="error">
                <MessageContent>
                  <span className="material-icons-round">error</span>
                  <MessageText>
                    <p>{error}</p>
                  </MessageText>
                </MessageContent>
              </MessageCard>
            )}

            <Section>
              <SectionTitle>
                <span className="material-icons-round">history</span>
                Recent Transactions
              </SectionTitle>
              <HistoryCard>
                {transactionHistory.length > 0 ? (
                  <TransactionList>
                    {transactionHistory.map((tx, index) => (
                      <TransactionItem key={index} className={tx.type || 'transfer'}>
                        <TransactionIconWrapper className="transaction-icon-wrapper">
                          <span className="material-icons-round">
                            {tx.type === 'reward' || tx.type === 'earned' ? 'add_circle' :
                             tx.type === 'transfer' || tx.type === 'spent' ? 'send' :
                             'receipt_long'}
                          </span>
                        </TransactionIconWrapper>
                        <TransactionDetails>
                          <TransactionMain>
                            <TransactionReason>{tx.memo || 'Transaction'}</TransactionReason>
                            <TransactionAmount className={tx.type || 'transfer'}>
                              {tx.status}
                            </TransactionAmount>
                          </TransactionMain>
                          {tx.block_time && ( <TransactionTime> {new Date(tx.block_time * 1000).toLocaleString()} </TransactionTime> )}
                          {tx.signature && (
                            <TransactionMeta>
                              <TransactionId>TX: {tx.signature.slice(0, 8)}...</TransactionId>
                              {tx.explorer_url && (
                                <EnhancedButton variant="tertiary" as="a" href={tx.explorer_url} target="_blank" rel="noopener noreferrer" size="small" />
                              )}
                            </TransactionMeta>
                          )}
                        </TransactionDetails>
                      </TransactionItem>
                    ))}
                  </TransactionList>
                ) : (
                  <NoTransactions>
                    <span className="material-icons-round">receipt_long</span>
                    <h5>No transactions yet</h5>
                    <p>Your on-chain transaction history will appear here.</p>
                  </NoTransactions>
                )}
              </HistoryCard>
            </Section>
            <EnhancedButton variant="secondary" onClick={handleDisconnect} disabled={disconnecting}>
              Disconnect Wallet
            </EnhancedButton>
          </>
        )}
      </WalletContentWrapper>
    </Modal>
  );
};

export default TokenWalletModal;