/**
 * Site-specific synonyms for the chatbot search. When a visitor's question contains a
 * phrase on the left, the words on the right are added to the search, so different
 * wording still finds the right knowledge base section. Keep entries lowercase.
 * Add to this list when the search test (npm run kb:eval) shows a miss.
 */
/** Questions about whether the chat keeps what the visitor types. */
export const CHAT_PRIVACY_Q =
  /\b(track(ing|ed|s)?|monitor(ing|ed)?|spy(ing)?|cookies?|record(ing)? me|watching me|collect(ing)? (my )?data|my (data|information|ip|location)|private|privacy|confidential|save what i type|chat history|this (chat|conversation)|record(ed|ing)? (this|the|our|my) (chat|conversation)|(stor|sav|keep|record|log)(e|es|ed|ing|s)? (my |the |our |these |this |your |what i )?(messages?|chats?|conversations?|questions|type|write|say))\b/;
/** Questions about who ContexQ's customers are. */
export const CUSTOMERS_Q =
  /\b((who|which) (are|is) (your|contexq'?s?) (customers?|clients?)|(your|contexq'?s?) (customers?|clients?)|who (uses|use|works? with) (you|contexq)|(any|existing|current|big|major) (customers?|clients?)|customer (list|base|stor(y|ies))|case stud(y|ies)|references?|success stor(y|ies)|track record|portfolio|showcase|clientele|who trusts|(trust|trusts|rely on|relies on|depend on) (you|contexq)|(companies|organi[sz]ations|banks|businesses|clients) (use|using|rely on) (you|contexq)|(companies|organi[sz]ations|businesses|brands|banks) (do |that )?(you )?(work(ed)? with|serve|have worked with)|(have|did) you (worked|work) with|(worked|working) with (any|which|whom)|past (work|projects)|work (you'?ve|you have) done)\b/;

/** Questions about how long setup, a pilot or an implementation takes. */
export const TIMELINE_Q =
  /\b(how long|how much time|how quickly|how fast|time ?line|time to (set ?up|implement|deploy|go live|value)|lead time|(set ?up|implementation|deployment|onboarding|rollout|go[- ]live) (time|take|takes|period|duration)|get started|go live)\b/;

/** Questions about the website's pages or sections ("list the web pages", "list all the pages", "site map"). */
export const SITE_PAGES_Q =
  /\b(list|show|give|tell|what|which|how many|all|every)\b[^?.!]{0,30}\b(web ?pages?|pages|sections)\b|\b(every|all|which|what|list (of )?(the |your )?)\s*(web ?)?(page|section)\b|\bsite ?map\b|\b(navigate|find my way around) (the |your |this )?(site|website)\b|\bpages? (on|of|in) (the |your |this )?(site|website)\b/;

/** Questions about who founded or leads ContexQ. */
export const FOUNDERS_Q =
  /\b(founders?|co-?founders?|founded|who (started|created|runs|leads|owns) (contexq|the company|it|you)|leadership( team)?|management team|cpo|chief product)\b/;

/** Questions about ContexQ's news or press releases. */
export const NEWS_Q = /\b(latest|newest|recent|last|most recent)\b[^?.!]{0,30}\b(news|press|release|announcement|update)s?\b|\bpress releases?\b/;

/** Questions about whether client data is used to train AI models. */
export const TRAINING_Q = /\b(train(s|ed|ing)?)\b[^?.!]{0,40}\b(data|models?|ai)\b|\b(data|models?)\b[^?.!]{0,40}\btrain(s|ed|ing)?\b/;

/** Questions about integrating with a named product (the site names none, so the model must not confirm one). */
export const NAMED_PRODUCT_Q =
  /\b(salesforce|sap|oracle|microsoft dynamics|dynamics 365|hubspot|snowflake|databricks|actimize|nice actimize|sas|fico|temenos|finacle|flexcube|servicenow|workday|tableau|power ?bi|splunk|kafka|quantexa|palantir|neo4j|refinitiv|world-?check|lexisnexis|dow jones|moody'?s|bureau van dijk|orbis)\b/;

/** Questions about certifications or data protection compliance (the site lists none). */
export const CERTIFICATION_Q = /\b(certif\w*|certified|iso ?27001|iso|soc ?2|soc ?1|gdpr|pdpa|hipaa|pci(-dss)?|compliant|compliance certificate|audited)\b/;

export const SYNONYMS: [RegExp, string][] = [
  // Company and people
  [/\b(ceo|founder|founders|co-?founder|who (runs|leads|started|founded|owns)|leadership|management|boss)\b/, 'team founder leadership chief executive'],
  [/\b(cto|technology head|tech lead)\b/, 'chief technology officer team'],
  [/\b(advisor|advisors|adviser|board)\b/, 'advisor advisory board team'],
  [/\b(who are you|about (you|contexq|the company)|what is contexq|what does contexq do|company)\b/, 'about company overview mission'],
  [/\b(where are you|located|location|office|offices|headquarter|hq|address)\b/, 'address singapore headquartered contact'],
  [/\b(job|jobs|hiring|vacanc|career|careers|work (for|at|with) you|openings?|internship)\b/, 'careers open roles apply'],
  [/\b(email|phone|call you|contact|reach you|whatsapp|get in touch)\b/, 'contact email phone inquiry'],
  [/\b(price|prices|pricing|cost|costs|quote|subscription|licen[cs]e fee)\b/, 'contact team walkthrough'],
  [/\b(demo|walkthrough|trial|pilot|poc|proof of (concept|value))\b/, 'walkthrough proof of value pilot contact'],

  [/\b(how (big|large)|how many (people|employees|staff)|team size|headcount|employees|staff)\b/, 'colleagues full-time team nationalities'],
  [/\b(train(ing)?( ai)? models?|use (our|my|customer) data|data (is |be )?used for)\b/, 'train outside models data never used principles'],
  [/\b(law|laws|jurisdiction|governing|governed|courts?)\b/, 'governed laws singapore courts'],
  // data retention only ("how long does a PoV take" must not match the privacy policy)
  [/\b(how long (do|will|does) (you|contexq|it) (keep|store|retain|hold)|remember|retention|retain|kept)\b/, 'kept months retained period'],
  // Common visitor questions (knowledge-base/company/common-questions.md)
  [/\b(working hours|office hours|business hours|opening hours|open on|timings?|time ?zone|available when|when are you open)\b/, 'office hours monday friday singapore time'],
  [/\b(mid-?sized?|small|medium|sme|smes|startup|start-up|enterprise|company size|size of (our|my) (company|business)|suitable for|right for (us|me|my|our)|fit for)\b/, 'company size suitable mid-sized enterprise use case'],
  [/\b(tech(nology)? stack|technolog(y|ies)|tools|built (on|with)|under the hood|what (ai|models?))\b/, 'technology graph ai knowledge graphs entity resolution machine learning'],
  [/\b(proof of value|pov|pilot|trial|poc|proof of concept)\b/, 'proof of value pov scoping weeks'],
  [CHAT_PRIVACY_Q, 'chat private save messages privacy'],
  [CUSTOMERS_Q, 'customers organisations government tata customer stories'],

  // Platform
  [/\b(sarasw|platform|product|how does (it|contexq) work|architecture)\b/, 'platform sarasw resolve infer explain'],
  [/\b(clean|cleansing|data quality|messy data|dedupe|deduplicat)\b/, 'data cleansing standardise repair'],
  [/\b(entity resolution|matching|match records|golden record|duplicates?|same person|identity)\b/, 'entity resolution match records'],
  [/\b(graph|network|relationships?|connections?|links?|knowledge graph)\b/, 'contextual network knowledge graph relationships'],
  [/\b(score|scores|scoring|rating|risk band|decision pack)\b/, 'composite scores decision packs bands'],
  [/\b(investigat|case|cases|recommend|action|actions|workflow|analyst)\b/, 'investigation recommendations actions'],
  [/\b(security|secure|encrypt|privacy|data residency|on[- ]prem|cloud|deploy|deployment|hosting)\b/, 'security deployment environment data'],
  [/\b(integrat|api|connect to|existing systems?|implementation|onboard|set ?up|how long)\b/, 'implementation integration systems'],

  [/\b(on its own|by itself|automatic(ally)?|autonomous(ly)?|without (a )?human|auto[- ]?(block|act|decide))\b/, 'people decide informs nothing happens automatically review'],
  [/\b(where (is|does) (my|our|the) data|data (live|stored|storage|location|residency)|physically|which country|region)\b/, 'stored country region choose private environment'],
  [/\b(circles?|circular|round[- ]trip|loops?|back to (the )?(start|origin))\b/, 'circular flows return where they began cycle'],
  [/\b(proof|prove|guilty|wrongdoing|mean (it'?s |its )?fraud|accus)\b/, 'not proof clue assess review wrongdoing'],
  [/\b(block|blocks|decline|declines|stop (orders|payments|transactions))\b/, 'does not approve decline block transactions'],

  [/\b(false positives?|false alarms?|fewer alerts|reduce (the )?alerts|cut (the )?alerts|alert volume|how much (can|could|will|would) (you|it) (cut|reduce|save))\b/, 'fewer false alarms alerts gains projections'],
  [/\b(label|labelled|labeled|brand|accuse|treat(ed)? as (a )?(criminal|launderer|fraudster))\b/, 'not proof wrongdoing review'],
  [/\b(collections?|recover(y|ies)|debt|arrears|delinquen)\b/, 'collections recoveries right party'],
  [/\b(pilot|trial|poc|proof of (concept|value)|try it|test it)\b/, 'replay year data bring us one call to action'],

  // Solutions
  [/\b(aml|anti[- ]money|money laundering|laundering|financial crime|sanction|str|sar)\b/, 'anti-money laundering aml financial crime'],
  [/\b(mule|mules|money mule|scam|scams|fraud|fraudulent|card testing)\b/, 'fraud mule scam'],
  [/\b(kyc|kyb|know your customer|due diligence|cdd|edd|onboarding checks?|ubo|beneficial owner|ownership)\b/, 'kyc know your customer due diligence ownership'],
  [/\b(supply chain|supplier|suppliers|vendor|vendors|procurement|sourcing|tier[- ]?[123])\b/, 'supply chain intelligence supplier procurement'],
  [/\b(risk|credit|exposure|early warning|default|portfolio|lending|borrower)\b/, 'risk credit early warning'],
  [/\b(customer intelligence|cross[- ]sell|upsell|growth|relationship manager|rm|wallet share|prospect)\b/, 'customer intelligence growth relationship'],

  // Industries and customers
  [/\b(bank|banks|banking|financial services|fintech|lender)\b/, 'banking finance financial services'],
  [/\b(insurance|insurer|claims?|policyholder|underwrit)\b/, 'insurance claims'],
  [/\b(telco|telecom|telecommunications|mobile operator|sim|subscriber)\b/, 'telecom telco subscriber'],
  [/\b(e-?commerce|retail|marketplace|online store|merchant|seller)\b/, 'ecommerce retail marketplace'],
  [/\b(manufactur|factory|factories|industrial|parts|production)\b/, 'manufacturing supplier'],
  [/\b(government|public sector|ministry|agency|agencies|tax|customs)\b/, 'public sector government'],
  [/\b(case stud(y|ies)|customer stor(y|ies)|who uses|using contexq|references?|tata|any (customers?|clients?)|your (customers?|clients?))\b/, 'customer stories'],

  // Ecosystem
  [/\b(award|awards|won|win|recognition|recognised|prize|finalist|grant)\b/, 'awards recognition'],
  [/\b(partner|partners|partnership|affiliat|member|investor|backed|backer)\b/, 'affiliations partners programmes'],
  [/\b(blog|article|articles|insight|insights|news|press|announcement|media)\b/, 'insights blog press release'],
  [/\b(cookie|cookies|tracking|analytics)\b/, 'cookie policy'],
  [/\b(privacy|personal data|gdpr|pdpa|data protection)\b/, 'privacy policy personal data'],
  [/\b(terms|conditions|legal|liability)\b/, 'terms conditions'],
];

/** Returns the extra search words for a question (empty string if none apply). */
export function expandQuery(question: string): string {
  const q = question.toLowerCase();
  return SYNONYMS.filter(([re]) => re.test(q))
    .map(([, words]) => words)
    .join(' ');
}
