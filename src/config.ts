import * as core from "@actions/core";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { getNetworkPreset, normalizeExplorerBaseUrl, normalizeNetworkId } from "./network";
import { DeployConfig, RawInputs } from "./types";

const ACCOUNT_ID_MIN_LENGTH = 2;
const ACCOUNT_ID_MAX_LENGTH = 64;
const IMPLICIT_ACCOUNT_ID_REGEX = /^[a-f0-9]{64}$/;
const NAMED_ACCOUNT_PART = "[a-z0-9]+(?:[-_][a-z0-9]+)*";
const NAMED_ACCOUNT_ID_REGEX = new RegExp(`^(?:${NAMED_ACCOUNT_PART}\\.)*${NAMED_ACCOUNT_PART}$`);
const PRIVATE_KEY_REGEX = /^ed25519:[1-9A-HJ-NP-Za-km-z]+$/;

export function isValidAccountId(accountId: string): boolean {
  if (accountId.length < ACCOUNT_ID_MIN_LENGTH || accountId.length > ACCOUNT_ID_MAX_LENGTH) {
    return false;
  }

  if (IMPLICIT_ACCOUNT_ID_REGEX.test(accountId)) {
    return true;
  }

  return NAMED_ACCOUNT_ID_REGEX.test(accountId);
}

function parsePositiveInt(value: string, field: string, minValue: number, maxValue: number): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < minValue || parsed > maxValue) {
    throw new Error(`${field} must be an integer in range ${minValue}-${maxValue}`);
  }

  return parsed;
}

export function resolveConfig(raw: RawInputs): DeployConfig {
  const networkId = normalizeNetworkId(raw.network);
  if (!networkId) {
    throw new Error("network input cannot be empty");
  }

  const accountId = raw.accountId.trim().toLowerCase();
  if (!isValidAccountId(accountId)) {
    throw new Error(`invalid NEAR account id: ${raw.accountId}`);
  }

  const privateKey = raw.privateKey.trim();
  if (!PRIVATE_KEY_REGEX.test(privateKey)) {
    throw new Error("private-key must be in NEAR ed25519 format (ed25519:...)");
  }

  const contractPath = resolve(raw.contractPath.trim());
  if (!existsSync(contractPath)) {
    throw new Error(`contract file does not exist: ${contractPath}`);
  }

  if (!contractPath.endsWith(".wasm")) {
    core.warning(`contract-path does not end with .wasm: ${contractPath}`);
  }

  const networkPreset = getNetworkPreset(networkId);
  const rpcUrl = raw.rpcUrl.trim() || networkPreset?.rpcUrl || "";
  if (!rpcUrl) {
    throw new Error(`rpc-url is required for custom network '${networkId}'`);
  }

  const explorerBaseUrl = normalizeExplorerBaseUrl(
    raw.explorerBaseUrl.trim() || networkPreset?.explorerBaseUrl || ""
  );

  const maxRetries = parsePositiveInt(raw.maxRetries, "max-retries", 1, 10);
  const retryDelayMs = parsePositiveInt(raw.retryDelayMs, "retry-delay-ms", 0, 60000);

  return {
    networkId,
    accountId,
    privateKey,
    contractPath,
    rpcUrl,
    explorerBaseUrl,
    maxRetries,
    retryDelayMs
  };
}

export function loadConfigFromActionInputs(): DeployConfig {
  return resolveConfig({
    network: core.getInput("network", { required: true }),
    accountId: core.getInput("account-id", { required: true }),
    privateKey: core.getInput("private-key", { required: true }),
    contractPath: core.getInput("contract-path", { required: true }),
    rpcUrl: core.getInput("rpc-url"),
    explorerBaseUrl: core.getInput("explorer-base-url"),
    maxRetries: core.getInput("max-retries") || "2",
    retryDelayMs: core.getInput("retry-delay-ms") || "1200"
  });
}
