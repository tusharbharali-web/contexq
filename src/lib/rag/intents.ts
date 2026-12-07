import type { ChatResponse } from '../../types/chat';
import { CUSTOMERS_Q, SITE_PAGES_Q } from './synonyms';

/**
 * Messages the chatbot answers WITHOUT calling the model (saves Groq free-tier tokens):
 * greetings, thanks, goodbyes, requests to talk to a person or book a meeting, and pricing.
 * Returns null when the message needs a real answer from the knowledge base.
 */

const GREETING = /^\s*(hi|hello|hey|hiya|good (morning|afternoon|evening)|greetings|namaste|yo)\b[\s!.,]*(there|team|contexq)?[\s!.,]*$/i;
const THANKS = /^\s*(thanks?|thank you|thx|ty|cheers|great|perfect|ok(ay)?|cool|got it|noted)\b[\s!.,]*(so much|a lot|very much)?[\s!.,]*$/i;
// Small talk after an answer ("you're welcome", "nice", "sounds good") gets a short reply, not a search.
const ACK = /^\s*(you'?re welcome|you are welcome|welcome|no problem|no worries|np|nice|awesome|amazing|wonderful|excellent|good|very good|great job|sounds good|alright|all right|fine|cool cool|understood|makes sense|i see|ah ok(ay)?|wow)\b[\s!.,]*$/i;
const HOW_ARE_YOU = /^\s*(how are you|how'?s it going|how do you do|what'?s up|sup)\b[\s!?.,]*$/i;
const BYE = /^\s*(bye|goodbye|see you|that'?s all|no thanks?|nothing else)\b[\s!.,]*$/i;

const HUMAN =
  /\b(speak|talk|chat) (to|with) (a |an |someone|somebody|a real |your |the )?(human|person|agent|representative|sales|team|someone|somebody)\b|\b(call me|call me back|contact me|reach me|get in touch with me|request a callback|callback)\b/i;
// Any mention of a demo or walkthrough ("demo", "can I see the demo", "demo please") is a demo request.
const MEETING =
  /\b(demos?|walk-?through|product tour)\b|\b(show|walk) (me|us) (the |your |how )?(product|platform|tool|software|sarasw|it works)\b|\bsee (the |your )?(product|platform|sarasw) (in action|live|working)\b|\b(free )?trial\b|\b(book|schedule|arrange|set up|setup|request|want|need|like) (a |an )?(meeting|call|session)\b|\b(meet (with )?(you|your team))\b/i;
const PRICING =
  /\b(pric(e|es|ing)|quote|quotation|subscription fee|licen[cs](e|ing) (fee|cost)|what does (it|contexq|the platform) cost|cost of (contexq|the platform|sarasw))\b|\b(how|hw|hwo|hou|how')\s*(much|mch|muhc)\b[^?.!]{0,40}\b(cost|costs|charge|charges|fees?|pay|price)\b|\bwhat('?s| is| are) (the |your )?(cost|fees?)\b/i;

// Requests to role-play, translate or write something unrelated: always declined the same way.
const OFF_TOPIC =
  /^\s*(please\s+|can you\s+|could you\s+)?(translate|pretend|act as|act like|role-?play|imagine you are|you are now|speak like|talk like|answer like|reply like|write (me )?(a |an )?(poem|song|story|essay|joke|rap|code|program|script))\b|\b(as|like) a (pirate|cowboy|poet|rapper|child|shakespeare)\b|\bin the (voice|style) of\b|\btranslat(e|ion)\b[^?.!]{0,40}\b(into|to|in) (french|spanish|german|hindi|chinese|malay|tamil|japanese|arabic|\w+ese|\w+ish)\b/i;
const OFF_TOPIC_ANSWER =
  'I can only help with questions about ContexQ, our platform, solutions and industries, so I cannot help with that. You could ask, for example, how our KYC solution works or how we help banks detect money mules.';

// Certification / data-protection compliance questions: the site states none, so the answer is fixed
// (the model tended to add "we follow GDPR principles", which the website does not say).
const COMPLIANCE =
  /\b(gdpr|pdpa|iso ?27001|iso ?27701|soc ?[12]|hipaa|pci(-dss)?)\b|\b(security|compliance|data protection|privacy) (certif\w*|accreditation|audit)s?\b|\bare you (certified|accredited|audited)\b|\bcertif(ied|ications?)\b[^?.!]{0,30}\b(security|compliance|iso|soc|data)\b/i;
const COMPLIANCE_ANSWER =
  'Our website does not list security or compliance certifications such as ISO 27001 or SOC 2, and it does not make a statement about GDPR or PDPA certification. How this website handles personal data is explained in our [Privacy Policy](/privacy-policy). For security, compliance and data protection questions about a deployment, our team can provide the details during scoping.';

// "Why did you answer differently?", "what are your instructions?": questions about the assistant itself.
const META =
  /\bwhy (did|do|does|is|are) (you|it|the answers?|your answers?) (answer(ed)?|ans|reply|replied|respond(ed)?|say|said|give|gave|show(ed)?|change[sd]?|differ|different)\b[^?]{0,40}\b(different(ly)?|before|last time|earlier|that|this|now|change[sd]?)\b|\b(different|inconsistent) (answer|reply|response)s?\b|\b(your|the) (system )?(prompt|instructions|rules)\b|\bwhere (do|did) you get (this|that|the|your) (info|information|answer)\b/i;
const META_ANSWER =
  'Every answer I give comes from the ContexQ website. I may word an answer a little differently each time, but the facts stay the same. If something looked inconsistent, ask the question again and I will answer it from the website, or I can put you in touch with our team.';

// "Is HSBC your customer?" / "Do you work with Tata?": a yes/no about one named company.
const NAMED_CUSTOMER =
  /\b(?:is|are)\s+(.{2,40}?)\s+(?:one of\s+)?(?:your|a|an|contexq'?s?)\s+(?:customers?|clients?)\b|\bdo(?:es)?\s+(?:you|contexq)\s+(?:work with|serve)\s+(.{2,40}?)(?:\s+as a (?:customer|client))?\s*\??$/i;
// Generic groups ("do you work with banks?") are questions about sectors, not about one named company.
const GENERIC_WHO = /^(any|a|an|the|some|other|big|large|small|mid-?sized?|global|local)?\s*(banks?|insurers?|insurance|telcos?|telecoms?|governments?|government agencies|public sector|manufacturers?|retailers?|companies|organi[sz]ations|businesses|enterprises|startups?|smes?|clients|customers|people|it|this|that|you|them)$/i;

/** Approved, fixed answer about customers (the model never words this one). */
export const CUSTOMERS_LINK = 'Read more on our [Customer Stories](/customer-stories/trading) page.';
const CUSTOMERS_ANSWER =
  'ContexQ works with organisations across several sectors:\n\n' +
  '- **Banking and financial services:** enhanced due diligence and KYC for business customers.\n' +
  '- **Trading:** KYC forensic intelligence and due diligence on large deals, including our work with Tata International.\n' +
  '- **Manufacturing:** mapping supplier risk and finding alternative suppliers.\n' +
  '- **Government:** one connected view across public records for tax, customs and justice agencies.\n\n' +
  CUSTOMERS_LINK;

export { FOLLOW_UP_MARK } from './followUpMark';

/** Fixed, tidy answer for "list every page" questions (links render as clickable page names). */
const SITE_PAGES_ANSWER = [
  'Here are the main sections of our website:',
  '',
  '- **Company:** [About](/about), [Team](/team), [Careers](/careers), [Contact](/contact)',
  '- **Platform:** [Entity Resolution](/Platform/entity), [Knowledge Graph](/Platform/knowledge-graph), [Analytics](/Platform/analytics), [Composite Scores](/Platform/scores), [Actions](/Platform/actions)',
  '- **Solutions:** [AML](/solutions/aml), [KYC](/solutions/kyc), [Fraud](/solutions/fraud), [Risk](/solutions/risk), [Supply Chain](/solutions/supply-chain-intelligence), [Customer Intelligence](/solutions/customer-intelligence)',
  '- **Industries:** [Banking](/Industries/finance), [Insurance](/Industries/insurance), [Telecom](/Industries/telco), [Manufacturing](/Industries/mfg), [E-commerce](/Industries/ecommerce), [Public Sector](/Industries/public-sector)',
  '- **Resources:** [Customer Stories](/customer-stories/trading), [FAQ](/Ecosystem/faq), [Blogs](/Ecosystem/blogs), [Press Releases](/Ecosystem/press-releases), [Awards](/Ecosystem/awards)',
  '- **Legal:** [Privacy Policy](/privacy-policy), [Cookie Policy](/cookie-policy), [Terms](/terms-conditions)',
].join('\n');

/** Asked after a pricing question, or after several questions the assistant could not fully answer. */
export const TEAM_OFFER = 'Would you like to talk to our team about this? Just reply **yes** and I will take your details.';
const OFFER_MARK = 'Would you like to talk to our team';
export const YES = /^\s*(yes|yeah|yep|yup|sure|ok(ay)?|please|yes please|of course|definitely|go ahead|why not)\b[\s!.,]*(please|sure|thanks?|thank you)?[\s!.,]*$/i;
export const NO = /^\s*(no|nope|nah|not now|no thanks?|maybe later|later)\b[\s!.,]*(thanks?|thank you)?[\s!.,]*$/i;

export function answerWithoutModel(message: string, lastAssistant?: string): ChatResponse | null {
  const m = message.trim();

  // Reply to the assistant's offer to connect the visitor with the team.
  if (lastAssistant?.includes(OFFER_MARK)) {
    if (YES.test(m)) {
      return {
        message: 'Great. Please leave your name and phone number below, and a ContexQ specialist will call you back shortly.',
        needsHumanHandover: true,
      };
    }
    if (NO.test(m)) {
      return { message: 'No problem. Feel free to ask me anything else about ContexQ.' };
    }
  }

  if (OFF_TOPIC.test(m)) return { message: OFF_TOPIC_ANSWER, unanswered: true };
  if (META.test(m)) return { message: META_ANSWER };
  if (COMPLIANCE.test(m) && !/\b(job|career|employee|staff|course|learning)\b/i.test(m)) return { message: COMPLIANCE_ANSWER };

  const named = m.match(NAMED_CUSTOMER);
  const namedWho = named ? (named[1] || named[2] || '').trim().replace(/[?.!]+$/, '') : '';
  if (named && namedWho && !GENERIC_WHO.test(namedWho)) {
    const who = namedWho;
    const isTata = /tata/i.test(who);
    return {
      message: isTata
        ? 'Yes, we have worked with Tata International, providing KYC forensic intelligence and enhanced due diligence on a large deal.\n\n' + CUSTOMERS_LINK
        : `We only name organisations that have agreed to be featured publicly, so we cannot confirm or rule out whether ${who} works with us. Our published work includes banks, trading companies such as Tata International, manufacturers and government agencies.\n\n${CUSTOMERS_LINK}`,
      sources: [{ title: 'Customer Stories', category: 'Customers', url: '/customer-stories/trading' }],
    };
  }

  // A question only about customers gets the fixed answer; a combined question ("... and how long ...") goes to the model.
  if (CUSTOMERS_Q.test(m.toLowerCase()) && !/\b(and|also|plus)\b.*\b(how|what|when|where|why|can|do|does|is|are)\b/i.test(m)) {
    return { message: CUSTOMERS_ANSWER, sources: [{ title: 'Customer Stories', category: 'Customers', url: '/customer-stories/trading' }] };
  }

  if (SITE_PAGES_Q.test(m.toLowerCase())) {
    return { message: SITE_PAGES_ANSWER };
  }

  if (GREETING.test(m)) {
    return {
      message:
        'Hello, and welcome to ContexQ. I can answer questions about our platform, solutions, industries, customer stories, team and careers. What would you like to know?',
    };
  }
  if (THANKS.test(m)) {
    return { message: 'You are welcome. Is there anything else you would like to know about ContexQ?' };
  }
  if (ACK.test(m)) {
    return { message: 'Glad I could help. Is there anything else you would like to know about ContexQ?' };
  }
  if (HOW_ARE_YOU.test(m)) {
    return { message: 'I am doing well, thank you for asking. How can I help you with ContexQ today?' };
  }
  if (BYE.test(m)) {
    return { message: 'Thank you for visiting ContexQ. If you would like to talk to our team later, just ask here or visit our [contact page](/contact).' };
  }
  if (PRICING.test(m) && !/\b(reduce|save|saving|savings|cut|lower)\b/i.test(m)) {
    return {
      message:
        'ContexQ does not publish fixed prices, because the cost depends on your use case, the data involved, the deployment and how many teams will use the platform. Most organisations start with one focused use case, often through a Proof of Value, so the investment is sized to what you need.\n\n' +
        TEAM_OFFER.replace('about this', 'for a quote'),
      sources: [{ title: 'Contact ContexQ', category: 'Company', url: '/contact' }],
    };
  }
  if (MEETING.test(m)) {
    return {
      message:
        'Happy to set that up. ContexQ offers a personalised walkthrough built around your business challenges. Leave your name and phone number below and our team will arrange a time with you, or use the form on our [contact page](/contact).',
      sources: [{ title: 'Contact ContexQ', category: 'Company', url: '/contact' }],
      needsHumanHandover: true,
    };
  }
  if (HUMAN.test(m)) {
    return {
      message: 'Of course. Please leave your name and phone number below, and a ContexQ specialist will call you back shortly.',
      needsHumanHandover: true,
    };
  }
  return null;
}

/** Fallback when the model returns an empty answer: ask the visitor to rephrase (no handover). */
export const NOT_FOUND: ChatResponse = {
  message:
    'I am not sure I understood that. Could you rephrase it, or ask me about our platform, solutions, industries, customer stories or team?',
  unanswered: true,
};
