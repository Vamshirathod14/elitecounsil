/** Cambridge IELTS 14 — Test 1, Reading Passages 1–3 (official text & answer key). */

/** Share a group's instruction/context with every question belonging to it. */
function propagateGroups(questions) {
  let current = null;
  for (const q of questions) {
    if (q.groupId) {
      current = q;
    } else if (
      current &&
      current.type === q.type &&
      current.passageNumber === q.passageNumber
    ) {
      q.groupId = current.groupId;
      q.groupInstruction = current.groupInstruction;
      q.groupContext = current.groupContext;
    } else {
      current = null;
    }
  }
  return questions;
}

export const PASSAGE_1 = {
  number: 1,
  title: "THE IMPORTANCE OF CHILDREN'S PLAY",
  paragraphs: [
    { label: '', text: "Brick by brick, six-year-old Alice is building a magical kingdom. Imagining fairy-tale turrets and fire-breathing dragons, wicked witches and gallant heroes, she's creating an enchanting world. Although she isn't aware of it, this fantasy is helping her take her first steps towards her capacity for creativity and so it will have important repercussions in her adult life." },
    { label: '', text: "Minutes later, Alice has abandoned the kingdom in favour of playing schools with her younger brother. When she bosses him around as his 'teacher', she's practising how to regulate her emotions through pretence. Later on, when they tire of this and settle down with a board game, she's learning about the need to follow rules and take turns with a partner." },
    { label: '', text: "'Play in all its rich variety is one of the highest achievements of the human species,' says Dr David Whitebread from the Faculty of Education at the University of Cambridge, UK. 'It underpins how we develop as intellectual, problem-solving adults and is crucial to our success as a highly adaptable species.'" },
    { label: '', text: 'Recognising the importance of play is not new: over two millennia ago, the Greek philosopher Plato extolled its virtues as a means of developing skills for adult life, and ideas about play-based learning have been developing since the 19th century.' },
    { label: '', text: "But we live in changing times, and Whitebread is mindful of a worldwide decline in play, pointing out that over half the people in the world now live in cities. 'The opportunities for free play, which I experienced almost every day of my childhood, are becoming increasingly scarce,' he says. Outdoor play is curtailed by perceptions of risk to do with traffic, as well as parents' increased wish to protect their children from being the victims of crime, and by the emphasis on 'earlier is better' which is leading to greater competition in academic learning and schools." },
    { label: '', text: "International bodies like the United Nations and the European Union have begun to develop policies concerned with children's right to play, and to consider implications for leisure facilities and educational programmes. But what they often lack is the evidence to base policies on." },
    { label: '', text: "'The type of play we are interested in is child-initiated, spontaneous and unpredictable – but, as soon as you ask a five-year-old \"to play\", then you as the researcher have intervened,' explains Dr Sara Baker. 'And we want to know what the long-term impact of play is. It's a real challenge.'" },
    { label: '', text: "Dr Jenny Gibson agrees, pointing out that although some of the steps in the puzzle of how and why play is important have been looked at, there is very little data on the impact it has on the child's later life." },
    { label: '', text: "Now, thanks to the university's new Centre for Research on Play in Education, Development and Learning (PEDAL), Whitebread, Baker, Gibson and a team of researchers hope to provide evidence on the role played by play in how a child develops." },
    { label: '', text: "'A strong possibility is that play supports the early development of children's self-control,' explains Baker. 'This is our ability to develop awareness of our own thinking processes – it influences how effectively we go about undertaking challenging activities.'" },
    { label: '', text: "In a study carried out by Baker with toddlers and young pre-schoolers, she found that children with greater self-control solved problems more quickly when exploring an unfamiliar set-up requiring scientific reasoning. 'This sort of evidence makes us think that giving children the chance to play will make them more successful problem-solvers in the long run.'" },
    { label: '', text: 'If playful experiences do facilitate this aspect of development, say the researchers, it could be extremely significant for educational practices, because the ability to self-regulate has been shown to be a key predictor of academic performance.' },
    { label: '', text: "Gibson adds: 'Playful behaviour is also an important indicator of healthy social and emotional development. In my previous research, I investigated how observing children at play can give us important clues about their well-being and can even be useful in the diagnosis of neurodevelopmental disorders like autism.'" },
    { label: '', text: "Whitebread's recent research has involved developing a play-based approach to supporting children's writing. 'Many primary school children find writing difficult, but we showed in a previous study that a playful stimulus was far more effective than an instructional one.' Children wrote longer and better-structured stories when they first played with dolls representing characters in the story. In the latest study, children first created their story with Lego*, with similar results. 'Many teachers commented that they had always previously had children saying they didn't know what to write about. With the Lego building, however, not a single child said this through the whole year of the project.'" },
    { label: '', text: "Whitebread, who directs PEDAL, trained as a primary school teacher in the early 1970s, when, as he describes, 'the teaching of young children was largely a quiet backwater, untroubled by any serious intellectual debate or controversy.' Now, the landscape is very different, with hotly debated topics such as school starting age." },
    { label: '', text: "'Somehow the importance of play has been lost in recent decades. It's regarded as something trivial, or even as something negative that contrasts with \"work\". Let's not lose sight of its benefits, and the fundamental contributions it makes to human achievements in the arts, sciences and technology. Let's make sure children have a rich diet of play experiences.'" },
    { label: '', text: '* Lego: coloured plastic building blocks and other pieces that can be joined together' },
  ],
};

const NOTES_CONTEXT = [
  "Children's play",
  '',
  'Uses of children’s play',
  "• building a 'magical kingdom' may help develop 1. __________",
  '• board games involve 2. __________ and turn-taking',
  '',
  'Recent changes affecting children’s play',
  '• populations of 3. __________ have grown',
  '• opportunities for free play are limited due to',
  '  – fear of 4. __________',
  '  – fear of 5. __________',
  '  – increased 6. __________ in schools',
  '',
  'International policies on children’s play',
  '• it is difficult to find 7. __________ to support new policies',
  "• research needs to study the impact of play on the rest of the child's 8. __________",
].join('\n');

const TFNG_INSTRUCTION =
  'Do the following statements agree with the information given in Reading Passage 1?\n' +
  'Write TRUE if the statement agrees with the information, FALSE if the statement contradicts ' +
  'the information, NOT GIVEN if there is no information on this.';

const note = (prompt, answer, explanation, extra = {}) => ({
  passageNumber: 1,
  type: 'Note Completion',
  prompt,
  correctAnswers: [answer],
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

export const QUESTIONS_1_13 = propagateGroups([
  note("building a 'magical kingdom' may help develop __________", 'creativity',
    "Paragraph 1: 'this fantasy is helping her take her first steps towards her capacity for creativity'.",
    { groupId: 'notes-1-8', groupInstruction: 'Complete the notes below. Choose ONE WORD ONLY from the passage for each answer.', groupContext: NOTES_CONTEXT }),
  note('board games involve __________ and turn-taking', 'rules',
    "Paragraph 2: 'she's learning about the need to follow rules and take turns with a partner'."),
  note('populations of __________ have grown', 'cities',
    "Paragraph 5: 'over half the people in the world now live in cities'."),
  note('fear of __________ (opportunities for free play are limited)', 'traffic',
    "Paragraph 5: 'Outdoor play is curtailed by perceptions of risk to do with traffic'."),
  note('fear of __________ (opportunities for free play are limited)', 'crime',
    "Paragraph 5: 'parents' increased wish to protect their children from being the victims of crime'."),
  note('increased __________ in schools', 'competition',
    "Paragraph 5: 'the emphasis on \"earlier is better\" which is leading to greater competition in academic learning and schools'."),
  note('it is difficult to find __________ to support new policies', 'evidence',
    "Paragraph 6: 'But what they often lack is the evidence to base policies on'."),
  note("research needs to study the impact of play on the rest of the child's __________", 'life',
    "Paragraph 8: 'there is very little data on the impact it has on the child's later life'."),
  { passageNumber: 1, type: 'True / False / Not Given',
    prompt: 'Children with good self-control are known to be likely to do well at school later on.',
    correctAnswers: ['TRUE'], acceptedAnswers: [], caseSensitive: false,
    explanation: "Paragraph 12: 'the ability to self-regulate has been shown to be a key predictor of academic performance'. Self-control and self-regulation refer to the same ability.",
    groupId: 'tfng-9-13', groupInstruction: TFNG_INSTRUCTION },
  { passageNumber: 1, type: 'True / False / Not Given',
    prompt: 'The way a child plays may provide information about possible medical problems.',
    correctAnswers: ['TRUE'], acceptedAnswers: [], caseSensitive: false,
    explanation: "Paragraph 13: observing children at play 'can even be useful in the diagnosis of neurodevelopmental disorders like autism'. Diagnosis of a disorder is information about a possible medical problem." },
  { passageNumber: 1, type: 'True / False / Not Given',
    prompt: "Playing with dolls was found to benefit girls' writing more than boys' writing.",
    correctAnswers: ['NOT GIVEN'], acceptedAnswers: [], caseSensitive: false,
    explanation: 'Paragraph 14 mentions that children wrote longer and better-structured stories after playing with dolls, but gives no comparison between girls and boys.' },
  { passageNumber: 1, type: 'True / False / Not Given',
    prompt: 'Children had problems thinking up ideas when they first created the story with Lego.',
    correctAnswers: ['FALSE'], acceptedAnswers: [], caseSensitive: false,
    explanation: "Paragraph 14: 'With the Lego building, however, not a single child said this' (i.e. no child said they didn't know what to write about), directly contradicting the statement." },
  { passageNumber: 1, type: 'True / False / Not Given',
    prompt: "People nowadays regard children's play as less significant than they did in the past.",
    correctAnswers: ['TRUE'], acceptedAnswers: [], caseSensitive: false,
    explanation: "Paragraph 16: 'Somehow the importance of play has been lost in recent decades. It's regarded as something trivial' – in contrast to Plato's recognition of its virtues over two millennia ago (paragraph 4)." },
]);

export const PASSAGE_2 = {
  number: 2,
  title: 'The growth of bike-sharing schemes around the world',
  paragraphs: [
    { label: '', text: 'How Dutch engineer Luud Schimmelpennink helped to devise urban bike-sharing schemes' },
    { label: 'A', text: "The original idea for an urban bike-sharing scheme dates back to a summer's day in Amsterdam in 1965. Provo, the organisation that came up with the idea, was a group of Dutch activists who wanted to change society. They believed the scheme, which was known as the Witte Fietsenplan, was an answer to the perceived threats of air pollution and consumerism. In the centre of Amsterdam, they painted a small number of used bikes white. They also distributed leaflets describing the dangers of cars and inviting people to use the white bikes. The bikes were then left unlocked at various locations around the city, to be used by anyone in need of transport." },
    { label: 'B', text: "Luud Schimmelpennink, a Dutch industrial engineer who still lives and cycles in Amsterdam, was heavily involved in the original scheme. He recalls how the scheme succeeded in attracting a great deal of attention – particularly when it came to publicising Provo's aims – but struggled to get off the ground. The police were opposed to Provo's initiatives and almost as soon as the white bikes were distributed around the city, they removed them. However, for Schimmelpennink and for bike-sharing schemes in general, this was just the beginning. 'The first Witte Fietsenplan was just a symbolic thing,' he says. 'We painted a few bikes white, that was all. Things got more serious when I became a member of the Amsterdam city council two years later.'" },
    { label: 'C', text: "Schimmelpennink seized this opportunity to present a more elaborate Witte Fietsenplan to the city council. 'My idea was that the municipality of Amsterdam would distribute 10,000 white bikes over the city, for everyone to use,' he explains. 'I made serious calculations. It turned out that a white bicycle – per person, per kilometre – would cost the municipality only 10% of what it contributed to public transport per person per kilometre.' Nevertheless, the council unanimously rejected the plan. 'They said that the bicycle belongs to the past. They saw a glorious future for the car,' says Schimmelpennink. But he was not in the least discouraged." },
    { label: 'D', text: "Schimmelpennink never stopped believing in bike-sharing, and in the mid-90s, two Danes asked for his help to set up a system in Copenhagen. The result was the world's first large-scale bike-share programme. It worked on a deposit: 'You dropped a coin in the bike and when you returned it, you got your money back.' After setting up the Danish system, Schimmelpennink decided to try his luck again in the Netherlands – and this time he succeeded in arousing the interest of the Dutch Ministry of Transport. 'Times had changed,' he recalls. 'People had become more environmentally conscious, and the Danish experiment had proved that bike-sharing was a real possibility.' A new Witte Fietsenplan was launched in 1999 in Amsterdam. However, riding a white bike was no longer free; it cost one guilder per trip and payment was made with a chip card developed by the Dutch bank Postbank. Schimmelpennink designed conspicuous, sturdy white bikes locked in special racks which could be opened with the chip card – the plan started with 250 bikes, distributed over five stations." },
    { label: 'E', text: "Theo Molenaar, who was a system designer for the project, worked alongside Schimmelpennink. 'I remember when we were testing the bike racks, he announced that he had already designed better ones. But of course, we had to go through with the ones we had.' The system, however, was prone to vandalism and theft. 'After every weekend there would always be a couple of bikes missing,' Molenaar says. 'I really have no idea what people did with them, because they could instantly be recognised as white bikes.' But the biggest blow came when Postbank decided to abolish the chip card, because it wasn't profitable. 'That chip card was pivotal to the system,' Molenaar says. 'To continue the project we would have needed to set up another system, but the business partner had lost interest.'" },
    { label: 'F', text: "Schimmelpennink was disappointed, but – characteristically – not for long. In 2002 he got a call from the French advertising corporation JC Decaux, who wanted to set up his bike-sharing scheme in Vienna. 'That went really well. After Vienna, they set up a system in Lyon. Then in 2007, Paris followed. That was a decisive moment in the history of bike-sharing.' The huge and unexpected success of the Parisian bike-sharing programme, which now boasts more than 20,000 bicycles, inspired cities all over the world to set up their own schemes, all modelled on Schimmelpennink's. 'It's wonderful that this happened,' he says. 'But financially I didn't really benefit from it, because I never filed for a patent.'" },
    { label: 'G', text: "In Amsterdam today, 38% of all trips are made by bike and, along with Copenhagen, it is regarded as one of the two most cycle-friendly capitals in the world – but the city never got another Witte Fietsenplan. Molenaar believes this may be because everybody in Amsterdam already has a bike. Schimmelpennink, however, cannot see that this changes Amsterdam's need for a bike-sharing scheme. 'People who travel on the underground don't carry their bikes around. But often they need additional transport to reach their final destination.' Although he thinks it is strange that a city like Amsterdam does not have a successful bike-sharing scheme, he is optimistic about the future. 'In the '60s we didn't stand a chance because people were prepared to give their lives to keep cars in the city. But that mentality has totally changed. Today everybody longs for cities that are not dominated by cars.'" },
  ],
};

const PARAGRAPH_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((label) => ({ label, text: '' }));
const LETTER_OPTIONS = ['A', 'B', 'C', 'D', 'E'].map((label) => ({ label, text: '' }));

const matching = (prompt, answer, explanation, extra = {}) => ({
  passageNumber: 2,
  type: 'Matching Information',
  prompt,
  options: PARAGRAPH_OPTIONS,
  correctAnswers: [answer],
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

/** "Choose TWO letters" pair: one letter per answer box, the two boxes share a 2-letter set in any order. */
const twoLetter = (prompt, answerSet, options, explanation, extra = {}) => ({
  passageNumber: 2,
  type: 'Multiple Choice (Two Letters)',
  prompt,
  options,
  correctAnswers: answerSet,
  groupAnswerSet: answerSet,
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

const summary = (prompt, answer, explanation, extra = {}) => ({
  passageNumber: 2,
  type: 'Summary Completion',
  prompt,
  correctAnswers: [answer],
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

const SUMMARY_2_CONTEXT = [
  'The first urban bike-sharing scheme',
  '',
  'The first bike-sharing scheme was the idea of the Dutch group Provo. The people who belonged to this group were 23. __________ . They were concerned about damage to the environment and about 24. __________ , and believed that the bike-sharing scheme would draw attention to these issues. As well as painting some bikes white, they handed out 25. __________ that condemned the use of cars.',
  '',
  'However, the scheme was not a great success: almost as quickly as Provo left the bikes around the city, the 26. __________ took them away. According to Schimmelpennink, the scheme was intended to be symbolic. The idea was to get people thinking about the issues.',
].join('\n');

const OPTIONS_19_20 = [
  { label: 'A', text: 'It was initially opposed by a government department.' },
  { label: 'B', text: 'It failed when a partner in the scheme withdrew support.' },
  { label: 'C', text: 'It aimed to be more successful than the Copenhagen scheme.' },
  { label: 'D', text: "It was made possible by a change in people's attitudes." },
  { label: 'E', text: 'It attracted interest from a range of bike designers.' },
];

const OPTIONS_21_22 = [
  { label: 'A', text: 'The majority of residents would like to prevent all cars from entering the city.' },
  { label: 'B', text: 'There is little likelihood of the city having another bike-sharing scheme.' },
  { label: 'C', text: 'More trips in the city are made by bike than by any other form of transport.' },
  { label: 'D', text: 'A bike-sharing scheme would benefit residents who use public transport.' },
  { label: 'E', text: 'The city has a reputation as a place that welcomes cyclists.' },
];

export const QUESTIONS_14_26 = propagateGroups([
  matching('a description of how people misused a bike-sharing scheme', 'E',
    "Paragraph E: 'After every weekend there would always be a couple of bikes missing... I really have no idea what people did with them' – the bikes were misused (taken/disappeared).",
    { groupId: 'match-14-18', groupInstruction: 'Reading Passage 2 has seven paragraphs, A–G. Which paragraph contains the following information? Write the correct letter, A–G. NB You may use any letter more than once.' }),
  matching('an explanation of why a proposed bike-sharing scheme was turned down', 'C',
    "Paragraph C: 'Nevertheless, the council unanimously rejected the plan. \"They said that the bicycle belongs to the past. They saw a glorious future for the car\"'."),
  matching('a reference to a person being unable to profit from their work', 'F',
    "Paragraph F: 'financially I didn't really benefit from it, because I never filed for a patent'."),
  matching('an explanation of the potential savings a bike-sharing scheme would bring', 'C',
    "Paragraph C: 'a white bicycle – per person, per kilometre – would cost the municipality only 10% of what it contributed to public transport'."),
  matching('a reference to the problems a bike-sharing scheme was intended to solve', 'A',
    "Paragraph A: 'an answer to the perceived threats of air pollution and consumerism'."),
  twoLetter('Which TWO of the following statements are made in the text about the Amsterdam bike-sharing scheme of 1999?', ['B', 'D'], OPTIONS_19_20,
    "B: Paragraph E – 'the business partner had lost interest' (Postbank withdrew support). D: Paragraph D – 'People had become more environmentally conscious', which made the scheme possible.",
    { groupId: 'mc2-19-20', groupInstruction: 'Choose TWO letters, A–E. Write the correct letters in boxes 19 and 20 on your answer sheet (in either order).' }),
  twoLetter('Which TWO of the following statements are made in the text about the Amsterdam bike-sharing scheme of 1999?', ['B', 'D'], OPTIONS_19_20,
    'Both B and D are stated about the 1999 scheme: a change in attitudes enabled its launch, and the withdrawal of the business partner/ chip card led to its failure.',
    { groupId: 'mc2-19-20' }),
  twoLetter('Which TWO of the following statements are made in the text about Amsterdam today?', ['D', 'E'], OPTIONS_21_22,
    "D: Paragraph G – 'People who travel on the underground... often they need additional transport to reach their final destination'. E: Paragraph G – 'it is regarded as one of the two most cycle-friendly capitals in the world'.",
    { groupId: 'mc2-21-22', groupInstruction: 'Choose TWO letters, A–E. Write the correct letters in boxes 21 and 22 on your answer sheet (in either order).' }),
  twoLetter('Which TWO of the following statements are made in the text about Amsterdam today?', ['D', 'E'], OPTIONS_21_22,
    'Both D and E are stated about Amsterdam today: bike-sharing would help underground travellers, and the city has a reputation as cycle-friendly.',
    { groupId: 'mc2-21-22' }),
  summary('The people who belonged to this group were __________ .', 'activists',
    "Paragraph A: 'Provo... was a group of Dutch activists who wanted to change society'.",
    { groupId: 'summary-23-26', groupInstruction: 'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.', groupContext: SUMMARY_2_CONTEXT }),
  summary('They were concerned about damage to the environment and about __________ .', 'consumerism',
    "Paragraph A: 'the perceived threats of air pollution and consumerism'."),
  summary('they handed out __________ that condemned the use of cars.', 'leaflets',
    "Paragraph A: 'They also distributed leaflets describing the dangers of cars'."),
  summary('almost as quickly as Provo left the bikes around the city, the __________ took them away.', 'police',
    "Paragraph B: 'The police were opposed to Provo's initiatives and almost as soon as the white bikes were distributed around the city, they removed them'."),
]);

export const PASSAGE_3 = {
  number: 3,
  title: 'Motivational factors and the hospitality industry',
  paragraphs: [
    { label: '', text: 'A critical ingredient in the success of hotels is developing and maintaining superior performance from their employees. How is that accomplished? What Human Resource Management (HRM) practices should organizations invest in to acquire and retain great employees?' },
    { label: '', text: 'Some hotels aim to provide superior working conditions for their employees. The idea originated from workplaces – usually in the non-service sector – that emphasized fun and enjoyment as part of work-life balance. By contrast, the service sector, and more specifically hotels, has traditionally not extended these practices to address basic employee needs, such as good working conditions.' },
    { label: '', text: 'Pfeffer (1994) emphasizes that in order to succeed in a global business environment, organizations must make investment in Human Resource Management (HRM) to allow them to acquire employees who possess better skills and capabilities than their competitors. This investment will be to their competitive advantage. Despite this recognition of the importance of employee development, the hospitality industry has historically been dominated by underdeveloped HR practices (Lucas, 2002).' },
    { label: '', text: "Lucas also points out that 'the substance of HRM practices does not appear to be designed to foster constructive relations with employees or to represent a managerial approach that enables developing and drawing out the full potential of people, even though employees may be broadly satisfied with many aspects of their work' (Lucas, 2002). In addition, or maybe as a result, high employee turnover has been a recurring problem throughout the hospitality industry. Among the many cited reasons are low compensation, inadequate benefits, poor working conditions and compromised employee morale and attitudes (Maroudas et al., 2008)." },
    { label: '', text: "Ng and Sorensen (2008) demonstrated that when managers provide recognition to employees, motivate employees to work together, and remove obstacles preventing effective performance, employees feel more obligated to stay with the company. This was succinctly summarized by Michel et al. (2013): '[P]roviding support to employees gives them the confidence to perform their jobs better and the motivation to stay with the organization.' Hospitality organizations can therefore enhance employee motivation and retention through the development and improvement of their working conditions. These conditions are inherently linked to the working environment." },
    { label: '', text: "While it seems likely that employees' reactions to their job characteristics could be affected by a predisposition to view their work environment negatively, no evidence exists to support this hypothesis (Spector et al., 2000). However, given the opportunity, many people will find something to complain about in relation to their workplace (Poulston, 2009). There is a strong link between the perceptions of employees and particular factors of their work environment that are separate from the work itself, including company policies, salary and vacations." },
    { label: '', text: 'Such conditions are particularly troubling for the luxury hotel market, where high-quality service, requiring a sophisticated approach to HRM, is recognized as a critical source of competitive advantage (Maroudas et al., 2008). In a real sense, the services of hotel employees represent their industry (Schneider and Bowen, 1993). This representation has commonly been limited to guest experiences. This suggests that there has been a dichotomy between the guest environment provided in luxury hotels and the working conditions of their employees.' },
    { label: '', text: 'It is therefore essential for hotel management to develop HRM practices that enable them to inspire and retain competent employees. This requires an understanding of what motivates employees at different levels of management and different stages of their careers (Enz and Siguaw, 2000). This implies that it is beneficial for hotel managers to understand what practices are most favorable to increase employee satisfaction and retention.' },
    { label: '', text: 'Herzberg (1966) proposes that people have two major types of needs, the first being extrinsic motivation factors relating to the context in which work is performed, rather than the work itself. These include working conditions and job security. When these factors are unfavorable, job dissatisfaction may result. Significantly, though, just fulfilling these needs does not result in satisfaction, but only in the reduction of dissatisfaction (Maroudas et al., 2008).' },
    { label: '', text: "Employees also have intrinsic motivation needs or motivators, which include such factors as achievement and recognition. Unlike extrinsic factors, motivator factors may ideally result in job satisfaction (Maroudas et al., 2008). Herzberg's (1966) theory discusses the need for a 'balance' of these two types of needs." },
    { label: '', text: "The impact of fun as a motivating factor at work has also been explored. For example, Tews, Michel and Stafford (2013) conducted a study focusing on staff from a chain of themed restaurants in the United States. It was found that fun activities had a favorable impact on performance and manager support for fun had a favorable impact in reducing turnover. Their findings support the view that fun may indeed have a beneficial effect, but the framing of that fun must be carefully aligned with both organizational goals and employee characteristics. 'Managers must learn how to achieve the delicate balance of allowing employees the freedom to enjoy themselves at work while simultaneously maintaining high levels of performance' (Tews et al., 2013)." },
    { label: '', text: 'Deery (2008) has recommended several actions that can be adopted at the organizational level to retain good staff as well as assist in balancing work and family life. Those particularly appropriate to the hospitality industry include allowing adequate breaks during the working day, staff functions that involve families, and providing health and well-being opportunities.' },
  ],
};

const RESEARCHER_OPTIONS = [
  { label: 'A', text: 'Pfeffer' },
  { label: 'B', text: 'Lucas' },
  { label: 'C', text: 'Maroudas et al.' },
  { label: 'D', text: 'Ng and Sorensen' },
  { label: 'E', text: 'Enz and Siguaw' },
  { label: 'F', text: 'Deery' },
];

const MATCHING_FEATURES_INSTR =
  'Look at the following statements (Questions 27–31) and the list of researchers below. ' +
  'Match each statement with the correct researcher, A–F. NB You may use any letter more than once. ' +
  'List of Researchers: A Pfeffer · B Lucas · C Maroudas et al. · D Ng and Sorensen · E Enz and Siguaw · F Deery';

const YES_NO_INSTR =
  'Do the following statements agree with the claims of the writer in Reading Passage 3? ' +
  'Write YES if the statement agrees with the claims of the writer, NO if the statement contradicts ' +
  'the claims of the writer, NOT GIVEN if it is impossible to say what the writer thinks about this.';

const SUMMARY_3_CONTEXT = [
  'Fun at work',
  '',
  "Tews, Michel and Stafford carried out research on staff in an American chain of 36. __________ . They discovered that activities designed for staff to have fun improved their 37. __________ , and that management involvement led to lower staff 38. __________ . They also found that the activities needed to fit with both the company's 39. __________ and the 40. __________ of the staff. A balance was required between a degree of freedom and maintaining work standards.",
].join('\n');

const matchResearcher = (prompt, answer, explanation, extra = {}) => ({
  passageNumber: 3,
  type: 'Matching Features',
  prompt,
  options: RESEARCHER_OPTIONS,
  correctAnswers: [answer],
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

const ynng = (prompt, answer, explanation, extra = {}) => ({
  passageNumber: 3,
  type: 'Yes / No / Not Given',
  prompt,
  correctAnswers: [answer],
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

const summary3 = (prompt, answer, explanation, extra = {}) => ({
  passageNumber: 3,
  type: 'Summary Completion',
  prompt,
  correctAnswers: [answer],
  acceptedAnswers: [],
  caseSensitive: false,
  explanation,
  ...extra,
});

export const QUESTIONS_27_40 = propagateGroups([
  matchResearcher('Hotel managers need to know what would encourage good staff to remain.', 'E',
    "Paragraph 8 (Enz and Siguaw, 2000): 'it is beneficial for hotel managers to understand what practices are most favorable to increase employee satisfaction and retention'.",
    { groupId: 'researchers-27-31', groupInstruction: MATCHING_FEATURES_INSTR }),
  matchResearcher("The actions of managers may make staff feel they shouldn't move to a different employer.", 'D',
    "Paragraph 5 (Ng and Sorensen, 2008): 'when managers provide recognition... employees feel more obligated to stay with the company'."),
  matchResearcher('Little is done in the hospitality industry to help workers improve their skills.', 'B',
    "Paragraph 3 (Lucas, 2002): 'the hospitality industry has historically been dominated by underdeveloped HR practices' despite recognition of the importance of employee development."),
  matchResearcher('Staff are less likely to change jobs if cooperation is encouraged.', 'D',
    "Paragraph 5 (Ng and Sorensen, 2008): 'motivate employees to work together... employees feel more obligated to stay with the company'."),
  matchResearcher('Dissatisfaction with pay is not the only reason why hospitality workers change jobs.', 'C',
    "Paragraph 4 (Maroudas et al., 2008): 'Among the many cited reasons are low compensation, inadequate benefits, poor working conditions and compromised employee morale and attitudes'."),
  ynng('One reason for high staff turnover in the hospitality industry is poor morale.', 'YES',
    "Paragraph 4: 'high employee turnover has been a recurring problem... Among the many cited reasons are... compromised employee morale and attitudes'.",
    { groupId: 'ynng-32-35', groupInstruction: YES_NO_INSTR }),
  ynng('Research has shown that staff have a tendency to dislike their workplace.', 'NO',
    "Paragraph 6: 'no evidence exists to support this hypothesis' (that employees' reactions are affected by a predisposition to view their work environment negatively); people only complain 'given the opportunity'.",
    { groupId: 'ynng-32-35', groupInstruction: YES_NO_INSTR }),
  ynng('An improvement in working conditions and job security makes staff satisfied with their jobs.', 'NO',
    "Paragraph 9: 'just fulfilling these needs does not result in satisfaction, but only in the reduction of dissatisfaction' (Herzberg / Maroudas et al., 2008)."),
  ynng('Staff should be allowed to choose when they take breaks during the working day.', 'NOT GIVEN',
    "Paragraph 12 (Deery, 2008) recommends 'allowing adequate breaks during the working day', but says nothing about staff choosing when to take them."),
  summary3('Tews, Michel and Stafford carried out research on staff in an American chain of __________ .', 'restaurants',
    "Paragraph 11: 'a study focusing on staff from a chain of themed restaurants in the United States'.",
    { groupId: 'summary-36-40', groupInstruction: 'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.', groupContext: SUMMARY_3_CONTEXT }),
  summary3('activities designed for staff to have fun improved their __________ .', 'performance',
    "Paragraph 11: 'fun activities had a favorable impact on performance'."),
  summary3('management involvement led to lower staff __________ .', 'turnover',
    "Paragraph 11: 'manager support for fun had a favorable impact in reducing turnover'."),
  summary3('the activities needed to fit with both the company’s __________ .', 'goals',
    "Paragraph 11: 'the framing of that fun must be carefully aligned with both organizational goals and employee characteristics'."),
  summary3('and the __________ of the staff.', 'characteristics',
    "Paragraph 11: 'aligned with both organizational goals and employee characteristics'."),
]);
