
import React, { useEffect, useMemo, useState } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';

// Default styles that can be overridden by your app
require('@solana/wallet-adapter-react-ui/styles.css');

// Small fast fallback to avoid blocking the initial render while we dynamically
// load the heavier Solana packages. This keeps webpack from bundling them
// synchronously during dev server startup.
const DEFAULT_DEVNET_ENDPOINT = 'https://api.devnet.solana.com';

export const WalletContextProvider = ({ children }) => {
    const network = WalletAdapterNetwork.Devnet;
    const [wallets, setWallets] = useState([]);
    const [endpoint, setEndpoint] = useState(DEFAULT_DEVNET_ENDPOINT);

    // Dynamically import heavy Solana modules only after the app has started.
    useEffect(() => {
        let mounted = true;

        (async () => {
            try {
                const [{ clusterApiUrl }, walletsModule] = await Promise.all([
                    import('@solana/web3.js'),
                    import('@solana/wallet-adapter-wallets'),
                ]);

                if (!mounted) return;

                setEndpoint(clusterApiUrl(network));

                const {
                    PhantomWalletAdapter,
                    SolflareWalletAdapter,
                    TorusWalletAdapter,
                    LedgerWalletAdapter,
                    MathWalletAdapter,
                    Coin98WalletAdapter,
                } = walletsModule;

                setWallets([
                    new PhantomWalletAdapter(),
                    new SolflareWalletAdapter({ network }),
                    new TorusWalletAdapter(),
                    new LedgerWalletAdapter(),
                    new MathWalletAdapter(),
                    new Coin98WalletAdapter(),
                ]);
            } catch (err) {
                // Keep the app functional even if dynamic loading fails in dev.
                // The heavy packages will only be required when wallet features
                // are used.
                // eslint-disable-next-line no-console
                console.warn('Failed to load Solana adapters dynamically:', err);
            }
        })();

        return () => {
            mounted = false;
        };
    }, [network]);

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>{children}</WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
};
