const NETWORK_PRESETS: Record<string, { rpcUrl: string; explorerBaseUrl: string }> = {
  mainnet: {
    rpcUrl: "https://rpc.mainnet.near.org",
    explorerBaseUrl: "https://nearblocks.io/txns/"
  },
  testnet: {
    rpcUrl: "https://rpc.testnet.near.org",
    explorerBaseUrl: "https://testnet.nearblocks.io/txns/"
  }
};

export function getNetworkPreset(networkId: string): { rpcUrl: string; explorerBaseUrl: string } | null {
  return NETWORK_PRESETS[networkId] ?? null;
}

export function normalizeNetworkId(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeExplorerBaseUrl(url: string): string {
  if (!url) {
    return "";
  }

  return url.endsWith("/") ? url : `${url}/`;
}

export function buildExplorerUrl(baseUrl: string, txHash: string): string {
  if (!baseUrl) {
    return "";
  }

  return `${normalizeExplorerBaseUrl(baseUrl)}${txHash}`;
}
