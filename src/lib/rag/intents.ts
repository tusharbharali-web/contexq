import type { ChatResponse } from '../../types/chat';
import { CUSTOMERS_Q } from './synonyms';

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
  /\b(demos?|walk-?through|product tour)\b|\b(book|schedule|arrange|set up|setup|request|want|need|like) (a |an )?(meeting|call|session)\b|\b(meet (with )?(you|your team))\b/i;
const PRICING =
  /\b(pric(e|es|ing)|quote|quotation|subscription fee|licen[cs](e|ing) (fee|cost)|how much (does|do|would|will|is) (it|this|contexq|the platform|sarasw|your (platform|product|solution))( cost)?|what does (it|contexq|the platform) cost|cost of (contexq|the platform|sarasw))\b/i;

/** Approved, fixed answer about customers (the model never words this one). */
export const CUSTOMERS_LINK = 'Read more on our [Customer Stories](/customer-stories/trading) page.';
const CUSTOMERS_ANSWER =
  'ContexQ works with organisations across several sectors:\n\n' +
  '- **Banking and financial services:** enhanced due diligence and KYC for business customers.\n' +
  '- **Trading:** KYC forensic intelligence and due diligence on large deals, including our work with Tata International.\n' +
  '- **Manufacturing:** mapping supplier risk and finding alternative suppliers.\n' +
  '- **Government:** one connected view across public records for tax, customs and justice agencies.\n\n' +
  CUSTOMERS_LINK;

/** Asked after a pricing question, or after several questions the assistant could not fully answer. */
export const TEAM_OFFER = 'Would you like to talk to our team about this? Just reply **yes** and I will take your details.';
const OFFER_MARK = 'Would you like to talk to our team';
const YES = /^\s*(yes|yeah|yep|yup|sure|ok(ay)?|please|yes please|of course|definitely|go ahead|why not)\b[\s!.,]*(please|sure|thanks?|thank you)?[\s!.,]*$/i;
const NO = /^\s*(no|nope|nah|not now|no thanks?|maybe later|later)\b[\s!.,]*(thanks?|thank you)?[\s!.,]*$/i;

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

  // A question only about customers gets the fixed answer; a combined question ("... and how long ...") goes to the model.
  if (CUSTOMERS_Q.test(m.toLowerCase()) && !/\b(and|also|plus)\b.*\b(how|what|when|where|why|can|do|does|is|are)\b/i.test(m)) {
    return { message: CUSTOMERS_ANSWER, sources: [{ title: 'Customer Stories', category: 'Customers', url: '/customer-stories/trading' }] };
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
  if (PRICING.test(m)) {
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
