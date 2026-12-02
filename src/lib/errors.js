// Finds an error by name anywhere in a viem/wagmi error's cause chain.
const findInChain = (err, name) => {
  if (typeof err?.walk === "function") return err.walk((e) => e?.name === name);
  return err?.name === name ? err : null;
};

// Turns wallet, RPC and contract errors into a short message for the user.
export function describeError(err) {
  const message = err?.message ?? "";

  if (findInChain(err, "UserRejectedRequestError") || /user (rejected|denied)/i.test(message)) {
    return "The request was rejected in your wallet.";
  }
  if (findInChain(err, "InsufficientFundsError") || /insufficient funds/i.test(message)) {
    return "Not enough Sepolia ETH to pay the gas fee.";
  }
  if (findInChain(err, "ConnectorChainMismatchError") || findInChain(err, "ChainMismatchError")) {
    return "Your wallet is on the wrong network. Switch to Sepolia and try again.";
  }
  return err?.shortMessage || message || "Something went wrong.";
}
