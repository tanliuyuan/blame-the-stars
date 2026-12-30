// The back of each card: a specific explanation for this exact excuse (this planet pair, this sign...).
// Accuracy beats jokes (see AGENTS.md). Keys use the planet order in excuses.js PLANETS.
import { deg } from './excuses.js'; // circular, but only used once details() runs

export const PLANET = {
  Sun: 'In astrology the Sun is you at your core: identity, vitality, willpower and pride. It also stands for whoever is in charge, from your father to your boss. It rules Leo.',
  Moon: 'The Moon rules feelings, moods, instincts and habits, plus home, family and your mother. It moves faster than anything else in the sky, so astrologers use it to read the mood of the day. It rules Cancer.',
  Mercury: 'Named for the messenger of the gods, Mercury runs the mind: thinking, talking, writing, deals, short trips and paperwork. Modern astrologers hand it your phone and laptop too. It rules Gemini and Virgo.',
  Venus: 'Venus is love, attraction, beauty, pleasure and money. Traditional astrology calls her the "lesser benefic", one of the two planets that bring good things. She rules Taurus and Libra.',
  Mars: 'Mars is drive, courage, desire and anger: the planet of fights, fevers, cuts and burns. Traditional astrology calls him the "lesser malefic". He rules Aries and, traditionally, Scorpio.',
  Jupiter: 'Jupiter is growth, luck, generosity, optimism, faith, law and higher learning: the "greater benefic" of traditional astrology. His weakness is excess. He rules Sagittarius and, traditionally, Pisces.',
  Saturn: 'Saturn is time, limits, duty, discipline, fear, delay and loss: the "greater malefic" of traditional astrology. Whatever Saturn touches gets slower, colder and heavier. He rules Capricorn and, traditionally, Aquarius.',
  Uranus: 'Uranus wasn\'t discovered until 1781, so its meanings all come from modern astrologers: sudden change, shocks, rebellion, freedom, inventions and technology. It\'s the planet of "nobody saw that coming". Modern ruler of Aquarius.',
  Neptune: 'Discovered in 1846, Neptune means (to modern astrologers) dreams, imagination, spirituality, illusion, confusion, deception and escapism. Wherever Neptune goes, things get foggy. Modern ruler of Pisces.',
  Pluto: 'Discovered in 1930, Pluto means (to modern astrologers) power, control, obsession, secrets, and destruction followed by rebirth. Astronomers demoted it to a dwarf planet in 2006. Astrologers did not. Modern ruler of Scorpio.',
};

// What the kind of event is, for the kinds that cover many different planets.
const KIND = {
  square: ['What a square is', 'Two planets 90° apart. Ptolemy was already calling that "disharmonious" in the 2nd century, and traditional astrologers counted it as an aspect of enmity. Modern ones call it friction: two planets with conflicting agendas are elbowing each other, and you happen to be standing between them.'],
  opposition: ['What an opposition is', 'Two planets glaring at each other from opposite sides of the sky, 180° apart. Traditional astrologers counted it as the most hostile aspect of all. Modern ones describe a standoff, often acted out with other people: a tug-of-war with you, unfortunately, as the rope.'],
  conjunction: ['What a malefic conjunction is', 'Two planets in the same spot, at least one of them Mars (the "lesser malefic") or Saturn (the "greater malefic"), the official troublemakers of traditional astrology. A planet this close to one is called "afflicted". It has fallen in with the wrong crowd.'],
  detriment: ['What "detriment" means', 'A planet in the sign opposite the one it rules is in "detriment": stuck in the wrong office, with the wrong tools, in a bad mood. Expect it to phone it in.'],
  fall: ['What "fall" means', 'A planet in the sign opposite its exaltation is in its "fall". Astrologically speaking, it has hit rock bottom and is in no shape to help you.'],
};

// Square or opposition between the pair. Sun–Mercury, Sun–Venus and Mercury–Venus are missing on purpose: those
// planets never get that far apart in our sky. Neptune–Pluto is missing because they've sat in a sextile since the 1940s.
export const PAIR = {
  'Sun-Mars': 'Your will runs straight into Mars\'s anger and drive. Astrologers read it as impatience, ego clashes, picking fights, burnout and accident-prone haste. Everyone is a little too ready to prove a point.',
  'Sun-Jupiter': 'Jupiter inflates whatever it touches, and here it inflates the ego. Astrologers read it as overconfidence, overpromising, overspending and overeating. A benefic in a hard aspect won\'t hurt you. It just lets you hurt yourself.',
  'Sun-Saturn': 'Saturn squeezes the Sun, so vitality meets restriction. Astrologers read it as low energy, self-doubt, feeling blocked or unappreciated, and clashes with bosses and authority.',
  'Sun-Uranus': 'Uranus jolts your sense of self and your plans. Astrologers read it as sudden disruptions, restlessness, rebellion, and changes forced on you instead of chosen.',
  'Sun-Neptune': 'Neptune fogs up the Sun. Astrologers read it as low energy, confusion about what you actually want, wishful thinking, and being fooled by others or by yourself.',
  'Sun-Pluto': 'Pluto turns the ego into a battleground. Astrologers read it as power struggles, control issues, obsession, and run-ins with people who want power over you.',
  'Mercury-Mars': 'Mars puts an edge on Mercury\'s words. Astrologers read it as sharp tongues, arguments, rash decisions and angry messages sent too fast. Road rage gets filed here too.',
  'Mercury-Jupiter': 'Jupiter blows Mercury\'s thinking out of proportion. Astrologers read it as exaggeration, overcommitting, and missing the details while chasing the big picture.',
  'Mercury-Saturn': 'Saturn slows and chills Mercury. Astrologers read it as pessimistic thinking, harsh criticism, stalled conversations, communication delays and paperwork that drags on forever.',
  'Mercury-Uranus': 'Uranus electrifies Mercury. Astrologers read it as scattered thoughts, nervous tension, blurting things out, abrupt news and tech glitches.',
  'Mercury-Neptune': 'Neptune muddies Mercury\'s clear thinking. Astrologers read it as confusion, forgetfulness, misunderstandings and misinformation, from little white lies to outright scams.',
  'Mercury-Pluto': 'Pluto drags Mercury into the deep end. Astrologers read it as obsessive thoughts, prying, manipulative talk, and arguments that someone absolutely has to win.',
  'Venus-Mars': 'Mythology\'s favorite couple, at odds. Venus wants harmony and Mars wants to conquer, so astrologers read it as romantic friction, jealousy, flirting that turns into fighting, and desire out of sync with affection.',
  'Venus-Jupiter': 'Two benefics, too much of a good thing. Astrologers read it as overindulgence, overspending, laziness, and loving the idea of someone more than the actual person.',
  'Venus-Saturn': 'Saturn puts Venus on ice. Astrologers read it as loneliness, feeling unloved or rejected, cold relationships and tight money.',
  'Venus-Uranus': 'Uranus shakes up Venus. Astrologers read it as sudden attractions and sudden breakups, needing space in love, and impulse purchases.',
  'Venus-Neptune': 'Neptune hands Venus rose-colored glasses. Astrologers read it as idealizing someone, romantic disillusionment, and being deceived in love or money.',
  'Venus-Pluto': 'Pluto turns Venus obsessive. Astrologers read it as jealousy, possessiveness, and power games over love or money.',
  'Mars-Jupiter': 'Jupiter amplifies Mars. Astrologers read it as overreach, recklessness, taking on far too much, and the kind of righteous anger that is sure it is right.',
  'Mars-Saturn': 'The two malefics, at war. Mars wants to go and Saturn says stop, so astrologers read it as frustration, wasted effort and bottled-up anger. Traditional astrologers also linked Mars–Saturn trouble to accidents and injuries.',
  'Mars-Uranus': 'Uranus makes Mars explosive. Astrologers read it as sudden anger, impulsive risks, and their favorite warning of all: accidents.',
  'Mars-Neptune': 'Neptune dissolves Mars\'s drive. Astrologers read it as low energy, misdirected effort, passive aggression and acting on bad information.',
  'Mars-Pluto': 'Pluto supercharges Mars. Astrologers read it as power struggles, rage, ruthlessness, and conflicts that escalate far past the point of sense.',
  'Jupiter-Saturn': 'Growth meets limits: Jupiter expands, Saturn contracts. Astrologers read it as plans stalling, optimism colliding with reality, and strain in money, work or the wider world.',
  'Jupiter-Uranus': 'Jupiter amplifies Uranus. Astrologers read it as restlessness, sudden leaps for freedom, overreaching on a whim, and wild swings, including in the markets.',
  'Jupiter-Neptune': 'Jupiter inflates Neptune\'s dreams. Astrologers read it as wishful thinking, misplaced faith, bubbles and scams: anything too good to be true.',
  'Jupiter-Pluto': 'Jupiter amplifies Pluto\'s hunger for power. Astrologers read it as ruthless ambition, grabs for wealth and control, and clashes with powerful people.',
  'Saturn-Uranus': 'The old order against the new: Saturn\'s rules versus Uranus\'s rebellion. Astrologers read it as tension between security and freedom, and structures that crack suddenly under pressure.',
  'Saturn-Neptune': 'Hard reality against beautiful illusion. Astrologers read it as disillusionment, anxiety, confusion about what is real, and dreams dissolving on contact with facts.',
  'Saturn-Pluto': 'Two heavy hitters, both about control. Astrologers read it as hardship, grim power struggles, and pressure on institutions and structures.',
  'Uranus-Neptune': 'A slow, generational aspect that comes and goes for years. Astrologers read it as sudden upheaval clashing with collective ideals and illusions.',
  'Uranus-Pluto': 'A slow, generational aspect that comes and goes for years. Astrologers tie it to eras of upheaval and revolt: the conjunction of the mid-1960s and the squares of 2012–2015.',
};

// Conjunctions with a malefic: the malefic damages what the other planet stands for.
export const CONJ = {
  'Sun-Mars': 'Mars fuses its heat with the Sun: anger, impatience, ego fights and burnout. Bonus problem: a planet this close to the Sun is "combust" (burned up) in traditional astrology, so even Mars isn\'t at his best.',
  'Mercury-Mars': 'Mars sets Mercury\'s words on fire. Astrologers read it as a sharp tongue, heated arguments, hasty decisions, and thinking fast but not well.',
  'Venus-Mars': 'Venus is said to soften Mars, but she pays for it: love turns heated, impulsive and quarrelsome, and attraction comes with jealousy and fights.',
  'Mars-Jupiter': 'Traditionally a malefic damages whatever a benefic stands for, so Jupiter\'s luck and good judgment pick up Mars\'s haste: rash bets, overconfidence, and fights over beliefs or legal matters. Jupiter is said to calm Mars down in return, so this is one of the gentler versions.',
  'Mars-Saturn': 'Both malefics in one spot: Mars\'s heat trapped under Saturn\'s cold. Astrologers read it as stop-start effort, simmering frustration and suppressed anger. Traditional astrologers saw it as one of the most dangerous combinations, linked with accidents, injuries and hardship.',
  'Mars-Uranus': 'Mars and Uranus together are pure volatility. Astrologers read it as sudden outbursts, reckless risks, breakaways and accidents.',
  'Mars-Neptune': 'Mars\'s drive dissolves in Neptune\'s fog. Astrologers read it as weakened motivation, confusion about what to fight for, misdirected effort and passive aggression.',
  'Mars-Pluto': 'Mars and Pluto together are raw power. Astrologers read it as intensity, rage, power struggles and conflicts that go nuclear.',
  'Sun-Saturn': 'Saturn sits on the Sun, so vitality, confidence and recognition get rationed. Astrologers read it as tiredness, self-doubt and trouble with authority. Saturn is also "combust" this close to the Sun, which doesn\'t improve his mood.',
  'Mercury-Saturn': 'Saturn weighs on the mind. Astrologers read it as slow, pessimistic thinking, delays in communication, criticism and heavy conversations.',
  'Venus-Saturn': 'Saturn puts Venus on a strict budget. Astrologers read it as loneliness, rejection, cold or duty-bound relationships, and tight money.',
  'Jupiter-Saturn': 'The "great conjunction", which comes around about every 20 years. Medieval astrologers used it to mark the turning points of history. Saturn restricts Jupiter\'s growth, so plans and optimism run into hard limits.',
  'Saturn-Uranus': 'Saturn\'s rules meet Uranus\'s revolution in the same spot. Astrologers read it as clashes between tradition and change, and old structures cracking suddenly.',
  'Saturn-Neptune': 'Saturn\'s hard reality fuses with Neptune\'s dreams. Astrologers read it as disillusionment, anxiety and confusion about what is real, as ideals meet hard facts.',
  'Saturn-Pluto': 'Two planets of control and hardship in one spot. Astrologers read it as grim, heavy times and power struggles over institutions. Many pointed to the conjunction of January 2020 once that year got going.',
};

// Detriment: opposite the sign a planet rules. Fall: opposite the sign it is exalted in.
export const DEBILITY = {
  'detriment:Sun:Aquarius': 'The Sun rules Leo, the sign of the spotlight. Aquarius is its opposite: the group, the collective, everybody equal. The Sun\'s pride and individuality get lost in the crowd.',
  'detriment:Moon:Capricorn': 'The Moon rules Cancer, the sign of home and feelings. Capricorn is its opposite: cold, practical, ruled by Saturn. Emotions get rationed, nurturing turns businesslike, and loneliness creeps in.',
  'detriment:Mercury:Sagittarius': 'Mercury rules Gemini, the sign of facts and details. Sagittarius is its opposite: big-picture and preachy. Mercury gets tactless, careless with facts, and overconfident in what it thinks it knows.',
  'detriment:Mercury:Pisces': 'Mercury rules Virgo, the sign of analysis and precision. Pisces is its opposite: dreamy, intuitive, boundless. Logic dissolves into fog, and details go missing.',
  'fall:Mercury:Pisces': 'Mercury is also exalted in Virgo, so Pisces is its fall as well as its detriment: the only planet that gets debilitated twice over by the same sign. Clear thinking has truly left the building.',
  'detriment:Venus:Aries': 'Venus rules Libra, the sign of partnership and grace. Aries is its opposite, ruled by Mars: impatient and self-first. Love turns impulsive, selfish and quick to move on.',
  'detriment:Venus:Scorpio': 'Venus rules Taurus, the sign of simple pleasures. Scorpio is its opposite, traditionally ruled by Mars: intense and secretive. Love turns jealous, possessive and all-or-nothing.',
  'fall:Venus:Virgo': 'Venus is exalted in Pisces, the sign of unconditional love. Virgo is its opposite: critical and exacting. Love turns nitpicky, and romance gets treated like a performance review.',
  'detriment:Mars:Taurus': 'Mars rules Scorpio, the sign of intensity. Taurus is its opposite, ruled by Venus: slow, comfortable, immovable. Drive turns sluggish and stubborn, and anger smolders instead of flaring.',
  'detriment:Mars:Libra': 'Mars rules Aries, the sign of charging ahead. Libra is its opposite, ruled by Venus: diplomatic and eager to please. Mars can\'t pick a fight or a direction, so astrologers read it as indecision and passive aggression.',
  'fall:Mars:Cancer': 'Mars is exalted in Capricorn, the sign of disciplined ambition. Cancer is its opposite: emotional, defensive, homebound. Mars\'s energy turns into moodiness, defensiveness and friction at home.',
  'detriment:Jupiter:Gemini': 'Jupiter rules Sagittarius, the sign of wisdom and the big picture. Gemini is its opposite: curious, scattered, collecting facts. Jupiter\'s growth spreads too thin across too many things at once.',
  'detriment:Jupiter:Virgo': 'Jupiter traditionally rules Pisces, the sign of boundless faith. Virgo is its opposite: careful and critical. Jupiter\'s generosity and optimism shrink into worry and nitpicking.',
  'fall:Jupiter:Capricorn': 'Jupiter is exalted in Cancer, the sign of caring and protection. Capricorn is its opposite, ruled by Saturn. Growth slows down, luck has to be earned, and faith turns into pure ambition.',
  'detriment:Saturn:Cancer': 'Saturn rules Capricorn, the sign of public duty and achievement. Cancer is its opposite: home, family and feelings. Saturn\'s cold discipline lands on your emotional life, so astrologers read it as insecurity, family burdens and a chilly home.',
  'detriment:Saturn:Leo': 'Saturn traditionally rules Aquarius, the sign of the group. Leo is its opposite: the spotlight, play and pride. Saturn restricts joy and self-expression, so fun turns rigid. Astrologers also read it as craving recognition while being too proud to ask for it.',
  'fall:Saturn:Aries': 'Saturn is exalted in Libra, the sign of balance and fair rules. Aries is its opposite, ruled by Mars: impulsive, impatient, act-first. Saturn\'s patience and structure clash with Aries\'s rush, so astrologers read it as blocked impulses, forced patience and authority wielded clumsily or harshly.',
  'fall:Sun:Libra': 'The Sun is exalted in Aries, where it sits at the spring equinox as days grow longer in the Northern Hemisphere. In Libra the days are shrinking, and the Sun of independence has to wait for everybody else\'s approval.',
  'fall:Moon:Scorpio': 'The Moon is exalted in Taurus, the sign of calm and comfort. Scorpio is its opposite, traditionally ruled by Mars: intense and secretive. Feelings turn brooding, jealous and stormy.',
};

// The front of each card: what it supposedly does to your life, in words nobody needs astrology to understand.
// Each line only restates what the longer text for the same key (PAIR, CONJ, DEBILITY, RETRO...) says astrologers claim.
export const LIFE = {
  'retrograde:Mercury': 'Your texts get misread, your trip gets delayed and your paperwork gets lost. Triple-check anything you sign.',
  'shadow:Mercury': 'Your emails, travel plans and gadgets are acting up. It\'s not Mercury retrograde, just the warm-up or the hangover.',
  'retrograde:Venus': 'Your love life is f-ed up, your ex is about to text, and that new haircut is a mistake.',
  'retrograde:Mars': 'You can\'t get anything done, and it\'s making you furious. Don\'t pick a fight or start a big project.',
  'retrograde:Saturn': 'That thing you\'ve been putting off is back. Old duties catch up with you, and your long-term goals crawl.',
  'full-moon': 'Everyone\'s emotions are turned up too high, including yours. Whatever has been simmering is about to boil over.',
  eclipse: 'For thousands of years this meant bad news for whoever\'s in charge. If that\'s your boss, grab popcorn. If that\'s you, sorry.',
  'eclipse-season': 'Your job, your relationship, your big plan: something could end or change without much warning.',
  voc: 'Whatever you start right now will probably go nowhere. Save the job application, the first date and the big purchase for later.',
  'rahu-kalam': 'Wrong time to begin anything that matters. Don\'t set off on a trip, close a deal or buy something big until it\'s over.',

  // Two planets. One line covers the square, the opposition and the conjunction, so it can only say what fits all three.
  'Sun-Mars': 'You\'re picking fights to prove a point, and you\'re about to burn yourself out doing it.',
  'Sun-Jupiter': 'You\'re promising too much, spending too much and eating too much, all with total confidence.',
  'Sun-Saturn': 'You\'re exhausted, you\'re doubting yourself, and nobody appreciates you. If your boss is on your case, that\'s this too.',
  'Sun-Uranus': 'Your plans just got blown up, and nobody asked you first.',
  'Sun-Neptune': 'You\'re tired, you don\'t know what you want, and someone may be fooling you. Possibly you.',
  'Sun-Pluto': 'Someone is trying to control you, or you\'re trying to control them. Either way, it\'s a power struggle.',
  'Mercury-Mars': 'You\'re about to send an angry text you\'ll regret. Stay out of arguments, and go easy in traffic.',
  'Mercury-Jupiter': 'You\'re promising too much, exaggerating everything and missing the fine print.',
  'Mercury-Saturn': 'Nobody is writing you back, everything sounds like criticism, and your brain keeps picking the worst-case scenario.',
  'Mercury-Uranus': 'Your brain has 40 tabs open, your tech is acting up, and you\'re about to blurt out the wrong thing.',
  'Mercury-Neptune': 'You\'re forgetting things, getting your wires crossed and falling for nonsense. Watch out for scams.',
  'Mercury-Pluto': 'You can\'t stop thinking about it, and you can\'t let the argument go until you win.',
  'Venus-Mars': 'Everything is running too hot: the flirting, the jealousy, and the argument you\'re about to have.',
  'Venus-Jupiter': 'You\'re overspending, overindulging and falling for the idea of someone instead of the actual person.',
  'Venus-Saturn': 'Your relationship has gone cold, you feel unloved, and money is tight. Sorry. That\'s a lot at once.',
  'Venus-Uranus': 'Sudden crush, sudden breakup or sudden shopping spree. Your heart and your wallet are both unstable.',
  'Venus-Neptune': 'You\'re ignoring the red flags. The person, or the deal, isn\'t what you think it is.',
  'Venus-Pluto': 'Jealousy is running your relationship. Someone is keeping score, and someone is checking someone\'s phone.',
  'Mars-Jupiter': 'You\'ve taken on way too much, and you\'re completely sure you\'re right. That\'s the problem.',
  'Mars-Saturn': 'You\'re flooring it with the brakes on, and it\'s making you quietly furious. Be careful out there.',
  'Mars-Uranus': 'Your temper is on a hair trigger and you\'re taking dumb risks. Slow down before something gets broken.',
  'Mars-Neptune': 'You can\'t find your motivation, you\'re not sure what you\'re even fighting for, and you\'re being passive-aggressive about it.',
  'Mars-Pluto': 'A small disagreement is about to turn into a war. Someone has to back down, and nobody wants to.',
  'Jupiter-Saturn': 'Your big career and money plans just met a reality check. You want to grow, and there are no shortcuts.',
  'Jupiter-Uranus': 'You want to drop everything and run off. Sleep on it before you quit your job or bet your savings.',
  'Jupiter-Neptune': 'If it sounds too good to be true, it is. Keep your money away from sure things.',
  'Jupiter-Pluto': 'Someone powerful wants more power, and you\'re in their way. Or the greedy one is you.',
  'Saturn-Uranus': 'You want security and you want out. Something at work or at home feels too tight, and you\'re itching to break it.',
  'Saturn-Neptune': 'The dream is meeting the facts, and the facts are winning. You\'re anxious, let down and unsure what\'s real.',
  'Saturn-Pluto': 'Life feels heavy, and the people and institutions with power over you are squeezing harder.',
  'Uranus-Neptune': 'This one is bigger than you. It comes and goes for years, and it\'s why everyone\'s ideals keep getting upended.',
  'Uranus-Pluto': 'This one is bigger than you. It comes and goes for years, and it\'s why the whole world feels like it\'s in revolt.',

  'detriment:Sun:Aquarius': 'You feel invisible. You\'re one more face in the group chat, and nobody is noticing how special you are.',
  'detriment:Moon:Capricorn': 'You\'re lonely, and you\'re handling your feelings like a to-do list. Nobody\'s handing out hugs today.',
  'detriment:Mercury:Sagittarius': 'You\'re being blunt, you\'re skipping the details, and you\'re not as right as you think you are.',
  'detriment:Mercury:Pisces': 'Your brain is mush. You\'ll lose the details, and probably your keys.',
  'fall:Mercury:Pisces': 'You can\'t think straight. Let someone else do the math and read the contract.',
  'detriment:Venus:Aries': 'Your love life is moving too fast. Someone is being selfish, and someone is already halfway out the door.',
  'detriment:Venus:Scorpio': 'Your relationship has a jealousy problem. It\'s all or nothing, and somebody is keeping secrets.',
  'fall:Venus:Virgo': 'You\'re nitpicking your partner, or they\'re nitpicking you. Nobody feels loved after a list of notes.',
  'detriment:Mars:Taurus': 'You\'re stuck on the couch, you won\'t budge, and you\'re still mad about that thing from last week.',
  'detriment:Mars:Libra': 'You can\'t make a decision, and you\'re saying "it\'s fine" when it very much isn\'t.',
  'fall:Mars:Cancer': 'You\'re moody and defensive, and one small comment at home is about to get a very big reaction.',
  'detriment:Jupiter:Gemini': 'You\'ve started ten things and finished none of them.',
  'detriment:Jupiter:Virgo': 'You\'re worrying about tiny problems and missing the good stuff right in front of you.',
  'fall:Jupiter:Capricorn': 'Luck is on a budget. Growth is slow, and you\'ll have to earn every bit of it.',
  'detriment:Saturn:Cancer': 'Home doesn\'t feel cozy. Family duties are piling up, and you\'re feeling insecure.',
  'detriment:Saturn:Leo': 'Fun has turned into work. You want applause, you\'re too proud to ask for it, and nobody\'s clapping.',
  'fall:Saturn:Aries': 'You want it now, and the answer is "not yet". Meanwhile, someone in charge is throwing their weight around.',
  'fall:Sun:Libra': 'You can\'t do anything without checking what everyone else thinks first. Being yourself will have to wait for the group vote.',
  'fall:Moon:Scorpio': 'You\'re brooding, you\'re jealous, and you\'re reading way too much into that one text.',
};

export const life = (e) => LIFE[e.a ? `${e.a}-${e.b}` : e.sign && e.planet ? `${e.id}:${e.planet}:${e.sign}` : e.id];

const RETRO = {
  Mercury: 'Mercury turns retrograde about three times a year, for about three weeks each time, as it laps Earth on its inside track. It isn\'t really moving backward. It\'s moonwalking: it only looks that way from here. Traditional astrologers already counted a retrograde planet as weakened, and since Mercury runs messages, contracts and travel, those are what break. That reply-all? Mercury. The delayed flight? Mercury. The printer? Honestly, also Mercury. The standard advice: back up your files, reread before you hit send, and don\'t sign anything you haven\'t checked three times.',
  Venus: 'Venus turns retrograde only about every 19 months, for about six weeks, as she passes between Earth and the Sun. Since she runs love, beauty and money, astrologers blame her for relationships going sideways, haircuts you will spend months growing out, and exes texting "hey stranger". They advise against starting relationships, getting married, making big purchases or changing your look. Exes, unfortunately, don\'t read the ephemeris.',
  Mars: 'Mars turns retrograde about every two years, for two to two and a half months, as Earth overtakes it. That\'s also when Mars is closest and brightest, glowing red all night. Since Mars is drive and aggression, astrologers say effort stalls and anger either turns inward or erupts, and you stub the same toe twice. The usual advice is to avoid starting fights, big projects or elective surgery.',
  Saturn: 'Saturn is retrograde for about four and a half months of every year, as Earth overtakes it. Think of him as the cosmic strict principal: astrologers say old duties and unfinished business march out of detention and back into your life for review, and progress on long-term goals slows down.',
};

const ECLIPSE = {
  solar: 'In a solar eclipse the new Moon slides in front of the Sun, and day turns to dusk or even night. The Sun stands for rulers, so ancient Chinese court astronomers read solar eclipses as a warning to the emperor. In Hindu tradition, many people still avoid eating, cooking or going outside during one.',
  lunar: 'In a lunar eclipse Earth\'s shadow falls across the full Moon, sometimes turning it red. Assyrian kings took them so seriously that they put a substitute king on the throne to absorb the bad omen, then took their crown back once the danger passed. The substitute did not get to enjoy retirement.',
};
const ECLIPSE_KIND = {
  total: 'This one is total, the most dramatic kind.',
  annular: 'This one is annular: the Moon is too far away to cover the Sun completely, leaving a "ring of fire".',
  partial: 'This one is partial, but astrologers count partial eclipses too.',
  penumbral: 'This one is penumbral: the Moon only skims Earth\'s outer shadow and dims a little. Astrologers count it anyway.',
};

const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

// Turns one excuse (with the extra fields excuses.js attaches) into [heading, text] sections.
export function details(e) {
  const planets = (...ps) => ps.map((p) => [p, PLANET[p]]);
  switch (e.id.split(':')[0]) {
    case 'square':
    case 'opposition':
    case 'conjunction': {
      const key = `${e.a}-${e.b}`;
      return [KIND[e.id], ...planets(e.a, e.b), [`Why ${e.title} is trouble`, (e.id === 'conjunction' ? CONJ : PAIR)[key]]];
    }
    case 'detriment':
    case 'fall':
      return [KIND[e.id], ...planets(e.planet), [`Why ${e.sign} is a bad fit`, DEBILITY[`${e.id}:${e.planet}:${e.sign}`]]];
    case 'retrograde':
      return [...planets(e.planet), [`Why ${e.planet} retrograde is trouble`, RETRO[e.planet]]];
    case 'shadow':
      return [...planets('Mercury'), ['The shadow zone', `Mercury retrograde comes with an opening act and an encore. The shadow is the stretch of sky Mercury will cover three times: forward, backward while retrograde, then forward again. This time it runs from ${e.zone.map(deg).join(' to ')}. Mercury crosses it once in the couple of weeks before the retrograde (pre-shadow) and once more in the couple of weeks after (post-shadow). The shadow is a modern idea, not a traditional one.`]];
    case 'full-moon':
      return [['Why everyone blames the full moon', 'People have blamed it for madness since antiquity. Pliny the Elder thought it made the brain unnaturally moist, and "lunatic" comes from Luna. Plenty of nurses and police officers still swear the night gets weird.'], ...planets('Moon'), ['This full moon', `This full moon peaks in ${e.moonSign}, directly across the sky from the Sun in ${e.sunSign}. Astrologers read it as a tug of war between what those two signs stand for, with emotions peaking and things coming to a head. Large studies mostly find no full-moon effect on hospitals or crime, which has not stopped anyone from blaming it.`]];
    case 'eclipse':
      return [['Why eclipses are bad news', 'Eclipses have terrified people for millennia. Babylonian astrologers read them as a threat to the king, and in Hindu myth Rahu, a demon reduced to an immortal severed head, swallows the Sun or Moon, which slips back out through his neck. Your day is going great by comparison.'], ['The eclipse', ECLIPSE[e.events[0].type]], ['This eclipse', ECLIPSE_KIND[e.events[0].kind]]];
    case 'eclipse-season':
      return [['What eclipse season is', 'A real astronomical term for the roughly five weeks when eclipses can happen. Modern astrologers read it as a stretch of sudden endings and plot twists, and the usual advice is to start nothing important. Feel free to forward this to your boss.'], ['Why eclipses come in seasons', 'Eclipses only happen when a new or full moon lines up with the lunar nodes, the two points where the Moon\'s tilted orbit crosses the Sun\'s path. That alignment comes around about every six months, so there are two eclipse seasons a year. In Vedic astrology those two nodes are Rahu and Ketu, the demon\'s head and body, which is why eclipses get pinned on them.']];
    case 'voc': {
      const mild = ['Taurus', 'Cancer', 'Sagittarius', 'Pisces'];
      const lilly = `Lilly allowed that a void Moon can still get something done in ${mild.slice(0, -1).join(', ')} or ${mild.at(-1)}`;
      const verdict = mild.includes(e.sign)
        ? `One consolation: ${lilly}, signs where the benefics, Venus and Jupiter, are strong. ${e.sign} is one of them, so this is the milder kind.`
        : `${lilly}. ${e.sign} isn't one of them, so this is the full-strength version.`;
      return [['What "void of course" means', 'Between its last major aspect and its move into the next sign, the Moon is basically on its lunch break. William Lilly warned in 1647 that business seldom goes well while the Moon is void, and modern astrologers say whatever you start then comes to nothing. Great time for a nap.'], ...planets('Moon'), ['This void', `The Moon is in ${e.sign} and won't make another major aspect before it moves into ${e.next}. ${verdict}`]];
    }
    case 'rahu-kalam':
      return [
        ['What Rahu Kalam is', 'Hindu astrology hands one eighth of each day\'s daylight to Rahu, the shadow planet who swallows the Sun or Moon during eclipses. Many people in India, especially in the South, still refuse to start anything important during it.'],
        ['Who Rahu is', 'When the gods and demons churned the ocean for the nectar of immortality, the demon Svarbhanu slipped in among the gods and took a sip. The Sun and Moon spotted him and told Vishnu, who cut off his head, but the nectar had already made it immortal. The head became Rahu, and he has been chasing the Sun and Moon ever since.'],
        ['Today\'s slot', `On ${e.weekday}s, Rahu gets the ${ORDINAL[e.window.part]} of the eight slots. Tradition says not to start anything new in it, like a journey, a ceremony, a purchase or a business deal. Things already underway can carry on.`],
      ];
    default:
      return [];
  }
}
