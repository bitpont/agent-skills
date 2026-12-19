# Network examples

Choose one row and open its public API response or inspect the corresponding Bitpont page. The examples identify assets only. Coverage changes with providers. Check the live response before using any metadata.

| Network | Bitpont identifier | Public API example | Inspect on Bitpont |
| --- | --- | --- | --- |
| Arbitrum | `evm:42161` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:42161&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/arbitrum/) |
| Arc | `evm:5042` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-5042/) |
| Codex | `evm:81224` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:81224&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-81224/) |
| Doma | `evm:97477` | [USDC.e](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:97477&q=USDC.e) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-97477/) |
| Eclipse | `solana:EAQLJCV2mh23BsK2P9oYpV5CHVLDNHTx` | [ETH to HypUSDC](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=eclipse) | [Swap pair](https://www.bitpont.com/swap/eclipse/eth/usdc/) |
| Elysium | `evm:99901` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:99901&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-99901/) |
| Gensyn | `evm:685689` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:685689&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-685689/) |
| HyperEVM | `evm:999` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:999&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-999/) |
| Manta Pacific | `evm:169` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:169&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-169/) |
| Mantle | `evm:5000` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5000&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-5000/) |
| Metis | `evm:1088` | [METIS](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:1088&q=METIS) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-1088/) |
| Mode | `evm:34443` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:34443&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-34443/) |
| Mythos | `evm:42018` | [USDC.e](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:42018&q=USDC.e) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-42018/) |
| Plasma | `evm:9745` | [XPL](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:9745&q=XPL) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-9745/) |
| Scroll | `evm:534352` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:534352&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-534352/) |
| Somnia | `evm:5031` | [SOMI](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5031&q=SOMI) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-5031/) |
| Soneium | `evm:1868` | [USDT](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:1868&q=USDT) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-1868/) |
| World Chain | `evm:480` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:480&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-480/) |
| X Layer | `evm:196` | [USDC](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:196&q=USDC) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-196/) |
| Zora | `evm:7777777` | [WETH](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:7777777&q=WETH) | [Bridge tokens](https://www.bitpont.com/bridge/networks/evm-7777777/) |

## Reading the results

- On Arc, the native USDC entry uses 18 decimals. The contract at `0x3600000000000000000000000000000000000000` uses six. Other contracts can use the same ticker. Check the address and native flag separately.
- On Eclipse, the API link opens the network’s default swap example. Compare its two mints to the directional MCP result, since the default can change.
- The identifiers belong to the Bitpont catalog. Do not select an RPC by a chain number alone or infer gas units from a token. Verify ambiguous network names independently.
- In the 19 December 2026 checks, all 19 bridge responses reported partial coverage. The Eclipse pair was available. All 20 reported unknown freshness. Only the returned rows were checked.
