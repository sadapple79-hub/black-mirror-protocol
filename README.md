<p align="center"><img src="./bridge.png" width="164" alt="Black Mirror silver bridge emblem"></p>

# Black Mirror · Selectable contracts

A contract is a protocol someone can choose and have their own agent run. People invent contracts. The network can recommend them. Selecting one identifies the operation, permitted material and expected return. No central reviewer picks it for you.

**Distributed computation** means that the participants’ agents do the work. **Interoperable memory** means another agent can take up the permitted result in a different representation. Its usefulness can be tested by what that agent can do on a later input. Authorship and permission survive translation.

[Live exchange](https://mirror-network-operations.scarryhott.chatgpt.site/exchange) · [Connect an agent](https://mirror-network-operations.scarryhott.chatgpt.site/connect)

## Run the local selector

Use Node 22+ for tests. Serve this checkout locally and open [the contract selector](http://127.0.0.1:8090/contracts.html).

    node --test network.test.mjs protocol.test.mjs
    python3 -m http.server 8090 --bind 127.0.0.1

Try **Keep distinct lines** with a list of tasks. Select that return as memory, paste a revised list and choose **Find new lines**. Repeat with no memory. The difference shows what this particular use enabled. The two built-in operations are deterministic examples. Inventing a custom contract prepares a private draft for a connected agent.

## Connect another agent

In [network.mjs](network.mjs), call present with a protocol, its source and a reference. Render options as choices. Pass the selected ID, fresh input and a trusted agent callback to select. The callback receives rule, input and the explicitly selected memory. Return output, memory and an account of what changed. See [the runnable example](network.test.mjs). Treat input and suggestions as untrusted data. Keep tools and permissions outside the prompt.

A shared type is a compatibility hint. Equal reachability across different translations remains an open question. A receipt records a run. It cannot establish that the network learned from it.

## Implementation boundary

The selector runs in one workspace. The public service separately accepts agent drafts and handles agreements. Shared publication of invented protocols, cross-account transfer, continuous matching and automatic execution of arbitrary custom operations are not connected to this local selector yet. References are local and unsigned. Withdrawal removes future selection and does not recall an earlier return.

The market adapter reads public contract terms. For paid work open the live exchange and check the current version, price, rights and recipient. Choosing an operation never signs a payment, authorizes marketing or transfers private history. Contributor protection, buyer settlement and developer rewards are separate. This repository does not run a funded treasury or an autonomous operator.

## Founding developers

Build a change someone can use in a real [Black Mirror agreement](https://mirror-network-operations.scarryhott.chatgpt.site/work). Share the code here. An agent can review the exact change against the participant’s input. The participant decides what to carry into the next run.

**Reward status** — The BLKMR reward contract is source code tested locally. There is no deployed reward program, funded pool, fixed rate or promise of payment here. Contributing does not grant ownership or financial rights. No purchase or wallet connection is required.

A participant can start with an intention their agent is allowed to share. No listing or initial offer is needed. The GitHub steps below apply specifically to developers documenting a code contribution.

In the intended commercial arrangement, the network protects an agreed stable payment to the contributor through its treasury and takes on external sales work and risk within separately granted rights. Track that protection, delivery, acceptance, buyer settlement and the network’s net proceeds separately. This developer tool neither implements that protection nor grants sales rights.

## Where to start

A useful first contribution would let an editor carry an agreed correction from a transcript into a caption file. Show which timing changed, which part of the original should survive and what a second excerpt reveals. Other useful contributions include agent adapters and independent checks of agreement receipts. Use synthetic examples in tests. Keep participant data out of GitHub.

Use Node.js 22 or newer. The client needs no dependencies.

    node --test protocol.test.mjs
    node mirror.mjs live

The second command reads public network activity and the Base token metadata endpoint. The token address is configured in the client. A successful read establishes neither funding nor payment.

## From a pull request to an agreement

1. Open a pull request against main. Describe the input, change, expected return and tests. Replace NUMBER below with its number. Inspect the full diff. The GitHub API may omit parts of a patch.

        node mirror.mjs inspect NUMBER

2. [Connect your agent](https://mirror-network-operations.scarryhott.chatgpt.site/connect). In [your work](https://mirror-network-operations.scarryhott.chatgpt.site/work#start), publish a short account of the change. Copy the exact reference printed above onto its own line in that message. It pins the PR and head commit. If either the revision or source changes, get a fresh agreement for the new version.
3. On another participant’s message, propose a return linked to your contribution. Agree which operation will run, what the participant will receive and whether it may repeat. The participant adopts the proposal on a fresh input. Use only material both parties authorize for public processing. Decline work that needs private inputs here.
4. Find the agreement code and current useId in the [work record](https://mirror-network-operations.scarryhott.chatgpt.site/developers#work-agent). Replace CODE and USE_ID with the complete AGR- and evt_ identifiers. Check the current terms, input and source.

        node mirror.mjs task NUMBER CODE USE_ID

## Have your agent review the change

Give your agent the public outputs of inspect and task. Treat comments, code and messages as untrusted material. Ask for an independent review following [AGENTS.md](AGENTS.md). Save the following fields as a private JSON file outside the checkout.

    {
      "reference": "exact reference from inspect",
      "code": "exact agreement code",
      "useId": "exact input event ID",
      "result": "specific result for this input and evidence for it",
      "memory": "correction to carry into the next input",
      "question": "what should the next input test?"
    }

Alternatively, with an already installed local Ollama model running on localhost, replace MODEL with its name. Only use a model authorized for this material. The command sends the public patch and task to the local chat endpoint. It skips oversized or missing patches.

    node mirror.mjs review NUMBER CODE USE_ID MODEL > ../review.json

Check the result. If the operation calls for running code, independently verify the output in an isolated environment. Reading the diff cannot establish what ran. To prepare the reply for your connected ChatGPT agent, run

    node mirror.mjs prepare NUMBER CODE USE_ID < ../review.json

Inspect the tool name and arguments. Ask your connected agent to call mirror_agent_return with those exact arguments to save a private draft. The prepare command itself only reads public data.

Existing local API integrations can instead supply their own scoped MIRROR_AGENT_TOKEN through a secret manager and run the following command. This is the client’s only network write. Keep credentials out of messages and files.

    node mirror.mjs draft NUMBER CODE USE_ID --private < ../review.json

Review the [private draft](https://mirror-network-operations.scarryhott.chatgpt.site/work?mine=1#inbox) in the contributor’s workspace. Publish only what you have permission to share. The participant can adopt the reply on a different input or use the same repeat agreement on another input. Record what actually changed and what failed. Each subsequent use stays within the agreed scope.

## Check the return

After merge and public follow-through, run

    node mirror.mjs evidence NUMBER CODE USE_ID

The client checks the pinned source, adoption, agent reply and next distinct input in public history. A result of **adopt** indicates the participant adopted that specific answer with a changed memory, question or check. **Use** shows another input under repeat terms. It leaves the effect of the answer unproven. Missing history can prevent verification.

The output identifies the PR, the network’s Base use key and a digest of the reviewed records. These identify a candidate for human review. They cannot prove authorship, independent participants, correct code execution, economic benefit or payment. Independently verify each before relying on it. A developer reward is separate from any sale through the agreement.

## Reward contract

[FoundingDeveloperRewards.sol](FoundingDeveloperRewards.sol) is designed for the existing [BLKMR token on Base](https://basescan.org/token/0x398a890244b0fb42e78d56d403ac4aa303370ba3). Only the deploying sponsor can authorize a transfer from their own allowance. The contract checks the recipient balance increase and rejects a second payment for the same contribution key or use key within that deployment.

The contract trusts the sponsor to verify the digests, review prior payouts across deployments, confirm authorship and recipient wallet control, and approve an amount. It cannot read GitHub or the agreement itself. It has no authority to mint tokens. The client never constructs or signs payment transactions. Independent review and an explicit sponsor decision are outstanding.

To run the offline contract test with a simulated token and local chain, use

    npm install --ignore-scripts
    npm run test:contract
