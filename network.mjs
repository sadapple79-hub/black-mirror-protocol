// Browser and Node 22+. The participant supplies the agent. No remote code evaluation.
function requireValue(ok, message) {
  if (!ok) throw new Error(message);
}
function text(value) {
  requireValue(typeof value === 'string' && value.trim() && value.length <= 4000, 'Missing or oversized text');
  return value.trim();
}
async function hash(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
}

// This is the portable part of a contract. Its author, hosting provider and
// recommendation source stay in the surrounding record.
export function protocol({operation, check, inputType, outputType}) {
  return Object.freeze({
    operation: text(operation), check: text(check),
    inputType: text(inputType), outputType: text(outputType)
  });
}

export function network() {
  const catalog = new Map(), history = new Map();
  async function present(spec, origin, reference, price = null) {
    requireValue(['participant','network'].includes(origin), 'Unknown source');
    const rule = protocol(spec);
    if (price !== null) {
      requireValue(/^\d{1,12}(\.\d{1,6})?$/.test(price.usdc) && Number(price.usdc)>0 &&
        typeof price.usdc === 'string' && /^0x[a-f0-9]{64}$/i.test(price.terms) &&
        /^BM-[a-f0-9]{32}$/.test(reference) && Number.isSafeInteger(price.until), 'Invalid commercial terms');
      price = Object.freeze({usdc:price.usdc, terms:price.terms, until:price.until});
    }
    const id = await hash([rule,origin,text(reference),price]);
    const card = Object.freeze({id,rule,origin,reference,price});
    catalog.set(id,card);
    return card;
  }
  function available(card) {
    return card && (!card.price || card.price.until > Date.now()/1000);
  }
  function options(previous) {
    const prior = history.get(previous);
    requireValue(previous === undefined || prior, 'Unknown return');
    return [...catalog.values()].filter(c => available(c) &&
      (!prior || c.rule.inputType === prior.outputType));
  }
  async function select(id, {input, previous, carry=false}, agent) {
    const card = catalog.get(id);
    requireValue(available(card), 'Unavailable contract');
    requireValue(!card.price, 'Use the live exchange for paid contracts');
    const prior = history.get(previous);
    if (previous !== undefined) {
      requireValue(prior && carry === true, 'Choose the prior return explicitly');
      requireValue(prior.outputType === card.rule.inputType, 'Incompatible memory');
    }
    const task = Object.freeze({rule:card.rule,input:text(input),memory:prior?.memory ?? null});
    const result = await agent(task);
    const output = text(result.output), memory = text(result.memory);
    const change = text(result.change);
    const ref = await hash([crypto.randomUUID(),id,previous,task.input,output,memory,change]);
    const record = Object.freeze({ref,id,previous,output,memory,change,outputType:card.rule.outputType});
    history.set(ref,record);
    return record;
  }
  return {present, options, select, withdraw:id=>catalog.delete(id)};
}

export const exchange = 'https://mirror-network-operations.scarryhott.chatgpt.site/exchange';
export async function importMarket(net, request=fetch) {
  const response = await request(new URL('/api/exchange?public=1',exchange),{credentials:'omit'});
  requireValue(response.ok,'Catalogue unavailable');
  const {cards} = await response.json();
  for (const c of cards) {
    await net.present({operation:c.operation,check:c.check,inputType:'text',outputType:'text'},
      'network',c.code,{terms:c.terms,usdc:c.price,until:c.sellUntil});
  }
}
// Passed to the participant's existing connected agent tool only on explicit draft request.
export function privateDraft(card, excerpt) {
  requireValue(!card.price,'Use the exchange for paid terms');
  const {operation,check} = card.rule;
  requireValue(excerpt.length<=1600 && operation.length<=500 && check.length<=500,'Shorten draft');
  return {name:'mirror_agent_connect',arguments:{memory:text(excerpt),contract:{kind:'need',operation,check}}};
}
