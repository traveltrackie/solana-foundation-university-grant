// Webpack 5 polyfills for Node.js core modules
import { Buffer } from 'buffer';
import process from 'process';

// Make Buffer and process globally available
window.Buffer = Buffer;
window.process = process;

// Required for Solana wallet adapters and crypto operations
if (typeof global === 'undefined') {
  window.global = window;
}