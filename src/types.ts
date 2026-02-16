export interface RawInputs {
  network: string;
  accountId: string;
  privateKey: string;
  contractPath: string;
  rpcUrl: string;
  explorerBaseUrl: string;
  maxRetries: string;
  retryDelayMs: string;
}

export interface DeployConfig {
  networkId: string;
  accountId: string;
  privateKey: string;
  contractPath: string;
  rpcUrl: string;
  explorerBaseUrl: string;
  maxRetries: number;
  retryDelayMs: number;
}

export interface DeployResult {
  txHash: string;
  blockHash: string | null;
  explorerUrl: string;
}
