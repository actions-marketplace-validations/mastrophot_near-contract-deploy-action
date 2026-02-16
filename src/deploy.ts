import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { connect, keyStores, KeyPair } from "near-api-js";
import { buildExplorerUrl } from "./network";
import { DeployConfig, DeployResult } from "./types";

interface DeployOutcomeLike {
  transaction_outcome?: {
    id?: string;
    block_hash?: string;
  };
  transaction?: {
    hash?: string;
  };
}

function getTxHash(outcome: DeployOutcomeLike): string {
  const txHash = outcome.transaction_outcome?.id || outcome.transaction?.hash;
  if (!txHash) {
    throw new Error("deployment succeeded but transaction hash is missing in response");
  }

  return txHash;
}

function getBlockHash(outcome: DeployOutcomeLike): string | null {
  return outcome.transaction_outcome?.block_hash || null;
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "Unknown error";
}

export async function deployContract(config: DeployConfig): Promise<DeployResult> {
  const contractBytes = await readFile(config.contractPath);

  const keyStore = new keyStores.InMemoryKeyStore();
  await keyStore.setKey(
    config.networkId,
    config.accountId,
    KeyPair.fromString(config.privateKey as any)
  );

  const near = await connect({
    networkId: config.networkId,
    nodeUrl: config.rpcUrl,
    keyStore
  });

  const account = await near.account(config.accountId);
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= config.maxRetries; attempt += 1) {
    try {
      const outcome = (await account.deployContract(contractBytes)) as DeployOutcomeLike;
      const txHash = getTxHash(outcome);
      return {
        txHash,
        blockHash: getBlockHash(outcome),
        explorerUrl: buildExplorerUrl(config.explorerBaseUrl, txHash)
      };
    } catch (error) {
      lastError = error;
      if (attempt === config.maxRetries) {
        break;
      }

      await delay(config.retryDelayMs);
    }
  }

  throw new Error(
    `NEAR deploy failed after ${config.maxRetries} attempt(s): ${toErrorMessage(lastError)}`
  );
}
