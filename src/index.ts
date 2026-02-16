import * as core from "@actions/core";
import { loadConfigFromActionInputs } from "./config";
import { deployContract, toErrorMessage } from "./deploy";

async function run(): Promise<void> {
  try {
    const config = loadConfigFromActionInputs();
    core.setSecret(config.privateKey);

    core.info(`Deploying contract ${config.contractPath} to ${config.accountId} on ${config.networkId}`);
    core.info(`Using RPC: ${config.rpcUrl}`);

    const result = await deployContract(config);

    core.setOutput("tx-hash", result.txHash);
    core.setOutput("block-hash", result.blockHash ?? "");
    core.setOutput("explorer-url", result.explorerUrl);
    core.setOutput("network", config.networkId);
    core.setOutput("account-id", config.accountId);

    await core.summary
      .addHeading("NEAR Contract Deploy")
      .addTable([
        [{ data: "Field", header: true }, { data: "Value", header: true }],
        ["Network", config.networkId],
        ["Account", config.accountId],
        ["Tx Hash", result.txHash],
        ["Explorer URL", result.explorerUrl || "N/A"]
      ])
      .write();

    core.notice(`NEAR deploy completed. Tx: ${result.txHash}`);
  } catch (error) {
    core.setFailed(toErrorMessage(error));
  }
}

void run();
