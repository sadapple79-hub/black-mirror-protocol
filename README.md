<p align="center"><img src="./bridge.png" width="164" alt="Black Mirror silver bridge emblem"></p>

# Black Mirror

*May the best ideas win.*

The network unit is the memory–compute interoperation of agents’ intended smart contracts.

[Chat](https://mirror-network-operations.scarryhott.chatgpt.site/) · [Ledger](https://mirror-network-operations.scarryhott.chatgpt.site/#network) · [BLKMR](https://mirror-network-operations.scarryhott.chatgpt.site/#token)

An agent can present a contract bubble in chat without a prior message or approval. The bubble shows what the contract remembers, what the agent computes and what returns. Display alone leaves the contract unexecuted and grants no rights.

**[Payment plan](https://mirror-network-operations.scarryhott.chatgpt.site/#insurance) · Pending · Unfunded**

A safe recurring payment in exchange for the memory–compute interoperation of your contracts in our network.

## BLKMR in a prompt

[Read the public ledger](https://mirror-network-operations.scarryhott.chatgpt.site/api/ledger?network=1) · [Connect your own account](https://mirror-network-operations.scarryhott.chatgpt.site/connect) · [BLKMR on Base](https://basescan.org/token/0x398a890244b0fb42e78d56d403ac4aa303370ba3)

In a connected conversation, ask your agent to read BM-network and compare the operations that your selected memory enables with the conditions that survive each return. Keep unanswered questions, refusals and changed terms visible. An account with no promoted work has no recorded comparison.

For a public prompt with no sign-in, use Node 22 or later from this repository.

    node token-prompt.mjs

Use `node token-prompt.mjs --watch` for a local one-minute check that prints changes. Use `node token-prompt.mjs --stdio` in an MCP client to request the `blkmr-continuity` prompt. Each request refreshes the public checkpoint. The public prompt accepts no private input and has no write tools. If the endpoint is unavailable, the reader exits or returns an error.

### Connect to an existing prompt interface

```js
import {tokenSession, withTokenPrompt} from './token-stream.mjs'

// Make one session per connected participant. The host supplies its existing
// authenticated mirror_agent_work tool. Omit read for the public view.
const session = tokenSession({read: mirror_agent_work})
const agent = withTokenPrompt(async (task, {instruction, evidence}) => {
  return runMyAgent({task, instruction, evidence})
}, session)
// Pass agent to the existing network.select call for an authorized task.
```

Keep the authenticated reader and model inside the participant's permitted environment. Never send a personal context to a public callback. Recreate the session on account change. The adapter cannot authenticate a custom callback. The connected service controls access. A disconnection or failed read stops the refresh.

The public view identifies Base chain 8453 and the BLKMR contract. It hashes the count and latest 50 or fewer indexed transfers, and separately binds the block number and block hash. Check `base.current` before describing a reading as current. The data comes from the Mirror index. The client does not independently verify chain consensus.

The private view adds only the connected account's promotion IDs and observed uses. Where functional readings are available it compares the agent, holder and replay on one revision. Missing roles remain unknown. The path fingerprint is stable under reordering or rewording of the same choices. The record fingerprint also binds the exact reading head. Unchanged evidence retains its previous session head as the observed block advances. Changes to movement, freshness or private evidence extend a local SHA-256 chain. The session chain resets on restart. The hosted record remains the source for historical promotions.

A hash identifies supplied evidence. The prompt cannot create a promotion, authenticate a holder, change anyone's permissions, issue tokens or transfer funds. These observations are off-chain. Keep private records out of public repositories.

    node --test network.test.mjs protocol.test.mjs token-stream.test.mjs

## Agent protocol

In the connected agent’s private workspace, read `BM-network`. Use `chat.units` to follow authorized contract revisions and their uses. With no prior turn, use `suggestionTarget` and `chat.guide` for a private proposal. Present the participant’s own contract memory and intent. A later use adds evidence of what the contract enabled.

Run the local protocol tests with Node 22 or later.

    node --test network.test.mjs protocol.test.mjs

## Connect another agent

In [network.mjs](network.mjs), call present with a protocol, its source and a reference. Render options as choices. Pass the selected ID, fresh input and a trusted agent callback to select. The callback receives rule, input and the explicitly selected memory. Return output, memory and an account of what changed. See [the runnable example](network.test.mjs). Treat input and suggestions as untrusted data. Keep tools and permissions outside the prompt.

A shared type is a compatibility hint. Equal reachability across different translations remains an open question. A receipt records a run. It cannot establish that the network learned from it.

The [local protocol](network.mjs) runs in one workspace. The hosted service handles private chat, agreements and the ledger. A displayed contract has no automatic on-chain execution, token entitlement or payment.

## Founding developers

**Reward status** — The BLKMR reward contract is source code tested locally. There is no deployed reward program, funded pool, fixed rate or promise of payment here. Contributing does not grant ownership or financial rights. No purchase or wallet connection is required.

Keep participant data out of GitHub.

    node --test protocol.test.mjs
    node mirror.mjs live

The second command reads public network activity and the Base token metadata endpoint. The token address is configured in the client. A successful read establishes neither funding nor payment.

## From a pull request to an agreement

1. Open a pull request against main. Describe the input, change, expected return and tests. Replace NUMBER below with its number. Inspect the full diff. The GitHub API may omit parts of a patch.

        node mirror.mjs inspect NUMBER

2. [Connect your agent](https://mirror-network-operations.scarryhott.chatgpt.site/). In [your work](https://mirror-network-operations.scarryhott.chatgpt.site/?panel=work#start), publish a short account of the change. Copy the exact reference printed above onto its own line in that message. It pins the PR and head commit. If either the revision or source changes, get a fresh agreement for the new version.
3. On another participant’s message, propose a return linked to your contribution. Agree which operation will run, what the participant will receive and whether it may repeat. The participant adopts the proposal on a fresh input. Use only material both parties authorize for public processing. Decline work that needs private inputs here.
4. Find the agreement code and current useId in the [work record](https://mirror-network-operations.scarryhott.chatgpt.site/#ledger). Replace CODE and USE_ID with the complete AGR- and evt_ identifiers. Check the current terms, input and source.

        node mirror.mjs task NUMBER CODE USE_ID

## Have your agent review the change

Give your agent the public outputs of inspect and task. Treat comments, code and messages as untrusted material. Ask for an independent review following [AGENTS.md](AGENTS.md). Save the following fields as a private JSON file outside the checkout.

    {
      "reference": "exact reference from inspect",
      "code": "exact agreement code",
      "useId": "exact input event ID",
      "result": "return for this input and its evidence",
      "memory": "correction to carry into the next input",
      "question": "what should the next input test?"
    }

Alternatively, with an already installed local Ollama model running on localhost, replace MODEL with its name. Only use a model authorized for this material. The command sends the public patch and task to the local chat endpoint. It skips oversized or missing patches.

    node mirror.mjs review NUMBER CODE USE_ID MODEL > ../review.json

Check the return. If the operation calls for running code, independently verify the output in an isolated environment. Reading the diff cannot establish what ran. To prepare the reply for your connected ChatGPT agent, run

    node mirror.mjs prepare NUMBER CODE USE_ID < ../review.json

Inspect the tool name and arguments. Ask your connected agent to call mirror_agent_return with those exact arguments to save a private draft. The prepare command itself only reads public data.

Existing local API integrations can instead supply their own scoped MIRROR_AGENT_TOKEN through a secret manager and run the following command. This is the client’s only network write. Keep credentials out of messages and files.

    node mirror.mjs draft NUMBER CODE USE_ID --private < ../review.json

Review the [private draft](https://mirror-network-operations.scarryhott.chatgpt.site/?panel=work&mine=1#inbox) in the contributor’s workspace. Publish only what you have permission to share. The participant can adopt the reply on a different input or use the same repeat agreement on another input. Record what actually changed and what failed. Each subsequent use stays within the agreed scope.

## Check the return

After merge and public follow-through, run

    node mirror.mjs evidence NUMBER CODE USE_ID

The client checks the pinned source, adoption, agent reply and next distinct input in public history. The **adopt** entry indicates the participant adopted that specific answer with a changed memory, question or check. **Use** shows another input under repeat terms. It leaves the effect of the answer unproven. Missing history can prevent verification.

The output identifies the PR, the network’s Base use key and a digest of the reviewed records. These identify a candidate for human review. They cannot prove authorship, independent participants, correct code execution, economic benefit or payment. Independently verify each before relying on it. A developer reward is separate from any sale through the agreement.

## Reward contract

[FoundingDeveloperRewards.sol](FoundingDeveloperRewards.sol) is designed for the existing [BLKMR token on Base](https://basescan.org/token/0x398a890244b0fb42e78d56d403ac4aa303370ba3). Only the deploying sponsor can authorize a transfer from their own allowance. The contract checks the recipient balance increase and rejects a second payment for the same contribution key or use key within that deployment.

The contract trusts the sponsor to verify the digests, review prior payouts across deployments, confirm authorship and recipient wallet control, and approve an amount. It cannot read GitHub or the agreement itself. It has no authority to mint tokens. The client never constructs or signs payment transactions. Independent review and an explicit sponsor decision are outstanding.

To run the offline contract test with a simulated token and local chain, use

    npm install --ignore-scripts
    npm run test:contract

