/**
 * Follow-up questions shown under an answer (as a button; replying "yes" also asks them).
 *
 * They are chosen here by code, not written by the AI, so they are always meaningful:
 *  - only for topics ContexQ works in (industries, solutions, platform, Proof of Value);
 *  - the follow-up stays in the visitor's field (a banking question gets a banking follow-up);
 *  - general questions (company, careers, website, small talk, refusals) get none.
 *
 * Topics are checked in order: industries first, so "KYC for banks" stays in banking,
 * then solutions, then platform. Within a topic, an option is skipped when the visitor
 * already asked about it ("skipIf") or it was already offered in this conversation.
 * To change a follow-up, edit the text below.
 */

interface FollowUpOption {
  question: string;
  /** Skip this option when the visitor's question already covers it. */
  skipIf?: RegExp;
}

interface FollowUpTopic {
  topic: string;
  match: RegExp;
  options: FollowUpOption[];
}

const ask = (rest: string) => `Would you like to know ${rest}?`;

export const FOLLOW_UP_TOPICS: FollowUpTopic[] = [
  // ---------- Industries
  {
    topic: 'banking',
    match: /\b(banks?|banking|bankers?|lenders?|lending|financial (services|institutions?)|fintechs?)\b/,
    options: [
      { question: ask('how we help banks detect money mule networks'), skipIf: /\b(mules?|fraud)\b/ },
      { question: ask('how we help banks speed up KYC and due diligence reviews'), skipIf: /\b(kyc|due diligence)\b/ },
      { question: ask('how we help banks spot credit risk before a missed payment'), skipIf: /\b(credit|risk)\b/ },
    ],
  },
  {
    topic: 'insurance',
    match: /\b(insur(ance|er|ers)|claims?|underwrit\w*|policyholders?)\b/,
    options: [
      { question: ask('how we help insurers uncover organised claims fraud rings'), skipIf: /\bfraud\b/ },
      { question: ask('how we help insurers see who really owns a policyholder or provider'), skipIf: /\b(own\w*|kyc)\b/ },
    ],
  },
  {
    topic: 'telecom',
    match: /\b(telcos?|telecoms?|telecommunications?|mobile operators?|subscribers?)\b/,
    options: [
      { question: ask('how we help telecom operators detect SIM and subscription fraud'), skipIf: /\b(fraud|sim)\b/ },
      { question: ask('how we help telecom operators reduce churn with household intelligence'), skipIf: /\b(churn|household|retention)\b/ },
    ],
  },
  {
    topic: 'manufacturing',
    match: /\b(manufactur\w*|factor(y|ies)|production lines?|bill of materials)\b/,
    options: [
      { question: ask('how we help manufacturers map supplier risk beyond their direct suppliers'), skipIf: /\b(suppl\w*)\b/ },
      { question: ask('how a Proof of Value for supplier risk works'), skipIf: /\b(proof of value|pov|pilot)\b/ },
    ],
  },
  {
    topic: 'ecommerce',
    match: /\b(e-?commerce|retail(ers?)?|marketplaces?|merchants?|sellers?|online stores?)\b/,
    options: [
      { question: ask('how we help marketplaces catch fake seller and refund fraud networks'), skipIf: /\bfraud\b/ },
      { question: ask('how we help retailers understand connected customers for cross-sell'), skipIf: /\b(cross-?sell|customer intelligence)\b/ },
    ],
  },
  {
    topic: 'public sector',
    match: /\b(government|public sector|ministr(y|ies)|agenc(y|ies)|tax|customs|justice)\b/,
    options: [
      { question: ask('how we help agencies link scattered public records into one view'), skipIf: /\b(records?|one view)\b/ },
      { question: ask('how we help tax and customs teams uncover hidden ownership networks'), skipIf: /\b(owner\w*)\b/ },
    ],
  },
  // ---------- Solutions
  {
    topic: 'aml',
    match: /\b(aml|anti[- ]money|money laundering|launder\w*|financial crime|sanctions?|transaction monitoring)\b/,
    options: [
      { question: ask('how we reduce false alerts in AML transaction monitoring'), skipIf: /\b(alerts?|false)\b/ },
      { question: ask('how our KYC solution reveals the real owners behind companies'), skipIf: /\b(kyc|owners?)\b/ },
    ],
  },
  {
    topic: 'kyc',
    match: /\b(kyc|kyb|know your customer|due diligence|cdd|edd|beneficial owners?|ubo|onboarding checks?)\b/,
    options: [
      { question: ask('how event-driven KYC reviews cut manual research'), skipIf: /\b(event|reviews?)\b/ },
      { question: ask('how we detect money mule networks hiding among customers'), skipIf: /\b(mules?|fraud)\b/ },
    ],
  },
  {
    topic: 'fraud',
    match: /\b(fraud\w*|mules?|scams?|account takeover)\b/,
    options: [
      { question: ask('how our AML solution follows the money beyond the first account'), skipIf: /\b(aml|launder\w*)\b/ },
      { question: ask('how our KYC solution spots risky ownership changes early'), skipIf: /\b(kyc|owner\w*)\b/ },
    ],
  },
  {
    topic: 'risk',
    match: /\b(risk management|credit risk|early warnings?|exposure|defaults?|borrowers?|risk intelligence)\b/,
    options: [
      { question: ask('how we give early warnings before a borrower defaults'), skipIf: /\b(early warnings?|defaults?)\b/ },
      { question: ask('how our composite AI scores explain every risk rating'), skipIf: /\bscores?\b/ },
    ],
  },
  {
    topic: 'supply chain',
    match: /\b(supply chains?|suppliers?|vendors?|procurement|sourcing)\b/,
    options: [
      { question: ask('how we find alternative suppliers when one is at risk'), skipIf: /\balternatives?\b/ },
      { question: ask('how we uncover procurement fraud such as split purchases'), skipIf: /\b(procurement fraud|split)\b/ },
    ],
  },
  {
    topic: 'customer intelligence',
    match: /\b(customer intelligence|cross[- ]?sell\w*|upsell\w*|wallet share|relationship managers?)\b/,
    options: [
      { question: ask('how we find hidden relationships between your customers'), skipIf: /\brelationships?\b/ },
      { question: ask('how we help relationship managers spot growth opportunities'), skipIf: /\b(growth|opportunit\w*)\b/ },
    ],
  },
  // ---------- Platform
  {
    topic: 'entity resolution',
    match: /\b(entity resolution|match(ing)? records|duplicates?|golden records?|deduplicat\w*)\b/,
    options: [
      { question: ask('how our AI data cleansing prepares messy data for matching'), skipIf: /\b(clean\w*)\b/ },
      { question: ask('how resolved entities power KYC and AML checks'), skipIf: /\b(kyc|aml)\b/ },
    ],
  },
  {
    topic: 'data cleansing',
    match: /\b(data cleansing|cleans(e|ing)|data quality|messy data|standardis\w*)\b/,
    options: [{ question: ask('how entity resolution links cleaned records into real people and companies'), skipIf: /\b(entity|match\w*)\b/ }],
  },
  {
    topic: 'scores',
    match: /\b(composite scores?|ai scores?|risk scores?|scoring|decision packs?)\b/,
    options: [{ question: ask('how investigators review the evidence behind each score'), skipIf: /\b(evidence|investigat\w*)\b/ }],
  },
  {
    topic: 'platform',
    match: /\b(sarasw|knowledge graphs?|graph (ai|analytics|intelligence)|contextual network|your platform|the platform|what does contexq do|what do you do|how does (it|contexq) work)\b/,
    options: [
      { question: ask('how our platform resolves messy records into real people and companies'), skipIf: /\b(entity|resolv\w*)\b/ },
      { question: ask('how a Proof of Value lets you test the platform on your own data'), skipIf: /\b(proof of value|pov|pilot)\b/ },
    ],
  },
  {
    topic: 'proof of value',
    match: /\b(proof of value|pov|pilot|proof of concept|poc)\b/,
    options: [
      { question: ask('what happens after a successful Proof of Value'), skipIf: /\b(production|after)\b/ },
      { question: ask('how we keep your data secure during a Proof of Value'), skipIf: /\b(secur\w*)\b/ },
    ],
  },
];

/**
 * Picks the follow-up for a question, or undefined when the question is not about
 * something ContexQ works in. `alreadyShown` lists follow-ups offered earlier in the
 * conversation; none is offered twice.
 */
export function pickFollowUp(question: string, alreadyShown: string[] = []): string | undefined {
  const q = question.toLowerCase();
  for (const t of FOLLOW_UP_TOPICS) {
    if (!t.match.test(q)) continue;
    const option = t.options.find((o) => !alreadyShown.includes(o.question) && !(o.skipIf && o.skipIf.test(q)));
    // the first matching topic decides; if all its options are used up, offer nothing
    return option?.question;
  }
  return undefined;
}

/** Turns "Would you like to know how we X?" into the question to answer when the visitor says yes. */
export function followUpAsQuestion(followUp: string): string {
  return followUp.replace(/^would you like to know\s+/i, '').replace(/\?$/, '').replace(/^./, (c) => c.toUpperCase()) + '?';
}
