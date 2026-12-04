# 📦 BlockBin — Decentralized File Storage on IPFS + Blockchain

BlockBin is a Web3-enabled application that allows users to securely upload files to **IPFS** using **Pinata** and permanently store their metadata (like file name, hash, type, size, timestamp) on the **Ethereum blockchain** using a smart contract.

---

## ✨ Features

- 🔐 Connect with your Web3 wallet (via [RainbowKit](https://www.rainbowkit.com/))
- 📌 Upload to IPFS through your own Pinata account, with real upload progress
- 📁 Upload files to IPFS
- ⛓️ Save file metadata on-chain
- 🔎 Fetch and display all files uploaded by your wallet
- ✅ Check file accessibility status in real time
- 📜 View IPFS CID and transaction hash with direct links

---

## 🏁 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Divijv8/FileStorage.git
cd FileStorage
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure (optional)
No configuration is required: users connect their own Pinata account in the app.
For local development you can copy `.env.example` to `.env`:
```bash
VITE_PINATA_JWT=eyJ...           # dev only: skips pasting your key into the app (never included in builds)
VITE_PINATA_GATEWAY=             # dev only: your Pinata gateway domain
VITE_WALLETCONNECT_PROJECT_ID=   # optional
VITE_CONTRACT_ADDRESS=           # optional, your own contract on Sepolia
VITE_SEPOLIA_RPC_URL=            # optional, custom RPC (Alchemy, Infura, ...)
```
The contract ABI lives in `src/contract.js`. Your contract must include:
- `uploadFile(string cid, uint256 size, string fileType, string fileName)`
- `fileCount() view returns (uint256)`
- `files(address, uint256) view returns (...)`
- `event FileUploaded(...)`

### 4. Run
```bash
npm run dev
```

## 💡 How It Works:
### 🔗 Wallet Integration

- Uses **RainbowKit** + **wagmi** to connect Ethereum-compatible wallets.
- Uses `useWalletClient()` and `getContract()` to read/write to the blockchain.

### 🌐 IPFS via Pinata (bring your own account)

- Each user connects their **own** free Pinata account by pasting an API key (JWT) in the app: click **Set up Pinata**.
  The key needs only **Files: Write** permission.
- The key is checked with Pinata, saved only in that user's browser (localStorage), and sent only to Pinata.
- Files are uploaded straight from the browser to Pinata's v3 API on the public IPFS network, so each user's uploads go to their own Pinata storage.
- Web3.Storage (later Storacha), which earlier versions used, has shut down. Files uploaded through it may no longer be reachable, but their records remain on-chain.

### ⛓️ Smart Contract Integration

- Uploads metadata to the smart contract after successful IPFS upload.
- Waits for the transaction to be confirmed, then shows the transaction hash with a link to Sepolia Etherscan.

### 📥 File Retrieval

- Fetches user-specific uploaded files from the smart contract.
- Checks each file's availability on IPFS and flags files the gateway reports as missing.

## Folder Structure
```bash
src/
├── App.jsx              # page layout, upload and file-list logic
├── config.js            # chain, RPC, gateway and env settings
├── contract.js          # contract address and ABI
├── components/          # PinataDialog, FileList, UploadResult, Toasts, ...
├── hooks/               # usePinataSettings, useToasts
└── lib/                 # Pinata upload, formatting, error messages, IPFS checks
```

## Development Scripts
```bash
npm run dev      # Start dev server
npm run build    # Create production build
npm run lint     # Lint the code
```

## 🛠 Built With

- **React** + **Tailwind CSS**
- **RainbowKit** for wallet connection
- **wagmi** + **viem** for blockchain interactions
- **Pinata** for IPFS pinning (files are public on IPFS)
- **Ethereum (Sepolia testnet)** smart contract

---

## 📸 Screenshots

### Landing Page
<img width="1897" height="795" alt="image" src="https://github.com/user-attachments/assets/97388c93-04f1-4645-a8a8-ff809e708a11" />


### Upload Interface
<img width="1328" height="610" alt="image" src="https://github.com/user-attachments/assets/10701638-d3aa-4337-90e4-5f580bea2926" />


### Files List

<img width="1402" height="375" alt="image" src="https://github.com/user-attachments/assets/c96bce5f-19a3-4cd7-aa76-c08e5a6a4395" />


---

## 🔐 Notes

- You must have a wallet (like MetaMask) installed.
- Ensure your wallet is connected and has funds for gas fees (use a testnet for development).
- You need Sepolia ETH for gas (get some from a Sepolia faucet).
- To use a different chain, change `CHAIN` in `src/config.js` and redeploy the contract there.

## 👨‍💻 Author

**Divij Verma**  
🔗 [LinkedIn](https://www.linkedin.com/in/divij1524/)
