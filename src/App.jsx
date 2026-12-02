import { useCallback, useEffect, useRef, useState } from "react";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { useAccount, usePublicClient, useSwitchChain, useWriteContract } from "wagmi";
import { parseEventLogs } from "viem";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./contract";
import { CHAIN } from "./config";
import { useToasts } from "./hooks/useToasts";
import { usePinataSettings } from "./hooks/usePinataSettings";
import { describeError } from "./lib/errors";
import { shortenAddress } from "./lib/format";
import { checkAvailability } from "./lib/ipfs";
import { uploadToPinata } from "./lib/pinata";
import { btn } from "./lib/ui";
import Dropzone from "./components/Dropzone";
import FilesPanel from "./components/FilesPanel";
import Footer from "./components/Footer";
import Header from "./components/Header";
import HowItWorks from "./components/HowItWorks";
import PinataDialog from "./components/PinataDialog";
import HeroShapes from "./components/Shapes";
import StatusChip from "./components/StatusChip";
import Toasts from "./components/Toasts";
import UploadProgress from "./components/UploadProgress";
import UploadResult from "./components/UploadResult";
import { UploadIcon } from "./components/icons";

const FILES_BATCH_SIZE = 25;
const MAX_FILES = 1000;

// Order matches the `files(address, uint256)` getter's outputs in the ABI.
const toFileRecord = ([id, fileHash, fileSize, fileType, fileName, timestamp, uploader]) => ({
  id: Number(id),
  fileHash,
  fileSize,
  fileType,
  fileName,
  timestamp,
  uploader,
});

const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

function App() {
  const { address, chainId, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: CHAIN.id });
  const { writeContractAsync } = useWriteContract();
  const { switchChain } = useSwitchChain();
  const { openConnectModal } = useConnectModal();
  const { toasts, notify, dismiss } = useToasts();
  const pinata = usePinataSettings();
  const [showPinataDialog, setShowPinataDialog] = useState(false);

  // Upload
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState(""); // "ipfs" | "signing" | "confirming"
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null); // { cid, txHash, fileName }

  // Files
  const [filesData, setFilesData] = useState(null); // { owner, items }
  const [filesError, setFilesError] = useState(false);
  const [isGettingFiles, setIsGettingFiles] = useState(false);

  const fileInputRef = useRef(null);
  const progressTimerRef = useRef(null);
  const loadRequestRef = useRef(0);
  const loadFilesRef = useRef(null);

  const wrongNetwork = isConnected && chainId !== CHAIN.id;
  const pinataReady = Boolean(pinata.jwt);

  // What's missing before the user can upload, in the order they should fix it.
  let blocker = null;
  if (!isConnected) {
    blocker = {
      message: "Connect your wallet to start uploading. Every upload is recorded under your address.",
      actionLabel: "Connect wallet",
      onAction: openConnectModal,
    };
  } else if (wrongNetwork) {
    blocker = {
      message: `Your wallet is on another network. BlockBin runs on ${CHAIN.name}.`,
      actionLabel: `Switch to ${CHAIN.name}`,
      onAction: () => switchChain({ chainId: CHAIN.id }),
    };
  } else if (!pinataReady) {
    blocker = {
      message: "Connect your own free Pinata account. That's where your files are stored.",
      actionLabel: "Set up Pinata",
      onAction: () => setShowPinataDialog(true),
    };
  }

  // Stop the progress animation on unmount.
  useEffect(() => () => clearInterval(progressTimerRef.current), []);

  const stopProgress = () => {
    clearInterval(progressTimerRef.current);
    progressTimerRef.current = null;
  };

  // Transactions don't report progress, so this eases the bar toward `cap` while waiting for one.
  const animateProgressTo = (cap, step, intervalMs) => {
    stopProgress();
    progressTimerRef.current = setInterval(() => {
      setUploadProgress((p) => Math.min(cap, p + Math.random() * step));
    }, intervalMs);
  };

  // ---------- Pinata account ----------

  const closePinataDialog = useCallback(() => setShowPinataDialog(false), []);

  const handlePinataSave = (settings) => {
    pinata.save(settings);
    setShowPinataDialog(false);
    notify("Pinata connected. You're ready to upload.", "success");
  };

  const handlePinataRemove = () => {
    pinata.clear();
    setShowPinataDialog(false);
    notify("Pinata disconnected from this browser.");
  };

  // ---------- Upload ----------

  const handleFile = (file) => {
    if (file.size === 0) {
      notify("That file is empty. Choose a file with some content.", "error");
      return;
    }
    startUpload(file);
  };

  const startUpload = async (file) => {
    if (blocker || !address || !publicClient) {
      notify(blocker?.message || "Connect your wallet first.", "error");
      return;
    }

    setUploadResult(null);
    setSelectedFile(file);
    setUploading(true);
    setUploadProgress(0);

    let cid = null;
    try {
      // 1. Upload the file to IPFS via Pinata (0-50% of the bar is real upload progress).
      setUploadStage("ipfs");
      cid = await uploadToPinata(file, {
        jwt: pinata.jwt,
        onProgress: (fraction) => setUploadProgress(Math.min(49, fraction * 50)),
      });
      setUploadProgress(50);

      // 2. Record the metadata on-chain. Waits for the user to sign.
      setUploadStage("signing");
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "uploadFile",
        args: [cid, BigInt(file.size), file.type || "unknown", file.name],
        chainId: CHAIN.id,
      });

      // 3. Wait until the transaction is mined.
      setUploadStage("confirming");
      animateProgressTo(95, 6, 400);
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      stopProgress();
      if (receipt.status !== "success") {
        throw new Error("The transaction was reverted on-chain.");
      }

      setUploadProgress(100);
      setUploadResult({ cid, txHash: hash, fileName: file.name });
      notify(`"${file.name}" is pinned and recorded.`, "success");

      // Add the new file to the list if it's showing this wallet's files.
      const [event] = parseEventLogs({ abi: CONTRACT_ABI, logs: receipt.logs, eventName: "FileUploaded" });
      if (event) {
        const a = event.args;
        const record = {
          id: Number(a.fileId),
          fileHash: a.fileHash,
          fileSize: a.fileSize,
          fileType: a.fileType,
          fileName: a.fileName,
          timestamp: a.uploadTime,
          uploader: a.uploader,
          status: "accessible",
        };
        setFilesData((prev) =>
          prev &&
          prev.owner.toLowerCase() === a.uploader.toLowerCase() &&
          !prev.items.some((f) => f.id === record.id)
            ? { ...prev, items: [...prev.items, record] }
            : prev
        );
      }
    } catch (err) {
      console.error("Upload failed:", err);
      stopProgress();
      setUploadProgress(0);
      const reason = describeError(err);
      notify(
        cid
          ? `${reason} The file was pinned to IPFS (CID ${cid}) but was not recorded on the blockchain.`
          : `Upload failed: ${reason}`,
        "error"
      );
    } finally {
      setUploading(false);
      setUploadStage("");
      setSelectedFile(null);
    }
  };

  const handleHeroUpload = () => {
    scrollToId("upload");
    if (uploadResult) setUploadResult(null);
    if (blocker) blocker.onAction?.();
    else if (!uploading) fileInputRef.current?.click();
  };

  // ---------- Files ----------

  const loadFiles = async () => {
    if (!address || !publicClient) return;

    const requestId = ++loadRequestRef.current;
    const isCurrent = () => loadRequestRef.current === requestId;
    const owner = address;
    setIsGettingFiles(true);
    setFilesError(false);

    try {
      // The contract stores files per user in an array with no length getter, so read
      // indexes in batches until one reverts (past the end) or returns an empty record.
      const records = [];
      let done = false;
      for (let start = 0; !done && start < MAX_FILES; start += FILES_BATCH_SIZE) {
        const results = await publicClient.multicall({
          allowFailure: true,
          contracts: Array.from({ length: FILES_BATCH_SIZE }, (_, k) => ({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: "files",
            args: [owner, BigInt(start + k)],
          })),
        });
        for (const r of results) {
          if (r.status !== "success" || r.result[0] === 0n) {
            done = true;
            break;
          }
          records.push(toFileRecord(r.result));
        }
      }
      if (!isCurrent()) return;

      const statuses = await checkAvailability(records.map((r) => r.fileHash));
      if (!isCurrent()) return;

      setFilesData({ owner, items: records.map((r, i) => ({ ...r, status: statuses[i] })) });
    } catch (err) {
      console.error("Error getting files:", err);
      if (isCurrent()) {
        setFilesError(true);
        notify(`Couldn't load your files: ${describeError(err)}`, "error");
      }
    } finally {
      if (isCurrent()) setIsGettingFiles(false);
    }
  };
  loadFilesRef.current = loadFiles;

  // Load the connected wallet's files automatically; a different wallet has different files.
  useEffect(() => {
    loadRequestRef.current += 1; // ignore results of loads for the previous wallet
    setFilesData(null);
    setFilesError(false);
    setIsGettingFiles(false);
    if (address && publicClient) loadFilesRef.current();
  }, [address, publicClient]);

  // ---------- Status chips ----------

  const walletChip = isConnected
    ? { tone: "ok", label: shortenAddress(address) }
    : { tone: "idle", label: "Wallet not connected", actionLabel: "Connect", onAction: openConnectModal };
  const networkChip = !isConnected
    ? null
    : wrongNetwork
      ? { tone: "warn", label: "Wrong network", actionLabel: "Switch", onAction: () => switchChain({ chainId: CHAIN.id }) }
      : { tone: "ok", label: CHAIN.name };
  const pinataChip = pinataReady
    ? {
        tone: "ok",
        label: pinata.source === "dev-env" ? "Pinata (dev .env)" : "Pinata connected",
        actionLabel: "Change",
        onAction: () => setShowPinataDialog(true),
      }
    : { tone: "idle", label: "Pinata not set up", actionLabel: "Set up", onAction: () => setShowPinataDialog(true) };

  return (
    <div id="top" className="min-h-screen">
      {showPinataDialog && (
        <PinataDialog
          initialGateway={pinata.gateway}
          canRemove={pinata.source === "browser"}
          onSave={handlePinataSave}
          onRemove={handlePinataRemove}
          onClose={closePinataDialog}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismiss} />
      <Header />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-6 space-y-3 sm:space-y-6">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.75rem] bg-paper text-ink px-6 py-12 sm:px-14 sm:py-20">
          <HeroShapes />
          <div className="relative max-w-2xl">
            <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-tangerine mb-5">
              Decentralized file storage
            </p>
            <h1 className="font-display font-extrabold uppercase tracking-tight leading-[0.95] text-[2.6rem] sm:text-6xl lg:text-7xl mb-6">
              Store it.
              <br />
              Pin it.
              <br />
              <span className="text-brand">Own it.</span>
            </h1>
            <p className="text-lg sm:text-xl text-ink/70 leading-relaxed max-w-xl mb-8">
              BlockBin pins your files to IPFS through your own Pinata account and records every upload on Ethereum, so
              you get a permanent, verifiable trail that only you control.
            </p>
            <div className="flex flex-wrap gap-3 mb-8">
              <button type="button" onClick={handleHeroUpload} className={btn.primary}>
                <UploadIcon className="w-5 h-5" />
                Upload a file
              </button>
              <button type="button" onClick={() => scrollToId("files")} className={btn.secondary}>
                View my files
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusChip {...walletChip} />
              {networkChip && <StatusChip {...networkChip} />}
              <StatusChip {...pinataChip} />
            </div>
          </div>
        </section>

        {/* Upload + how it works */}
        <div className="grid gap-3 sm:gap-6 lg:grid-cols-5">
          <section
            id="upload"
            className="lg:col-span-3 rounded-[2rem] sm:rounded-[2.5rem] bg-paper text-ink p-6 sm:p-10"
          >
            <div className="mb-6">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight">Upload</h2>
              <p className="text-ink/60 mt-1">Pin a file to IPFS and record it on {CHAIN.name} in one go.</p>
            </div>

            {uploading && selectedFile ? (
              <UploadProgress file={selectedFile} stage={uploadStage} progress={uploadProgress} />
            ) : uploadResult ? (
              <UploadResult {...uploadResult} gateway={pinata.gateway} onReset={() => setUploadResult(null)} />
            ) : (
              <Dropzone inputRef={fileInputRef} blocker={blocker} onFile={handleFile} />
            )}
          </section>

          <div className="lg:col-span-2">
            <HowItWorks />
          </div>
        </div>

        <FilesPanel
          address={address}
          files={filesData?.items ?? null}
          loading={isGettingFiles}
          error={filesError}
          gateway={pinata.gateway}
          onRefresh={() => loadFilesRef.current?.()}
          onConnect={openConnectModal}
        />
      </main>

      <Footer />
    </div>
  );
}

export default App;
