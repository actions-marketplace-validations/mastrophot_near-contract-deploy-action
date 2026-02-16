# NEAR Contract Deploy Action

Deploy a compiled WASM smart contract to NEAR from GitHub Actions.

## Features

- Deploys `.wasm` contracts to `mainnet`, `testnet`, or custom NEAR networks
- Uses signer account + private key from GitHub Secrets
- Built-in retry logic for transient RPC errors
- Outputs transaction hash and explorer URL for downstream steps

## Inputs

| Input | Required | Default | Description |
| --- | --- | --- | --- |
| `network` | yes | - | `mainnet`, `testnet`, or custom network id |
| `account-id` | yes | - | Signer account that deploys the contract |
| `private-key` | yes | - | NEAR private key (`ed25519:...`) |
| `contract-path` | yes | - | Path to compiled contract `.wasm` |
| `rpc-url` | no | network default | Custom RPC URL override |
| `explorer-base-url` | no | network default | Transaction URL prefix (`.../txns/`) |
| `max-retries` | no | `2` | Deploy retry attempts |
| `retry-delay-ms` | no | `1200` | Delay between retries in ms |

## Outputs

| Output | Description |
| --- | --- |
| `tx-hash` | Submitted transaction hash |
| `block-hash` | Block hash where tx landed |
| `explorer-url` | Explorer transaction URL |
| `network` | Resolved network id |
| `account-id` | Signer account used |

## Usage

```yaml
name: Deploy Contract

on:
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build contract
        run: |
          cargo build --target wasm32-unknown-unknown --release

      - name: Deploy to NEAR
        uses: mastrophot/near-contract-deploy-action@v1
        with:
          network: testnet
          account-id: ${{ secrets.NEAR_ACCOUNT_ID }}
          private-key: ${{ secrets.NEAR_PRIVATE_KEY }}
          contract-path: ./target/wasm32-unknown-unknown/release/contract.wasm
```

## Security Notes

- Always store `private-key` in GitHub Secrets.
- Use a dedicated deploy key/account with minimum required permissions.
- Avoid logging private key material in custom workflow steps.

## Development

```bash
npm install
npm test
npm run build
```
