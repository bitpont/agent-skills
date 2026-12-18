# Bitpont agent skills

Two independent, read-only skills for agents that support `SKILL.md`. Both work without a wallet, account or API key. The helpers send fixed public requests. They accept no user data or destination URLs.

| Skill | Try asking |
| --- | --- |
| [GMX open interest](skills/bitpont-gmx-interest/SKILL.md) | Which Bitpont GMX markets have more long than short interest? Give the exact raw difference and time. |
| [Bridge tool discovery](skills/bitpont-bridge-discovery/SKILL.md) | What inputs and access scope does the Bitpont MCP bridge quote tool require? Only inspect its schema. |

## Add a skill

Review the selected directory in [skills](skills/). Copy the entire directory, including its `scripts` folder, to your client's skill directory. Keep the folder name unchanged. Reload the client's skills and try the corresponding prompt above.

## Run without an agent

Use Node.js 24.2 or newer from the repository root. No package installation is required. The offline suite supplies synthetic responses, including an interest difference of one raw unit and a misleading near-match in the tool catalog.

```sh
node --test
```

To make live public reads, run either command.

```sh
node skills/bitpont-gmx-interest/scripts/read.mjs --live
node skills/bitpont-bridge-discovery/scripts/inspect.mjs --live
```

The first helper returns raw integer strings, observation time and market addresses. The second uses the hosted [MCP catalog](https://www.bitpont.com/developers/agent-connections/) to look up metadata and stops before requesting a quote. Both helpers exit on errors without retrying.

[First contribution](CONTRIBUTING.md#a-first-contribution) · [License](LICENSE) · [Security](SECURITY.md)
