/* Names typed in English letters, written in Hindi. Common names and greetings
   come from a list, because English spelling hides the difference between a short
   and a long "a" (Kamal कमल, Rahul राहुल). Everything else follows spelling rules
   and offers a second choice. Runs in the browser; no name is sent anywhere. */

const LIST = `
aarav आरव aaradhya आराध्या aarohi आरोही aarti आरती aditi अदिति aditya आदित्य advait अद्वैत aisha आयशा aishwarya ऐश्वर्या ajay अजय ajit अजीत akash आकाश akshay अक्षय alka अलका alok आलोक aman अमन amar अमर amit अमित amita अमिता amrita अमृता anand आनंद ananya अनन्या aniket अनिकेत anil अनिल anita अनीता anjali अंजलि ankit अंकित ankita अंकिता ankur अंकुर anmol अनमोल anushka अनुष्का anuj अनुज anupam अनुपम aparna अपर्णा arjun अर्जुन archana अर्चना arnav अर्णव arun अरुण arvind अरविंद asha आशा ashish आशीष ashok अशोक ashwin अश्विन atul अतुल avani अवनि avinash अविनाश ayush आयुष ayushi आयुषी
babita बबीता bharat भारत bharti भारती bhavesh भावेश bhavna भावना bhavya भव्या bhumi भूमि bhumika भूमिका brijesh बृजेश chandan चंदन chetan चेतन chirag चिराग daksh दक्ष darshan दर्शन darshana दर्शना deep दीप deepa दीपा deepak दीपक deepika दीपिका dev देव devansh देवांश devendra देवेंद्र dharmesh धर्मेश dhara धारा dhruv ध्रुव dhruvi ध्रुवी dilip दिलीप dimple डिंपल dinesh दिनेश dipti दीप्ति disha दिशा divya दिव्या divyansh दिव्यांश diya दीया
ekta एकता esha ईशा falguni फाल्गुनी gargi गार्गी garima गरिमा gaurav गौरव gauri गौरी gautam गौतम gayatri गायत्री geeta गीता gita गीता girish गिरीश gopal गोपाल govind गोविंद gunjan गुंजन hardik हार्दिक hari हरि harish हरीश harsh हर्ष harsha हर्षा harshad हर्षद harshil हर्षिल hema हेमा hemant हेमंत hetal हेतल himanshu हिमांशु hiral हीरल hitesh हितेश isha ईशा ishaan ईशान ishan ईशान ishita इशिता
jagdish जगदीश jai जय jay जय janhvi जान्हवी jatin जतिन jaya जया jayesh जयेश jignesh जिग्नेश jigar जिगर jiya जिया jyoti ज्योति kabir कबीर kajal काजल kalpana कल्पना kamal कमल kamla कमला karan करण karishma करिश्मा kartik कार्तिक kaushal कौशल kavita कविता kavya काव्या ketan केतन khushi खुशी khushboo खुशबू kiara कियारा kinjal किंजल kiran किरण kirti कीर्ति komal कोमल krish कृष krisha कृषा krishna कृष्णा kriti कृति krupa कृपा kunal कुणाल kusum कुसुम
lakshmi लक्ष्मी laxmi लक्ष्मी lalit ललित lata लता lokesh लोकेश madhav माधव madhu मधु madhuri माधुरी mahesh महेश mahima महिमा malti मालती mamta ममता manish मनीष manisha मनीषा manoj मनोज mansi मानसी maya माया mayank मयंक mayur मयूर meena मीना meenakshi मीनाक्षी meera मीरा mira मीरा megha मेघा mehul मेहुल milan मिलन mihir मिहिर minal मीनल mohan मोहन mohit मोहित mona मोना mukesh मुकेश myra मायरा
naina नैना naman नमन namrata नम्रता nandini नंदिनी naresh नरेश narendra नरेंद्र navya नव्या neel नील neelam नीलम neha नेहा nidhi निधि nikhil निखिल nikita निकिता nilesh नीलेश nimisha निमिषा nirav नीरव nisha निशा nishant निशांत nitin नितिन nitya नित्या om ओम palak पलक pallavi पल्लवी pankaj पंकज parth पार्थ parul पारुल parvati पार्वती pawan पवन payal पायल piyush पीयूष pooja पूजा puja पूजा poonam पूनम prabha प्रभा prachi प्राची pradeep प्रदीप pragya प्रज्ञा prakash प्रकाश pranav प्रणव pranjal प्रांजल prasad प्रसाद prashant प्रशांत pratik प्रतीक prateek प्रतीक praveen प्रवीण preeti प्रीति priti प्रीति prem प्रेम prerna प्रेरणा priya प्रिया priyanka प्रियंका priyanshi प्रियांशी punit पुनीत
radha राधा radhika राधिका raghav राघव rahul राहुल raj राज raja राजा rajat रजत rajeev राजीव rajiv राजीव rajendra राजेंद्र rajesh राजेश raju राजू rakesh राकेश raksha रक्षा ram राम ramesh रमेश rani रानी ranjit रंजीत rashmi रश्मि ravi रवि reena रीना rekha रेखा renu रेणु reshma रेशमा rhea रिया ria रिया richa ऋचा riddhi रिद्धि rishabh ऋषभ rishi ऋषि rita रीता ritesh रितेश ritu ऋतु ritika रितिका riya रिया rohan रोहन rohini रोहिणी rohit रोहित roshni रोशनी ruchi रुचि rudra रुद्र rupal रूपल rupali रूपाली rutvik ऋत्विक
sachin सचिन sagar सागर sahil साहिल sakshi साक्षी sameer समीर sandeep संदीप sandhya संध्या sangeeta संगीता sanjana संजना sanjay संजय sanjeev संजीव sapna सपना sara सारा sarika सारिका sarita सरिता sarthak सार्थक satish सतीश saurabh सौरभ seema सीमा shah शाह shailesh शैलेश shalini शालिनी shankar शंकर sharad शरद sheela शीला sheetal शीतल shefali शेफाली shikha शिखा shilpa शिल्पा shital शीतल shiv शिव shivam शिवम shivani शिवानी shlok श्लोक shraddha श्रद्धा shreya श्रेया shri श्री shruti श्रुति shubh शुभ shubham शुभम shweta श्वेता shyam श्याम siddharth सिद्धार्थ siddhi सिद्धि simran सिमरन sita सीता smita स्मिता smriti स्मृति sneha स्नेहा sonal सोनल sonali सोनाली sonia सोनिया sonu सोनू sudha सुधा suhani सुहानी sujata सुजाता suman सुमन sumit सुमित sunil सुनील sunita सुनीता suraj सूरज suresh सुरेश sushma सुषमा swati स्वाति
tanvi तन्वी tanya तान्या tara तारा tarun तरुण tejas तेजस trisha तृषा tulsi तुलसी tushar तुषार uday उदय uma उमा umesh उमेश urvashi उर्वशी usha उषा vaibhav वैभव vaishali वैशाली vaishnavi वैष्णवी vandana वंदना vansh वंश varsha वर्षा varun वरुण ved वेद veena वीणा vidhi विधि vidya विद्या vihaan विहान vijay विजय vikas विकास vikram विक्रम vimal विमल vinay विनय vineet विनीत vinod विनोद vipul विपुल viraj विराज virat विराट vishal विशाल vishnu विष्णु vivaan विवान vivek विवेक yash यश yashvi यश्वी yogesh योगेश yogita योगिता yuvraj युवराज zara ज़ारा zoya ज़ोया
mahendra महेंद्र jitendra जितेंद्र surendra सुरेंद्र virendra वीरेंद्र ravindra रवींद्र upendra उपेंद्र bhupendra भूपेंद्र hitendra हितेंद्र yogendra योगेंद्र chandra चंद्र
bhargav भार्गव bhavin भाविन bina बीना charmi चार्मी chintan चिंतन dhaval धवल dharmendra धर्मेंद्र drashti दृष्टि foram फोरम heer हीर hina हिना jaimin जैमिन jaydeep जयदीप jhanvi जान्हवी jinal जीनल juhi जूही kalpesh कल्पेश kamlesh कमलेश kashvi काश्वी kishan किशन komal कोमल kruti कृति krunal कृणाल mitali मिताली meet मीत mital मित्तल naresh नरेश nilay निलय nirali निराली nirmal निर्मल nisarg निसर्ग nutan नूतन paresh परेश pooja पूजा pratiksha प्रतीक्षा purvi पूर्वी rushabh ऋषभ rutuja ऋतुजा rutvi ऋत्वी samarth समर्थ shaan शान smit स्मित tanmay तन्मय tanay तनय trupti तृप्ति urmila उर्मिला urvi उर्वी utkarsh उत्कर्ष vaidehi वैदेही vatsal वत्सल vrunda वृंदा zeel ज़ील
sharma शर्मा verma वर्मा patel पटेल singh सिंह gupta गुप्ता mehta मेहता joshi जोशी desai देसाई dave दवे trivedi त्रिवेदी pandya पंड्या parmar परमार solanki सोलंकी chauhan चौहान yadav यादव kumar कुमार kumari कुमारी jain जैन agarwal अग्रवाल mishra मिश्रा tiwari तिवारी pandey पांडे thakkar ठक्कर rathod राठौड़ reddy रेड्डी nair नायर rao राव khan ख़ान kapoor कपूर malhotra मल्होत्रा chopra चोपड़ा
flybit फ्लाईबिट happy शुभ diwali दिवाली deepavali दीपावली deepawali दीपावली holi होली navratri नवरात्रि dussehra दशहरा eid ईद ganesh गणेश ganpati गणपति ganapati गणपति chaturthi चतुर्थी janmashtami जन्माष्टमी utsav उत्सव garba गरबा mata माता mataji माताजी maa माँ shree श्री hanuman हनुमान mahadev महादेव shivratri शिवरात्रि navami नवमी new नया year साल love प्यार welcome स्वागत wedding विवाह birthday जन्मदिन india भारत bapa बापा morya मोरया swagat स्वागत shaadi शादी mubarak मुबारक your आपका brand ब्रांड and और weds संग
`;

const PHRASES: [RegExp, string][] = [
  [/^(will you )?marry me\s*\??$/, 'शादी करोगे?'],
  [/^i love you\s*!?$/, 'आई लव यू'],
  [/^happy birthday\s*!?$/, 'जन्मदिन मुबारक'],
  [/^happy new year\s*!?$/, 'नया साल मुबारक'],
  [/^happy anniversary\s*!?$/, 'सालगिरह मुबारक'],
  [/^just married\s*!?$/, 'नवविवाहित'],
  [/^good luck\s*!?$/, 'शुभकामनाएँ'],
];

const WORDS = new Map<string, string>();
{
  const w = LIST.trim().split(/\s+/);
  for (let i = 0; i < w.length; i += 2) WORDS.set(w[i], w[i + 1]);
}

const CONS: [string, string][] = [
  ['ksh', 'क्ष'], ['chh', 'छ'], ['dny', 'ज्ञ'],
  ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'], ['ck', 'क'],
  ['k', 'क'], ['g', 'ग'], ['j', 'ज'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'],
  ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['f', 'फ'], ['z', 'ज़'], ['q', 'क'], ['x', 'क्स'], ['c', 'क'],
];
// [English, at the start of a word or after a vowel, after a consonant]
const VOWELS: [string, string, string][] = [
  ['aa', 'आ', 'ा'], ['ee', 'ई', 'ी'], ['ii', 'ई', 'ी'], ['oo', 'ऊ', 'ू'], ['uu', 'ऊ', 'ू'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'], ['ou', 'औ', 'ौ'],
  ['a', 'अ', ''], ['i', 'इ', 'ि'], ['u', 'उ', 'ु'], ['e', 'ए', 'े'], ['o', 'ओ', 'ो'],
];
type Part = { v: boolean; en: string; a: string; b: string };

function split(word: string): Part[] {
  const out: Part[] = [];
  for (let i = 0; i < word.length; ) {
    const v = VOWELS.find(([e]) => word.startsWith(e, i));
    const c = v ? undefined : CONS.find(([e]) => word.startsWith(e, i));
    if (v) out.push({ v: true, en: v[0], a: v[1], b: v[2] });
    else if (c) out.push({ v: false, en: c[0], a: c[1], b: c[1] });
    i += (v ?? c)?.[0].length ?? 1;
  }
  return out;
}

/** Writes one word by the rules. English does not show vowel length, so the caller
    decides it for the first plain "a" and the first "i" or "u". */
function spell(word: string, long: boolean, longI = false): string {
  const p = split(word);
  let s = '';
  let decided = false;
  let decidedI = false;
  p.forEach((q, i) => {
    const prev = p[i - 1], next = p[i + 1], last = i === p.length - 1;
    if (q.v) {
      let [a, b] = [q.a, q.b];
      if (q.en === 'a') {
        if (last && /(?:[ei]n|chan)dra$/.test(word)) { /* Jitendra जितेंद्र: the last a is silent */ }
        else if (last && i > 0) { a = 'आ'; b = 'ा'; }
        else if (!decided) { decided = true; if (long) { a = 'आ'; b = 'ा'; } }
      }
      if (last && q.en === 'i') { a = 'ई'; b = 'ी'; }
      if (last && q.en === 'u' && i > 1) { a = 'ऊ'; b = 'ू'; }
      if (!last && !decidedI && (q.en === 'i' || q.en === 'u') && !p[i + 1]?.v) {
        decidedI = true;
        if (longI) [a, b] = q.en === 'i' ? ['ई', 'ी'] : ['ऊ', 'ू'];
      }
      // "-ish" at the end is long: Manish मनीष
      if (q.en === 'i' && i === p.length - 2 && p[i + 1].en === 'sh') { a = 'ई'; b = 'ी'; }
      // "ia" sounds like "iya"
      if (prev?.v && /^(i|ee)$/.test(prev.en) && q.en.startsWith('a')) s += 'या';
      else s += prev && !prev.v ? b : a;
      return;
    }
    // n and m before some consonants are written as a dot above
    if (prev?.v && next && !next.v && ((q.en === 'n' && /^(k|kh|g|gh|ch|j|t|th|d|dh|s|sh)$/.test(next.en)) || (q.en === 'm' && /^(p|b|bh|ph)$/.test(next.en)))) { s += 'ं'; return; }
    // after r, and in -ran / -run, n is the hard one: Aparna अपर्णा, Karan करण
    s += q.en === 'n' && (prev?.en === 'r' || (last && prev?.v && p[i - 2]?.en === 'r')) ? 'ण' : q.a;
    // joined letters: at the start, after r, doubled, and before y, r, v; elsewhere Hindi keeps them apart (ममता)
    if (next && !next.v && (i === 0 || q.en === 'r' || q.en === next.en || /^(y|r|v|w)$/.test(next.en) || (q.en === 's' && /^[tkm]/.test(next.en)))) s += '्';
  });
  return s;
}

const isEnglish = (s: string) => /^[a-z]+$/i.test(s);

/** Whether the first "a" of an unknown word is more likely long: Rahul, Rajesh; but Kamal, Naman. */
const likelyLong = (w: string) => /^(?:[bcdgjkpst]h|[^aeiou])a(?:[bcdgjkpst]h|[^aeiou])[eiou]/.test(w);

/** The Hindi spelling, best guess first. More than one only when English spelling cannot tell. */
export function toHindi(text: string): string[] {
  const t = text.trim().toLowerCase().replace(/\s+/g, ' ');
  const phrase = PHRASES.find(([re]) => re.test(t));
  if (phrase) return [phrase[1]];
  const make = (flipA: boolean, longI: boolean) =>
    text.trim().replace(/[a-z]+/gi, (word) => {
      const w = word.toLowerCase();
      const known = WORDS.get(w);
      if (known) return known;
      if (w.length === 1) return LETTER[w] ?? w;
      // Rekhaben, Rameshbhai: the name, then the ending
      const end = w.match(/^(.{3,})(ben|bhai|kumar|lal|devi|ji)$/);
      const [stem, tail] = end ? [end[1], ENDINGS[end[2]]] : [w, ''];
      return (WORDS.get(stem) ?? spell(stem, likelyLong(stem) !== flipA, longI)) + tail;
    });
  return [...new Set([make(false, false), make(true, false), make(false, true), make(true, true)])];
}

const ENDINGS: Record<string, string> = { ben: 'बेन', bhai: 'भाई', kumar: 'कुमार', lal: 'लाल', devi: 'देवी', ji: 'जी' };

/** Initials are read out: S and M are एस and एम. */
const LETTER: Record<string, string> = Object.fromEntries(
  'a ए b बी c सी d डी e ई f एफ g जी h एच i आई j जे k के l एल m एम n एन o ओ p पी q क्यू r आर s एस t टी u यू v वी w डब्ल्यू x एक्स y वाई z ज़ेड'.split(' ').reduce<[string, string][]>((a, x, i, all) => (i % 2 ? a : [...a, [x, all[i + 1]]]), []),
);

export const hasEnglish = (s: string) => s.split(/\s+/).some((w) => isEnglish(w.replace(/[^\p{L}]/gu, '')));

/** For checking the rules against the list. */
export const RULE_CHECK = { WORDS, spell, likelyLong };
