import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import ReadingTest from './models/ReadingTest.js';
import ExamAttempt from './models/ExamAttempt.js';
import StudentResponse from './models/StudentResponse.js';
import Question from './models/Question.js';
import AnswerKey from './models/AnswerKey.js';
import { replaceTestContent } from './lib/testBuilder.js';
import { evaluateAttempt } from './lib/evaluate.js';

dotenv.config();

export const DEMO_ACCOUNTS = [
  { name: 'Dr. Eleanor Vance', email: 'admin@elitecouncil.edu', password: 'Admin@2024', role: 'admin' },
  { name: 'Aarav Sharma', email: 'student@elitecouncil.edu', password: 'Student@2024', role: 'student' },
  { name: 'Mei Lin Chen', email: 'mei.chen@elitecouncil.edu', password: 'Student@2024', role: 'student' },
];

export const PASSAGES = [
  {
    number: 1,
    title: 'Cultivating the Sky: Urban Vertical Farming',
    paragraphs: [
      {
        label: 'A',
        text: 'As the proportion of the human population living in cities has risen past four-fifths, the distance between where food is grown and where it is eaten has become a matter of mounting concern. Conventional agriculture transports produce across thousands of kilometres, generating emissions and exposing supply chains to disruption. Vertical farming has emerged as one response to this pressure: crops are stacked in indoor tiers, often inside disused urban warehouses, so that production can take place close to the consumer. Its advocates present it not as a replacement for farmland but as a way of adding a resilient, year-round layer to the urban food system.',
      },
      {
        label: 'B',
        text: 'The defining feature of these farms is controlled-environment agriculture. Rather than relying on sunlight and rainfall, growers deliver precisely calibrated LED spectra and circulate nutrient solutions. In hydroponic installations, roots are suspended in a mineral solution; in aeroponic systems, a fine mist carrying nutrients is sprayed directly onto exposed roots. Because water is recaptured and recirculated, such systems can use between ninety and ninety-five per cent less water than field cultivation, and the enclosed setting greatly reduces the need for chemical pesticides. Conditions can be tuned to produce several harvests per year irrespective of season or weather.',
      },
      {
        label: 'C',
        text: 'Yet the environmental arithmetic is not straightforward. Lighting and climate control require substantial quantities of electricity, and the carbon footprint of a vertically farmed crop depends heavily on the energy mix of the local grid. In a widely cited 2021 assessment, the environmental scientist Elena Vasquez and her colleagues compared lettuce grown in Northern European vertical farms with field-grown lettuce imported from southern Spain. They found that where electricity was generated mainly from fossil fuels, the indoor crop consumed more energy overall, even though it saved water and land. When the same facility drew on low-carbon power, the balance shifted decisively in favour of vertical production.',
      },
      {
        label: 'D',
        text: 'Economics presents a further obstacle. Retrofitting a warehouse with racking, lighting, sensors and water-treatment equipment demands high capital expenditure, and the facilities require technicians with skills in both horticulture and engineering. To offset these costs, many operators supply restaurants and premium retailers under subscription agreements rather than competing in commodity markets. A notable exception is Singapore’s Sky Greens, which stacks growing trays on rotating A-frames turned by a low-power hydraulic lift assisted by gravity. By avoiding energy-intensive artificial lighting in a tropical climate, the design markedly reduces electricity consumption while still increasing output per unit of land.',
      },
      {
        label: 'E',
        text: 'Crop choice also remains constrained. Leafy greens, herbs and microgreens repay the investment because they mature quickly, command high prices and are harvested close to the point of sale. Staple cereals such as wheat and rice are a different proposition: their caloric yield per square metre is modest relative to the light energy required to bring them to maturity, making indoor production uncompetitive for staple food supply. Plant breeders are investigating dwarf wheat varieties and optimised light spectra, but most researchers doubt that indoor farms will soon compete with open fields for bulk calories.',
      },
      {
        label: 'F',
        text: 'The most plausible future for vertical farming is therefore hybrid rather than total. Coupling farms to renewable generation, recycling waste heat from nearby data centres and incorporating growing space into municipal planning could improve both their economics and their environmental performance. Cities might also value the continuity such facilities provide when conventional transport links fail. Vertical farms will not eliminate the need for arable land, yet as a complement to traditional agriculture they could shorten supply chains and make urban food systems considerably more robust.',
      },
    ],
  },
  {
    number: 2,
    title: 'The Architecture of Memory: How Cities Shape Recollection',
    paragraphs: [
      {
        label: 'A',
        text: 'Memory is not a video recording waiting to be replayed; it is an act of reconstruction, continually reassembled from fragments of sensation, emotion and language. Because this process depends on external cues, the built environment plays a quiet but powerful part in how individuals and communities remember. A city can be read as an urban palimpsest: newer façades and street names lie over older traces, while corners, doorways and pavements continue to prompt associations that outlast the buildings themselves.',
      },
      {
        label: 'B',
        text: 'Sensory details are especially potent. The smell of rain on hot stone, the resonance of a tram bell or the particular slant of afternoon light on a stairwell can return a person to a decade-old afternoon with startling immediacy. In a 2018 study of long-term residents of Lisbon, the psychologist Mira Halvorsen asked participants to recall specific episodes from their lives using photographs, maps and olfactory samples. Smell proved the most dependable trigger of episodic detail, outperforming even carefully preserved photographs. This suggests that visual archives alone capture only part of how a city is remembered.',
      },
      {
        label: 'C',
        text: 'The layout of streets also leaves a mark on the mind. Navigating a regular grid places different demands on spatial memory from finding one’s way through the winding alleys of a medieval quarter. A well-known investigation of London taxi drivers, who must master an exceptionally complex network of routes, reported greater grey-matter volume in the posterior hippocampus, a region closely involved in spatial representation. Such findings indicate that the brain is shaped by the urban geometry it repeatedly negotiates, rather than merely using the city as a passive backdrop.',
      },
      {
        label: 'D',
        text: 'When landmarks are demolished, the consequences are therefore more than aesthetic. Psychological research indicates that erasing a familiar building does not wipe out the memories attached to it, but it can weaken the shared references that allow a community to recollect events together. Residents displaced by large-scale redevelopment often describe their recollection as fragmented, as though the physical scaffolding of their past had been removed. Digital archives, photographs and oral-history projects can partially compensate, yet they rarely reproduce the experience of moving through the original space.',
      },
      {
        label: 'E',
        text: 'It would be misleading, however, to equate urban nostalgia with uncomplicated affection. Industrial districts may be remembered for exhausting labour and polluted air, and monumental buildings can recall exclusion as readily as pride. Heritage scholars use the term critical nostalgia to describe an attachment to physical traces that simultaneously acknowledges past injustice. Retaining a factory wall, for instance, can serve as a record of hardship rather than a celebration of it, allowing a city to preserve evidence without sanitising its history.',
      },
      {
        label: 'F',
        text: 'These insights have begun to inform planning practice. Memory-sensitive design may involve keeping a historic façade within a new development, continuing a traditional building material or naming public spaces after local figures largely absent from official records. In post-war Rotterdam, planners combined archival photographs with residents’ oral accounts when deciding which surviving façades to restore and which streets to realign. Such exercises treat inhabitants as custodians of collective memory and recognise that the shape of a city is also the shape of what its people can remember.',
      },
    ],
  },
  {
    number: 3,
    title: 'Vents in the Dark: Hydrothermal Ecosystems and the Search for Life’s Origins',
    paragraphs: [
      {
        label: 'A',
        text: 'In 1977, scientists aboard the submersible Alvin descended to the Galápagos Rift in the eastern Pacific and expected to find a barren expanse of volcanic rock some 2,500 metres beneath the surface. Instead they discovered dense clusters of shellfish, crabs and unfamiliar tube worms clustered around fissures issuing warm, mineral-rich water. The discovery overturned the assumption that all complex ecosystems ultimately depend on sunlight. Hydrothermal vents revealed that life can flourish in perpetual darkness by drawing energy directly from the chemistry of the Earth.',
      },
      {
        label: 'B',
        text: 'The geology of a vent begins when cold seawater percolates downward through fractures in the oceanic crust close to magma. Under immense pressure, the water is heated to roughly 400 degrees Celsius without boiling and dissolves metals and sulphur from the surrounding rock. Buoyancy drives the superheated fluid back upward, where it meets near-freezing seawater. Metal sulphides precipitate on contact, building towering chimney structures; the dark plumes of fine particles that issue from them gave rise to the term black smokers.',
      },
      {
        label: 'C',
        text: 'At the base of the food web sit chemosynthetic bacteria and archaea, which oxidise hydrogen sulphide and use the released energy to fix carbon from carbon dioxide. Some live freely on mineral surfaces, while others form intimate symbioses with animals. The giant tube worm Riftia pachyptila has neither mouth nor digestive tract; instead, it houses billions of symbiotic bacteria in an internal organ called the trophosome. A specialised haemoglobin in its blood binds oxygen and toxic sulphide simultaneously, delivering both to the bacteria without poisoning the worm’s own tissues.',
      },
      {
        label: 'D',
        text: 'Because these organisms tolerate extremes of temperature, pressure and toxicity, vents have become a focal point for research into the origins of life. Of particular interest are alkaline vent systems such as the Lost City field in the Atlantic, discovered in 2000. There, a reaction between seawater and mantle rock known as serpentinisation produces hydrogen and methane, sustaining moderate-temperature fluids and natural mineral pores. The geologists Martin and Russell have argued that such pores, with their natural proton gradients across thin mineral walls, could have supplied the energy that drove the first metabolic reactions on early Earth long before cells existed.',
      },
      {
        label: 'E',
        text: 'Studying these environments remains difficult. Samples must be collected by remotely operated vehicles, and many vent microbes resist cultivation in laboratory conditions. Conservation concerns are growing as well: numerous vent species are endemic to a single ridge, and interest in extracting seabed massive sulphides for metals poses a risk of irreversible disturbance. The International Seabed Authority continues to develop regulations for deep-sea mining, but scientists caution that baseline ecological knowledge is still incomplete.',
      },
      {
        label: 'F',
        text: 'The implications extend beyond Earth. Icy moons such as Europa and Enceladus appear to hide global oceans beneath their crusts, and tidal heating could power hydrothermal circulation on their seafloors. Plumes of material escaping from Enceladus offer spacecraft an opportunity to sample organic molecules without landing. If analogous chemistry can sustain life in the dark oceans of the outer solar system, the study of terrestrial vents will have rewritten not only biology but also the criteria by which we recognise life elsewhere.',
      },
    ],
  },
];

const MCQ_SINGLE_OPTIONS = (letters, texts) =>
  letters.map((label, i) => ({ label, text: texts[i] }));

export function buildSampleQuestions() {
  const q = (obj) => ({
    groupId: '',
    groupInstruction: '',
    groupContext: '',
    options: [],
    acceptedAnswers: [],
    caseSensitive: false,
    explanation: '',
    ...obj,
  });

  return [
    // PASSAGE 1 — Q1-4 True / False / Not Given
    q({
      passageNumber: 1,
      type: 'True / False / Not Given',
      groupId: 'p1-tfng',
      groupInstruction: 'Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE or NOT GIVEN.',
      prompt: 'Vertical farming eliminates the need for agricultural land entirely.',
      correctAnswers: ['FALSE'],
      explanation: 'Paragraph F explicitly states that vertical farms "will not eliminate the need for arable land".',
    }),
    q({
      passageNumber: 1,
      type: 'True / False / Not Given',
      groupId: 'p1-tfng',
      groupInstruction: 'Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE or NOT GIVEN.',
      prompt: 'Hydroponic systems in vertical farms use substantially less water than conventional field agriculture.',
      correctAnswers: ['TRUE'],
      explanation: 'Paragraph B states such systems can use between 90 and 95 per cent less water than field cultivation.',
    }),
    q({
      passageNumber: 1,
      type: 'True / False / Not Given',
      groupId: 'p1-tfng',
      groupInstruction: 'Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE or NOT GIVEN.',
      prompt: 'Elena Vasquez’s team measured the nutritional value of vertically grown lettuce.',
      correctAnswers: ['NOT GIVEN'],
      explanation: 'Paragraph C describes a comparison of energy use, water and land, with no mention of nutritional value.',
    }),
    q({
      passageNumber: 1,
      type: 'True / False / Not Given',
      groupId: 'p1-tfng',
      groupInstruction: 'Do the following statements agree with the information given in Reading Passage 1? Write TRUE, FALSE or NOT GIVEN.',
      prompt: 'The passage suggests vertical farming may become more viable when paired with renewable energy.',
      correctAnswers: ['TRUE'],
      explanation: 'Paragraphs C and F note that low-carbon power shifts the environmental balance and improves economics.',
    }),

    // Q5-7 Multiple Choice (Single Answer)
    q({
      passageNumber: 1,
      type: 'Multiple Choice (Single Answer)',
      groupId: 'p1-mcq1',
      groupInstruction: 'Choose the correct letter, A, B, C or D.',
      prompt: 'According to Passage 1, what is a defining feature of aeroponic systems?',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D'], [
        'They require no artificial lighting at all.',
        'A nutrient mist is sprayed directly onto exposed roots.',
        'They allow cereal crops to mature faster than hydroponic systems.',
        'They eliminate the need for technically skilled staff.',
      ]),
      correctAnswers: ['B'],
      explanation: 'Paragraph B: "in aeroponic systems, a fine mist carrying nutrients is sprayed directly onto exposed roots".',
    }),
    q({
      passageNumber: 1,
      type: 'Multiple Choice (Single Answer)',
      groupId: 'p1-mcq1',
      groupInstruction: 'Choose the correct letter, A, B, C or D.',
      prompt: 'Why does the writer mention Singapore’s Sky Greens?',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D'], [
        'To illustrate a design that reduces energy demand through gravity and low-power hydraulics',
        'To argue that vertical farms cannot operate in tropical climates',
        'To compare hydroponic crops with soil-based crops',
        'To demonstrate that government subsidies are essential',
      ]),
      correctAnswers: ['A'],
      explanation: 'Paragraph D presents Sky Greens as a notable exception that lowers electricity use via gravity and a low-power hydraulic lift.',
    }),
    q({
      passageNumber: 1,
      type: 'Multiple Choice (Single Answer)',
      groupId: 'p1-mcq1',
      groupInstruction: 'Choose the correct letter, A, B, C or D.',
      prompt: 'Which crop category is identified as currently the most commercially viable for vertical farms?',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D'], [
        'Staple cereals',
        'Root vegetables',
        'Leafy greens and herbs',
        'Fruit trees',
      ]),
      correctAnswers: ['C'],
      explanation: 'Paragraph E: "Leafy greens, herbs and microgreens repay the investment because they mature quickly, command high prices...".',
    }),

    // Q8-9 Multiple Choice (Multiple Answers)
    q({
      passageNumber: 1,
      type: 'Multiple Choice (Multiple Answers)',
      groupId: 'p1-mcq2',
      groupInstruction: 'Choose TWO letters, A–E.',
      prompt: 'Which TWO factors does the passage identify as limiting the widespread adoption of vertical farming?',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'High initial capital expenditure',
        'Dependence on electricity for lighting and climate control',
        'A shortage of urban warehouse buildings',
        'Consumer resistance to hydroponic produce',
        'Scarcity of fresh water in cities',
      ]),
      correctAnswers: ['A', 'B'],
      explanation: 'Paragraphs C and D identify electricity demand and high capital expenditure as major obstacles.',
    }),
    q({
      passageNumber: 1,
      type: 'Multiple Choice (Multiple Answers)',
      groupId: 'p1-mcq2',
      groupInstruction: 'Choose TWO letters, A–E.',
      prompt: 'Which TWO benefits are explicitly attributed to controlled-environment vertical farms?',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'Year-round production independent of weather',
        'Reduced need for chemical pesticides',
        'Complete elimination of transport emissions',
        'Higher calorie yield per square metre than wheat',
        'No requirement for human labour',
      ]),
      correctAnswers: ['A', 'B'],
      explanation: 'Paragraph B notes several harvests per year irrespective of weather and greatly reduced pesticide use.',
    }),

    // Q10-13 Matching Headings
    q({
      passageNumber: 1,
      type: 'Matching Headings',
      groupId: 'p1-headings',
      groupInstruction: 'Match paragraphs A–D in Reading Passage 1 with the correct heading from the list below.',
      groupContext: 'i. A response to mounting pressure on food supply\nii. Precision techniques that conserve resources\niii. An energy dilemma shaped by local infrastructure\niv. Financial barriers and an instructive exception\nv. Why staple crops remain out of reach\nvi. A blueprint for total self-sufficiency',
      prompt: 'Paragraph A',
      options: MCQ_SINGLE_OPTIONS(['i', 'ii', 'iii', 'iv', 'v', 'vi'], [
        'A response to mounting pressure on food supply',
        'Precision techniques that conserve resources',
        'An energy dilemma shaped by local infrastructure',
        'Financial barriers and an instructive exception',
        'Why staple crops remain out of reach',
        'A blueprint for total self-sufficiency',
      ]),
      correctAnswers: ['i'],
      explanation: 'Paragraph A introduces urban population growth, food miles and supply-chain pressure.',
    }),
    q({
      passageNumber: 1,
      type: 'Matching Headings',
      groupId: 'p1-headings',
      groupInstruction: 'Match paragraphs A–D in Reading Passage 1 with the correct heading from the list below.',
      groupContext: 'i. A response to mounting pressure on food supply\nii. Precision techniques that conserve resources\niii. An energy dilemma shaped by local infrastructure\niv. Financial barriers and an instructive exception\nv. Why staple crops remain out of reach\nvi. A blueprint for total self-sufficiency',
      prompt: 'Paragraph B',
      options: MCQ_SINGLE_OPTIONS(['i', 'ii', 'iii', 'iv', 'v', 'vi'], [
        'A response to mounting pressure on food supply',
        'Precision techniques that conserve resources',
        'An energy dilemma shaped by local infrastructure',
        'Financial barriers and an instructive exception',
        'Why staple crops remain out of reach',
        'A blueprint for total self-sufficiency',
      ]),
      correctAnswers: ['ii'],
      explanation: 'Paragraph B details LEDs, hydroponics, aeroponics and water conservation.',
    }),
    q({
      passageNumber: 1,
      type: 'Matching Headings',
      groupId: 'p1-headings',
      groupInstruction: 'Match paragraphs A–D in Reading Passage 1 with the correct heading from the list below.',
      groupContext: 'i. A response to mounting pressure on food supply\nii. Precision techniques that conserve resources\niii. An energy dilemma shaped by local infrastructure\niv. Financial barriers and an instructive exception\nv. Why staple crops remain out of reach\nvi. A blueprint for total self-sufficiency',
      prompt: 'Paragraph C',
      options: MCQ_SINGLE_OPTIONS(['i', 'ii', 'iii', 'iv', 'v', 'vi'], [
        'A response to mounting pressure on food supply',
        'Precision techniques that conserve resources',
        'An energy dilemma shaped by local infrastructure',
        'Financial barriers and an instructive exception',
        'Why staple crops remain out of reach',
        'A blueprint for total self-sufficiency',
      ]),
      correctAnswers: ['iii'],
      explanation: 'Paragraph C explains that carbon footprint depends on the local electricity grid.',
    }),
    q({
      passageNumber: 1,
      type: 'Matching Headings',
      groupId: 'p1-headings',
      groupInstruction: 'Match paragraphs A–D in Reading Passage 1 with the correct heading from the list below.',
      groupContext: 'i. A response to mounting pressure on food supply\nii. Precision techniques that conserve resources\niii. An energy dilemma shaped by local infrastructure\niv. Financial barriers and an instructive exception\nv. Why staple crops remain out of reach\nvi. A blueprint for total self-sufficiency',
      prompt: 'Paragraph D',
      options: MCQ_SINGLE_OPTIONS(['i', 'ii', 'iii', 'iv', 'v', 'vi'], [
        'A response to mounting pressure on food supply',
        'Precision techniques that conserve resources',
        'An energy dilemma shaped by local infrastructure',
        'Financial barriers and an instructive exception',
        'Why staple crops remain out of reach',
        'A blueprint for total self-sufficiency',
      ]),
      correctAnswers: ['iv'],
      explanation: 'Paragraph D discusses capital costs followed by the Sky Greens exception.',
    }),

    // PASSAGE 2 — Q14-17 Matching Information
    q({
      passageNumber: 2,
      type: 'Matching Information',
      groupId: 'p2-info',
      groupInstruction: 'Which paragraph (A–F) contains the following information? Write the correct letter A, B, C, D, E or F.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E', 'F'], [
        'Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E', 'Paragraph F',
      ]),
      prompt: 'A comparison of two types of sensory cue in triggering recollection',
      correctAnswers: ['B'],
      explanation: 'Paragraph B compares smell with photographs as triggers of episodic detail.',
    }),
    q({
      passageNumber: 2,
      type: 'Matching Information',
      groupId: 'p2-info',
      groupInstruction: 'Which paragraph (A–F) contains the following information? Write the correct letter A, B, C, D, E or F.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E', 'F'], [
        'Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E', 'Paragraph F',
      ]),
      prompt: 'Evidence that navigating complex urban layouts is associated with structural changes in the brain',
      correctAnswers: ['C'],
      explanation: 'Paragraph C cites the London taxi-driver study on posterior hippocampal grey matter.',
    }),
    q({
      passageNumber: 2,
      type: 'Matching Information',
      groupId: 'p2-info',
      groupInstruction: 'Which paragraph (A–F) contains the following information? Write the correct letter A, B, C, D, E or F.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E', 'F'], [
        'Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E', 'Paragraph F',
      ]),
      prompt: 'An example of a city using residents’ testimony to inform reconstruction decisions',
      correctAnswers: ['F'],
      explanation: 'Paragraph F describes post-war Rotterdam combining photographs with residents’ oral accounts.',
    }),
    q({
      passageNumber: 2,
      type: 'Matching Information',
      groupId: 'p2-info',
      groupInstruction: 'Which paragraph (A–F) contains the following information? Write the correct letter A, B, C, D, E or F.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E', 'F'], [
        'Paragraph A', 'Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E', 'Paragraph F',
      ]),
      prompt: 'A caution against assuming that urban nostalgia is always affectionate',
      correctAnswers: ['E'],
      explanation: 'Paragraph E introduces "critical nostalgia" and reminders of hardship and exclusion.',
    }),

    // Q18-21 Summary Completion
    q({
      passageNumber: 2,
      type: 'Summary Completion',
      groupId: 'p2-summary',
      groupInstruction: 'Complete the summary below using words from Reading Passage 2. Write NO MORE THAN TWO WORDS for each answer.',
      groupContext: 'Urban memory is a form of 18. __________ rather than a fixed recording. In Lisbon, researchers found that 19. __________ was a more dependable trigger of episodic recall than photographs. When neighbourhoods are redeveloped, the loss of familiar landmarks can weaken 20. __________, although digital archives offer partial compensation. In Rotterdam, planners drew on 21. __________ alongside archival photographs to guide restoration.',
      prompt: 'Blank 18',
      correctAnswers: ['reconstruction'],
      acceptedAnswers: ['reconstructive'],
      explanation: 'Paragraph A: "Memory is not a video recording... it is an act of reconstruction".',
    }),
    q({
      passageNumber: 2,
      type: 'Summary Completion',
      groupId: 'p2-summary',
      groupInstruction: 'Complete the summary below using words from Reading Passage 2. Write NO MORE THAN TWO WORDS for each answer.',
      groupContext: 'Urban memory is a form of 18. __________ rather than a fixed recording. In Lisbon, researchers found that 19. __________ was a more dependable trigger of episodic recall than photographs. When neighbourhoods are redeveloped, the loss of familiar landmarks can weaken 20. __________, although digital archives offer partial compensation. In Rotterdam, planners drew on 21. __________ alongside archival photographs to guide restoration.',
      prompt: 'Blank 19',
      correctAnswers: ['smell'],
      acceptedAnswers: ['scent', 'olfactory samples'],
      explanation: 'Paragraph B: "Smell proved the most dependable trigger of episodic detail".',
    }),
    q({
      passageNumber: 2,
      type: 'Summary Completion',
      groupId: 'p2-summary',
      groupInstruction: 'Complete the summary below using words from Reading Passage 2. Write NO MORE THAN TWO WORDS for each answer.',
      groupContext: 'Urban memory is a form of 18. __________ rather than a fixed recording. In Lisbon, researchers found that 19. __________ was a more dependable trigger of episodic recall than photographs. When neighbourhoods are redeveloped, the loss of familiar landmarks can weaken 20. __________, although digital archives offer partial compensation. In Rotterdam, planners drew on 21. __________ alongside archival photographs to guide restoration.',
      prompt: 'Blank 20',
      correctAnswers: ['collective memory'],
      acceptedAnswers: ['shared references'],
      explanation: 'Paragraph D refers to weakening "the shared references that allow a community to recollect events together"; F uses "collective memory".',
    }),
    q({
      passageNumber: 2,
      type: 'Summary Completion',
      groupId: 'p2-summary',
      groupInstruction: 'Complete the summary below using words from Reading Passage 2. Write NO MORE THAN TWO WORDS for each answer.',
      groupContext: 'Urban memory is a form of 18. __________ rather than a fixed recording. In Lisbon, researchers found that 19. __________ was a more dependable trigger of episodic recall than photographs. When neighbourhoods are redeveloped, the loss of familiar landmarks can weaken 20. __________, although digital archives offer partial compensation. In Rotterdam, planners drew on 21. __________ alongside archival photographs to guide restoration.',
      prompt: 'Blank 21',
      correctAnswers: ['oral accounts'],
      acceptedAnswers: ['residents’ oral accounts', 'oral histories', 'residents’ testimony'],
      explanation: 'Paragraph F: "planners combined archival photographs with residents’ oral accounts".',
    }),

    // Q22-24 Yes / No / Not Given
    q({
      passageNumber: 2,
      type: 'Yes / No / Not Given',
      groupId: 'p2-yng',
      groupInstruction: 'Do the following statements agree with the claims of the writer in Reading Passage 2? Write YES, NO or NOT GIVEN.',
      prompt: 'The writer believes photographs alone give an incomplete picture of how a city is remembered.',
      correctAnswers: ['YES'],
      explanation: 'Paragraph B concludes that "visual archives alone capture only part of how a city is remembered".',
    }),
    q({
      passageNumber: 2,
      type: 'Yes / No / Not Given',
      groupId: 'p2-yng',
      groupInstruction: 'Do the following statements agree with the claims of the writer in Reading Passage 2? Write YES, NO or NOT GIVEN.',
      prompt: 'The writer argues that demolishing a landmark completely erases the memories attached to it.',
      correctAnswers: ['NO'],
      explanation: 'Paragraph D states demolishing a building "does not wipe out the memories attached to it".',
    }),
    q({
      passageNumber: 2,
      type: 'Yes / No / Not Given',
      groupId: 'p2-yng',
      groupInstruction: 'Do the following statements agree with the claims of the writer in Reading Passage 2? Write YES, NO or NOT GIVEN.',
      prompt: 'The writer thinks memory-sensitive design should be limited to historic city centres.',
      correctAnswers: ['NOT GIVEN'],
      explanation: 'The passage gives examples of planning applications but never restricts them to historic centres.',
    }),

    // Q25-26 Short Answer Questions
    q({
      passageNumber: 2,
      type: 'Short Answer Questions',
      groupId: 'p2-saq',
      groupInstruction: 'Answer the questions below using NO MORE THAN TWO WORDS from the passage.',
      prompt: 'In which city did Mira Halvorsen conduct her 2018 study?',
      correctAnswers: ['Lisbon'],
      explanation: 'Paragraph B: "a 2018 study of long-term residents of Lisbon".',
    }),
    q({
      passageNumber: 2,
      type: 'Short Answer Questions',
      groupId: 'p2-saq',
      groupInstruction: 'Answer the questions below using NO MORE THAN TWO WORDS from the passage.',
      prompt: 'What term does the passage use for a city seen as layers of accumulated history?',
      correctAnswers: ['urban palimpsest'],
      acceptedAnswers: ['palimpsest'],
      explanation: 'Paragraph A: "A city can be read as an urban palimpsest".',
    }),

    // PASSAGE 3 — Q27-29 Matching Features
    q({
      passageNumber: 3,
      type: 'Matching Features',
      groupId: 'p3-features',
      groupInstruction: 'Match each statement (27–29) with one of the features A–E from Reading Passage 3.',
      groupContext: 'A. the Alvin expedition (1977)\nB. Riftia pachyptila\nC. Lost City vent field\nD. Martin and Russell\nE. International Seabed Authority',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'the Alvin expedition (1977)',
        'Riftia pachyptila',
        'Lost City vent field',
        'Martin and Russell',
        'International Seabed Authority',
      ]),
      prompt: 'Proposed that natural ion gradients in alkaline vents could have powered early metabolism.',
      correctAnswers: ['D'],
      explanation: 'Paragraph D: "The geologists Martin and Russell have argued that such pores, with their natural proton gradients...".',
    }),
    q({
      passageNumber: 3,
      type: 'Matching Features',
      groupId: 'p3-features',
      groupInstruction: 'Match each statement (27–29) with one of the features A–E from Reading Passage 3.',
      groupContext: 'A. the Alvin expedition (1977)\nB. Riftia pachyptila\nC. Lost City vent field\nD. Martin and Russell\nE. International Seabed Authority',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'the Alvin expedition (1977)',
        'Riftia pachyptila',
        'Lost City vent field',
        'Martin and Russell',
        'International Seabed Authority',
      ]),
      prompt: 'A vent system where serpentinisation generates hydrogen and methane rather than black smoke.',
      correctAnswers: ['C'],
      explanation: 'Paragraph D describes Lost City as an alkaline system where serpentinisation produces hydrogen and methane.',
    }),
    q({
      passageNumber: 3,
      type: 'Matching Features',
      groupId: 'p3-features',
      groupInstruction: 'Match each statement (27–29) with one of the features A–E from Reading Passage 3.',
      groupContext: 'A. the Alvin expedition (1977)\nB. Riftia pachyptila\nC. Lost City vent field\nD. Martin and Russell\nE. International Seabed Authority',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'the Alvin expedition (1977)',
        'Riftia pachyptila',
        'Lost City vent field',
        'Martin and Russell',
        'International Seabed Authority',
      ]),
      prompt: 'An organism with no digestive tract that relies entirely on internal symbiotic bacteria.',
      correctAnswers: ['B'],
      explanation: 'Paragraph C: "The giant tube worm Riftia pachyptila has neither mouth nor digestive tract".',
    }),

    // Q30-32 Matching Sentence Endings
    q({
      passageNumber: 3,
      type: 'Matching Sentence Endings',
      groupId: 'p3-endings',
      groupInstruction: 'Complete each sentence with the correct ending, A–E, below.',
      groupContext: 'A. oxidising hydrogen sulphide rather than by photosynthesis.\nB. was first observed during a descent to the Galápagos Rift.\nC. is heated to around 400 °C and dissolves minerals from the rock.\nD. can be cultivated easily in surface laboratories.\nE. disturbance from deep-sea mining could cause irreversible ecological loss.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'oxidising hydrogen sulphide rather than by photosynthesis.',
        'was first observed during a descent to the Galápagos Rift.',
        'is heated to around 400 °C and dissolves minerals from the rock.',
        'can be cultivated easily in surface laboratories.',
        'disturbance from deep-sea mining could cause irreversible ecological loss.',
      ]),
      prompt: 'Seawater that seeps into fractures in the oceanic crust near magma',
      correctAnswers: ['C'],
      explanation: 'Paragraph B describes seawater heated to roughly 400 °C that dissolves metals and sulphur.',
    }),
    q({
      passageNumber: 3,
      type: 'Matching Sentence Endings',
      groupId: 'p3-endings',
      groupInstruction: 'Complete each sentence with the correct ending, A–E, below.',
      groupContext: 'A. oxidising hydrogen sulphide rather than by photosynthesis.\nB. was first observed during a descent to the Galápagos Rift.\nC. is heated to around 400 °C and dissolves minerals from the rock.\nD. can be cultivated easily in surface laboratories.\nE. disturbance from deep-sea mining could cause irreversible ecological loss.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'oxidising hydrogen sulphide rather than by photosynthesis.',
        'was first observed during a descent to the Galápagos Rift.',
        'is heated to around 400 °C and dissolves minerals from the rock.',
        'can be cultivated easily in surface laboratories.',
        'disturbance from deep-sea mining could cause irreversible ecological loss.',
      ]),
      prompt: 'Unlike surface ecosystems, the bacteria at vent communities obtain energy by',
      correctAnswers: ['A'],
      explanation: 'Paragraph C: chemosynthetic bacteria "oxidise hydrogen sulphide and use the released energy to fix carbon".',
    }),
    q({
      passageNumber: 3,
      type: 'Matching Sentence Endings',
      groupId: 'p3-endings',
      groupInstruction: 'Complete each sentence with the correct ending, A–E, below.',
      groupContext: 'A. oxidising hydrogen sulphide rather than by photosynthesis.\nB. was first observed during a descent to the Galápagos Rift.\nC. is heated to around 400 °C and dissolves minerals from the rock.\nD. can be cultivated easily in surface laboratories.\nE. disturbance from deep-sea mining could cause irreversible ecological loss.',
      options: MCQ_SINGLE_OPTIONS(['A', 'B', 'C', 'D', 'E'], [
        'oxidising hydrogen sulphide rather than by photosynthesis.',
        'was first observed during a descent to the Galápagos Rift.',
        'is heated to around 400 °C and dissolves minerals from the rock.',
        'can be cultivated easily in surface laboratories.',
        'disturbance from deep-sea mining could cause irreversible ecological loss.',
      ]),
      prompt: 'Because many vent species are endemic to a single ridge,',
      correctAnswers: ['E'],
      explanation: 'Paragraph E links endemism to the risk of irreversible disturbance from seabed mining.',
    }),

    // Q33-35 Sentence Completion
    q({
      passageNumber: 3,
      type: 'Sentence Completion',
      groupId: 'p3-sentence',
      groupInstruction: 'Complete the sentences below using NO MORE THAN TWO WORDS from the passage.',
      prompt: 'Giant tube worms transport oxygen and sulphide using a specialised form of __________.',
      correctAnswers: ['haemoglobin'],
      acceptedAnswers: ['hemoglobin'],
      explanation: 'Paragraph C: "A specialised haemoglobin in its blood binds oxygen and toxic sulphide simultaneously".',
    }),
    q({
      passageNumber: 3,
      type: 'Sentence Completion',
      groupId: 'p3-sentence',
      groupInstruction: 'Complete the sentences below using NO MORE THAN TWO WORDS from the passage.',
      prompt: 'Metal sulphides precipitate when hot vent fluid meets cold seawater, building structures known as __________.',
      correctAnswers: ['chimneys'],
      acceptedAnswers: ['black smokers'],
      explanation: 'Paragraph B: "Metal sulphides precipitate on contact, building towering chimney structures".',
    }),
    q({
      passageNumber: 3,
      type: 'Sentence Completion',
      groupId: 'p3-sentence',
      groupInstruction: 'Complete the sentences below using NO MORE THAN TWO WORDS from the passage.',
      prompt: 'The Lost City field is associated with the geochemical process of __________.',
      correctAnswers: ['serpentinisation'],
      acceptedAnswers: ['serpentinization'],
      explanation: 'Paragraph D: "a reaction between seawater and mantle rock known as serpentinisation".',
    }),

    // Q36-37 Note Completion
    q({
      passageNumber: 3,
      type: 'Note Completion',
      groupId: 'p3-notes',
      groupInstruction: 'Complete the notes below using NO MORE THAN TWO WORDS from the passage.',
      groupContext: 'Hydrothermal Vents — Field Notes\nLocation: Galápagos Rift, approx. 2,500 m depth\nEnergy source: chemosynthesis based on 36. __________\nSymbiosis: bacteria housed in the worm’s 37. __________',
      prompt: 'Blank 36',
      correctAnswers: ['hydrogen sulphide'],
      acceptedAnswers: ['hydrogen sulfide', 'sulphide', 'sulfide'],
      explanation: 'Paragraph C: chemosynthetic bacteria "oxidise hydrogen sulphide".',
    }),
    q({
      passageNumber: 3,
      type: 'Note Completion',
      groupId: 'p3-notes',
      groupInstruction: 'Complete the notes below using NO MORE THAN TWO WORDS from the passage.',
      groupContext: 'Hydrothermal Vents — Field Notes\nLocation: Galápagos Rift, approx. 2,500 m depth\nEnergy source: chemosynthesis based on 36. __________\nSymbiosis: bacteria housed in the worm’s 37. __________',
      prompt: 'Blank 37',
      correctAnswers: ['trophosome'],
      explanation: 'Paragraph C: bacteria are housed "in an internal organ called the trophosome".',
    }),

    // Q38 Table Completion
    q({
      passageNumber: 3,
      type: 'Table Completion',
      groupId: 'p3-table',
      groupInstruction: 'Complete the table below using NO MORE THAN TWO WORDS from the passage.',
      groupContext: 'Feature | Black smokers | Alkaline vents (Lost City)\nFluid temperature | approx. 400 °C | moderate (40–90 °C)\nPrincipal output | metal sulphides | 38. __________ and methane',
      prompt: 'Blank 38',
      correctAnswers: ['hydrogen'],
      explanation: 'Paragraph D: serpentinisation at Lost City "produces hydrogen and methane".',
    }),

    // Q39 Flow-chart Completion
    q({
      passageNumber: 3,
      type: 'Flow-chart Completion',
      groupId: 'p3-flow',
      groupInstruction: 'Complete the flow-chart below using NO MORE THAN TWO WORDS from the passage.',
      groupContext: 'Formation of a black smoker:\nSeawater enters cracks in the crust → heated by 39. __________ → dissolves metal ions → emerges and precipitates sulphides',
      prompt: 'Blank 39',
      correctAnswers: ['magma'],
      acceptedAnswers: ['underlying magma', 'molten rock'],
      explanation: 'Paragraph B: seawater is heated "close to magma" before dissolving metals.',
    }),

    // Q40 Diagram Labelling
    q({
      passageNumber: 3,
      type: 'Diagram Labelling',
      groupId: 'p3-diagram',
      groupInstruction: 'Label the diagram below using NO MORE THAN TWO WORDS from the passage.',
      groupContext: 'Cross-section of Riftia pachyptila:\nOuter tube → plume (absorbs oxygen and sulphide) → 40. __________ (contains symbiotic bacteria)',
      prompt: 'Blank 40',
      correctAnswers: ['trophosome'],
      explanation: 'Paragraph C: the internal organ containing symbiotic bacteria is the trophosome.',
    }),
  ];
}

async function seed() {
  await connectDB();

  for (const account of DEMO_ACCOUNTS) {
    await User.findOneAndUpdate(
      { email: account.email },
      {
        $set: {
          name: account.name,
          role: account.role,
          active: true,
          passwordHash: await User.hashPassword(account.password),
        },
      },
      { upsert: true, new: true }
    );
  }
  const admin = await User.findOne({ email: DEMO_ACCOUNTS[0].email });
  const student = await User.findOne({ email: DEMO_ACCOUNTS[1].email });
  const student2 = await User.findOne({ email: DEMO_ACCOUNTS[2].email });

  const sampleTitle = 'IELTS Academic Reading — Full Mock Test 01';
  await ReadingTest.deleteMany({ title: sampleTitle });

  const test = await ReadingTest.create({
    title: sampleTitle,
    description:
      'A full-length IELTS Academic Reading practice examination featuring three passages and forty questions across all fifteen IELTS question types. Follow the standard instructions and complete within 60 minutes.',
    durationMinutes: 60,
    status: 'published',
    createdBy: admin._id,
    publishedAt: new Date(),
  });

  await replaceTestContent(test._id, {
    passages: PASSAGES,
    questions: buildSampleQuestions(),
  });

  // Seed one realistic completed attempt computed entirely by the server evaluator.
  const questions = await Question.find({ testId: test._id }).sort({ number: 1 }).lean();
  const keys = await AnswerKey.find({ testId: test._id }).lean();
  const keyByQ = new Map(keys.map((k) => [String(k.questionId), k]));
  const now = Date.now();
  const startedAt = new Date(now - 44 * 60 * 1000);
  const deadline = new Date(startedAt.getTime() + 60 * 60 * 1000);
  const submittedAt = new Date(now - 16 * 60 * 1000);

  const demoAttempt = await ExamAttempt.create({
    studentId: student._id,
    studentName: student.name,
    studentEmail: student.email,
    testId: test._id,
    testTitle: test.title,
    status: 'completed',
    startedAt,
    deadline,
    submittedAt,
    totalQuestions: 40,
  });

  const wrongNumbers = new Set([3, 9, 17, 24, 31, 38]);
  const blankNumbers = new Set([11, 12, 26, 34, 39, 40]);
  for (const q of questions) {
    if (blankNumbers.has(q.number)) continue;
    const key = keyByQ.get(String(q._id));
    const correct = key?.correctAnswers?.[0] || '';
    const answer = wrongNumbers.has(q.number)
      ? q.answerFormat === 'multiple'
        ? ['A', 'D']
        : q.answerFormat === 'text'
        ? 'incorrect response'
        : 'NOT GIVEN'
      : q.answerFormat === 'multiple'
      ? key.correctAnswers
      : correct;
    await StudentResponse.create({
      attemptId: demoAttempt._id,
      questionId: q._id,
      passageId: q.passageId,
      number: q.number,
      answer,
      answeredAt: submittedAt,
      isCorrect: false,
    });
  }
  await evaluateAttempt(demoAttempt, questions, 'completed');

  // Second student attempt with a time expiry to demonstrate status reporting.
  const demoAttempt2 = await ExamAttempt.create({
    studentId: student2._id,
    studentName: student2.name,
    studentEmail: student2.email,
    testId: test._id,
    testTitle: test.title,
    status: 'completed',
    startedAt: new Date(now - 3 * 24 * 60 * 60 * 1000),
    deadline: new Date(now - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
    totalQuestions: 40,
  });
  for (const q of questions.slice(0, 22)) {
    const key = keyByQ.get(String(q._id));
    await StudentResponse.create({
      attemptId: demoAttempt2._id,
      questionId: q._id,
      passageId: q.passageId,
      number: q.number,
      answer: q.answerFormat === 'multiple' ? key.correctAnswers : key.correctAnswers[0],
      answeredAt: demoAttempt2.startedAt,
      isCorrect: false,
    });
  }
  await evaluateAttempt(demoAttempt2, questions, 'time_expired');

  console.log('Seed complete.');
  console.log('Demo accounts:');
  for (const a of DEMO_ACCOUNTS) console.log(`  ${a.role.padEnd(7)} | ${a.email} | ${a.password}`);
  console.log(`Sample test: ${test.title} (3 passages, ${questions.length} questions, published)`);
  await process.exit(0);
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
