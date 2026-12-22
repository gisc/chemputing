/* Chemputing learning ladder content.
   Four spiral strands revisit the same big ideas at every stage, each time deeper:
   A  Matter & Data        (what things are made of  <->  how computers represent things)
   B  Change & Code        (reactions & processes   <->  algorithms & programs)
   C  Patterns & Predictions (models              <->  data, machine learning)
   D  Trust & Tomorrow     (safety & sustainability <->  cyber safety, trusted records, future computing)
*/
window.STRANDS = {
  A:{name:"Matter & Data", icon:"🧊", chem:"Particles, properties, materials", comp:"Data, representation, abstraction"},
  B:{name:"Change & Code", icon:"🔁", chem:"Changes, reactions, processes", comp:"Algorithms, programs, debugging"},
  C:{name:"Patterns & Predictions", icon:"🔍", chem:"Patterns, models, predictions", comp:"Data, models that learn"},
  D:{name:"Trust & Tomorrow", icon:"🛡️", chem:"Safety, sustainability, ethics", comp:"Cyber safety, trusted records, new kinds of computers"}
};

window.VALUES = [
  {k:"H", icon:"🤝", name:"Honesty", text:"Record what really happened, in the lab and in your data. Never fake results or fiddle with records."},
  {k:"E", icon:"💗", name:"Empathy", text:"Think about who is helped and who could be hurt by a chemical, an app or an AI."},
  {k:"A", icon:"🦺", name:"Accountability & safety", text:"Take care of yourself and others: goggles on, passwords private, a human checks the machine."},
  {k:"R", icon:"🌏", name:"Respect", text:"Respect people's privacy, ideas and cultures, and give credit to others' work."},
  {k:"T", icon:"🌱", name:"Thoughtful stewardship", text:"Use energy, water and materials wisely so our planet and future generations can thrive."}
];

window.STAGES = [
 {id:1, name:"Little Explorers", grades:"Grades 1–3 · Primary 1–3 · Ages 6–9", color:"s1", img:"assets/img/stage1.webp",
  tagline:"Notice, sort, follow steps and play safe at home.",
  focus:"Wonder and play. Everyday materials at home, simple step-by-step instructions, spotting patterns, and being kind and safe.",
  ct:"Sorting and classifying, sequencing, simple patterns, unplugged coding with arrows.",
  modules:[
  {id:"1A", strand:"A", emoji:"🧊", title:"Ice Pop Detectives", q:"Why does my ice pop drip on a hot day?",
   chem:"Solids, liquids and gases", comp:"Sorting things into groups (data)", ct:"Classifying",
   life:["Ice pops melt in your hand, water boils in the kettle, steam fogs the bathroom mirror.","Your toy box, laundry and the fridge are all sorted into groups."],
   activity:{type:"sort", title:"Sort it out!", how:"Tap a thing, then tap the group it belongs to. Can you sort them all?",
     bins:[{id:"s",label:"Solid",emoji:"🧱"},{id:"l",label:"Liquid",emoji:"💧"},{id:"g",label:"Gas",emoji:"💨"}],
     items:[["🧊","Ice cube","s"],["🥛","Milk","l"],["🎈","Air in a balloon","g"],["🪨","Pebble","s"],["🍯","Honey","l"],["♨️","Steam","g"],["🧃","Juice","l"],["🥄","Spoon","s"],["🫧","Bubbles' air","g"],["🧸","Teddy","s"]]},
   handson:["Freeze juice in a cup. Check it every 30 minutes as it melts. Draw what you see.","Sort your socks by colour, then by size. Same socks, different groups!"],
   world:["Food factories freeze ice cream fast so it stays smooth.","Computers sort huge piles of information, like online shops sorting toys by type."],
   values:{good:"Sorting helps us recycle and find things quickly.",risk:"Hot water and steam can burn.",safe:"Always ask a grown-up before using the kettle or stove."},
   reflect:"What did you sort today at home? What groups did you use?",
   careers:"Food scientist, librarian, data sorter"},
  {id:"1B", strand:"B", emoji:"🤖", title:"Robot Chef", q:"How do I tell a robot to make a snack?",
   chem:"Mixing and dissolving", comp:"Algorithms: clear steps in order", ct:"Sequencing, debugging",
   life:["Recipes are step-by-step instructions.","Sugar 'disappears' in water when you stir it. It dissolves!"],
   activity:{type:"robot", title:"Help Robo reach the fridge", how:"Tap arrows to build Robo's program. Avoid the hot stove 🔥. Press Run. If Robo bumps into trouble, debug and try again!",
     size:5, start:[0,0], goal:[4,4], goalEmoji:"🧊", walls:[[1,1],[2,1],[3,3],[1,3]], hazards:[[3,1],[2,3]], robot:"🤖"},
   activity2:{type:"sequence", title:"Make a fruit juice ice pop", how:"Put the steps in the right order using the arrows.",
     steps:["Wash your hands","Pour juice into the mould","Put in the stick","Put the mould in the freezer","Wait a few hours","Pull out your ice pop and enjoy!"]},
   handson:["Play 'Robot Chef': one person is the robot and can only follow exact words.","With a grown-up, stir sugar into warm and cold water. Which dissolves faster?"],
   world:["Robots in factories follow exact steps to bake bread and bottle drinks.","Chefs and chemists both write careful recipes so anyone can repeat them."],
   values:{good:"Clear instructions help everyone, including people who are new.",risk:"A robot does exactly what you say, even if it's a mistake.",safe:"Test your steps and fix (debug) mistakes before anyone gets hurt."},
   reflect:"Write the steps for brushing your teeth. Could a robot follow them?",
   careers:"Robot engineer, chef, food technologist"},
  {id:"1C", strand:"C", emoji:"🍓", title:"Teach Robo Fruits", q:"How does a computer learn what a fruit is?",
   chem:"Colours and properties of materials", comp:"Machines learn from examples (AI)", ct:"Pattern spotting",
   life:["Phones can recognise faces and photos.","You learned what an apple is by seeing lots of apples!"],
   activity:{type:"teach", title:"Be Robo's teacher", how:"Pick examples to teach Robo. Then test Robo on a whole basket. Start with just two or three. What does Robo get wrong?",
     features:["colour","shape","size"],
     train:[["🍎","Apple",{colour:"red",shape:"round",size:"medium"}],["🍏","Apple",{colour:"green",shape:"round",size:"medium"}],["🍌","Banana",{colour:"yellow",shape:"long",size:"medium"}],["🍓","Strawberry",{colour:"red",shape:"heart",size:"small"}],["🍇","Grape",{colour:"purple",shape:"round",size:"small"}],["🍋","Lemon",{colour:"yellow",shape:"oval",size:"medium"}],["🍉","Watermelon",{colour:"green",shape:"round",size:"big"}],["🫐","Blueberry",{colour:"blue",shape:"round",size:"small"}]],
     test:[["🍎","Apple",{colour:"red",shape:"round",size:"medium"}],["🍓","Strawberry",{colour:"red",shape:"heart",size:"small"}],["🍌","Banana",{colour:"yellow",shape:"long",size:"medium"}],["🍉","Watermelon",{colour:"green",shape:"round",size:"big"}],["🍋","Lemon",{colour:"yellow",shape:"oval",size:"medium"}],["🍇","Grape",{colour:"purple",shape:"round",size:"small"}],["🍏","Apple",{colour:"green",shape:"round",size:"medium"}],["🫐","Blueberry",{colour:"blue",shape:"round",size:"small"}]]},
   handson:["Play 'Guess my fruit': describe colour, shape and size only. Can a friend guess it?","Look at a fruit with a magnifying glass. What new details do you notice?"],
   world:["Supermarkets use cameras with AI to check if fruit is ripe or bruised.","Farmers use AI to spot sick plants early."],
   values:{good:"AI can help farmers grow more food with less waste.",risk:"AI can be wrong when it has learned from too few or unfair examples.",safe:"Teach AI with many good examples, and let people double-check it."},
   reflect:"When Robo made a mistake, what did you do to help it learn?",
   careers:"AI trainer, farmer, quality checker"},
  {id:"1D", strand:"D", emoji:"🔗", title:"The Promise Chain", q:"How can we make sure no one secretly changes our class records?",
   chem:"Reduce, reuse, recycle materials", comp:"Linked records (seed idea for blockchain)", ct:"Spotting changes",
   life:["Your class keeps a recycling chart.","Paper chains: each loop holds on to the one before."],
   activity:{type:"chain", mode:"kid", title:"Build the class recycling chain", how:"Add today's recycling to the chain. Each link gets a picture 'fingerprint' made from what is written in it AND the link before. Then try sneakily changing an old link. What happens to the chain?",
     start:["Mon: 5 cans","Tue: 8 bottles","Wed: 3 boxes"]},
   handson:["Make a real paper chain. Write one good deed on each loop.","Rinse and sort your family's recyclables for a week. Count them!"],
   world:["Big companies keep shared records that cannot be secretly changed, so everyone can trust them.","Recycled bottles can be turned into new bottles, T-shirts and playground floors."],
   values:{good:"Honest records help everyone trust each other.",risk:"Some cleaning products are dangerous if mixed or swallowed.",safe:"Only grown-ups handle cleaning products. Never mix them. Keep labels on bottles."},
   reflect:"Why is it unfair if someone secretly changes a record?",
   careers:"Recycling engineer, record keeper, environmental scientist"}
 ]},
 {id:2, name:"Young Investigators", grades:"Grades 4–6 · Primary 4–6 · Ages 9–12", color:"s2", img:"assets/img/stage2.webp",
  tagline:"Test, measure, code with conditions and ask 'what if?'",
  focus:"Fair tests and measurements. Acids and alkalis at home, sensors and block coding with IF-THEN and loops, decision trees, and first ideas of quantum chance.",
  ct:"Conditions, loops, variables, decision trees, data tables.",
  modules:[
  {id:"2A", strand:"A", emoji:"🥬", title:"Cabbage Colour Lab", q:"Can red cabbage juice tell if lemon juice is an acid?",
   chem:"Acids, alkalis and indicators (pH)", comp:"Colours as numbers (RGB data)", ct:"Measuring, recording data",
   life:["Lemon, vinegar and soft drinks taste sour. They are acidic.","Soap and baking soda are alkaline."],
   activity:{type:"indicator", title:"Test household liquids", how:"First predict: acid, neutral or alkali? Then pour cabbage juice in. See the colour and the RGB numbers a phone camera would read.",
     liquids:[["🍋","Lemon juice",2.2],["🫙","Vinegar",2.8],["🥤","Soda",3.2],["🍅","Tomato",4.5],["💧","Tap water",7],["🥛","Milk",6.7],["🧂","Salt water",7],["🧁","Baking soda",8.4],["🧼","Soap",10],["🥚","Egg white",8.9]]},
   handson:["Make red cabbage indicator with an adult: chop, soak in hot water, strain.","Use a free colour-picker app to read the RGB numbers of each cup."],
   world:["Swimming pool staff test pH to keep water safe for skin and eyes.","Farmers test soil pH. Robot sensors in vertical farms check it all day."],
   values:{good:"Testing helps keep water, food and soil healthy.",risk:"Strong acids and alkalis (like drain cleaner) burn skin and eyes.",safe:"Wear goggles, never taste lab liquids, and only test safe kitchen items with an adult."},
   reflect:"Which result surprised you? How could you make your test fairer?",
   careers:"Water quality officer, agritech engineer, lab technician"},
  {id:"2B", strand:"B", emoji:"🌱", title:"Smart Plant Waterer", q:"Can I code a gadget to water my plant only when it's thirsty?",
   chem:"Water, evaporation and plant needs", comp:"IF–THEN conditions, loops, sensors", ct:"Conditions, variables, testing",
   life:["Plants droop when the soil dries out.","Taps, lights and air-cons can switch on by themselves using sensors."],
   activity:{type:"rules", title:"Program the waterer", how:"Set the rule: IF soil moisture is below your number THEN water for some seconds. Run 14 days of sunny and rainy weather. Keep the plant happy while saving water!"},
   handson:["Weigh a pot of soil each day to see how much water evaporates.","Build the waterer with a micro:bit, a moisture sensor and a small pump."],
   world:["Singapore's vertical farms use sensors and code to water crops and save space.","Smart irrigation in gardens and parks can cut water use a lot."],
   values:{good:"Smart sensors save water, which is precious in Singapore and many places.",risk:"A bug in the code could flood or dry out plants.",safe:"Test with small amounts first and keep a human check."},
   reflect:"What rule worked best? What would you change if it rained a lot?",
   careers:"Urban farmer, IoT developer, hydrologist"},
  {id:"2C", strand:"C", emoji:"♻️", title:"Recycling Robot Brain", q:"How could a robot sort recycling by asking questions?",
   chem:"Properties of materials: magnetic, floats, see-through", comp:"Decision trees (how some AI decides)", ct:"Decomposition, logic",
   life:["Recycling bins in your estate take paper, plastic, glass and metal.","You play '20 Questions' by asking yes/no questions."],
   activity:{type:"tree", title:"Build a sorting decision tree", how:"Choose the first question, then a question for each branch. Watch the items flow to bins. Can you sort all items correctly?",
     questions:[["magnetic","Is it magnetic?"],["seethrough","Is it see-through?"],["bendy","Is it bendy?"],["tears","Does it tear easily?"]],
     items:[["🥫","Steel can","metal",{magnetic:1,seethrough:0,bendy:0,tears:0}],["🍶","Glass jar","glass",{magnetic:0,seethrough:1,bendy:0,tears:0}],["🧴","Plastic bottle","plastic",{magnetic:0,seethrough:1,bendy:1,tears:0}],["📰","Newspaper","paper",{magnetic:0,seethrough:0,bendy:1,tears:1}],["📦","Cardboard","paper",{magnetic:0,seethrough:0,bendy:1,tears:1}],["🥤","Plastic cup","plastic",{magnetic:0,seethrough:1,bendy:1,tears:0}],["🔩","Steel bolt","metal",{magnetic:1,seethrough:0,bendy:0,tears:0}],["🫙","Glass bottle","glass",{magnetic:0,seethrough:1,bendy:0,tears:0}]],
     bins:{metal:"🔩 Metal",glass:"🫙 Glass",plastic:"🧴 Plastic",paper:"📰 Paper"}},
   handson:["Test 10 rubbish items with a magnet and a bowl of water. Make your own tree on paper.","Visit a recycling bin and count which items people put in the wrong place."],
   world:["Recycling plants use AI cameras and robot arms to pick out plastics and metals.","Magnets pull steel out of rubbish at waste plants."],
   values:{good:"Good sorting means more things get a second life.",risk:"If a robot learns from messy examples, it sorts badly, and dirty items spoil a whole batch.",safe:"Rinse items, check the rules, and test the robot with tricky items."},
   reflect:"Which item was trickiest? What question would you add?",
   careers:"Environmental engineer, AI engineer, materials scientist"},
  {id:"2D", strand:"D", emoji:"🪙", title:"Quantum Coin & Secret Codes", q:"Can a coin be heads AND tails at the same time?",
   chem:"Tiny particles behave in strange ways", comp:"Bits vs qubits; chance and secrets", ct:"Probability, prediction",
   life:["You flip a coin to decide who goes first.","You keep your passwords secret."],
   activity:{type:"coin", title:"Which coin is quantum?", how:"Two coins look the same, but one is a pretend quantum coin. Spin each one, then find the test that tells them apart."},
   handson:["Spin a real coin and stop it with your finger 20 times. Tally the results.","Make a secret code with your friend by shifting letters (A→C, B→D...)."],
   world:["Quantum computers use qubits that can be in a mix of 0 and 1.","Scientists hope quantum computers will help design new medicines and materials."],
   values:{good:"New technology can solve big problems like better batteries.",risk:"Secrets and passwords can be stolen if they're weak.",safe:"Use long passphrases, never share them, and tell an adult about strange messages."},
   reflect:"How is a spinning coin different from a flipped coin?",
   careers:"Quantum scientist, cybersecurity expert, mathematician"}
 ]},
 {id:3, name:"Makers & Modellers", grades:"Grades 7–8 · Secondary 1–2 · Ages 12–14", color:"s3", img:"assets/img/stage3.webp",
  tagline:"Build models of atoms and code, find patterns in data.",
  focus:"Particles, atoms and molecules. Text-based coding, data from sensors, simple classifiers, and how hash-linked records build trust.",
  ct:"Abstraction, decomposition, generalisation, algorithmic thinking (MOE's four CT components).",
  modules:[
  {id:"3A", strand:"A", emoji:"⚛️", title:"Molecule Builder", q:"What is water really made of, and how does a computer write it?",
   chem:"Atoms, molecules, formulas, bonding rules", comp:"Representing molecules as text (SMILES)", ct:"Abstraction",
   life:["Water, the CO₂ you breathe out, and the gas in the stove are all molecules.","Emojis are stored as codes; molecules can be too!"],
   activity:{type:"molecule", title:"Build the target molecule", how:"Tap atoms to add them to the tray. Each atom wants a certain number of bonds (the small number). Build the target, then check it!",
     targets:[{name:"Water",formula:"H2O",smiles:"O",atoms:{H:2,O:1},note:"Bent shape. Covers 71% of Earth's surface."},{name:"Carbon dioxide",formula:"CO2",smiles:"O=C=O",atoms:{C:1,O:2},note:"Two double bonds. A greenhouse gas."},{name:"Methane",formula:"CH4",smiles:"C",atoms:{C:1,H:4},note:"Natural gas for cooking. A strong greenhouse gas."},{name:"Ammonia",formula:"NH3",smiles:"N",atoms:{N:1,H:3},note:"Used to make fertiliser that feeds billions."},{name:"Ethanol",formula:"C2H6O",smiles:"CCO",atoms:{C:2,H:6,O:1},note:"In hand sanitiser."},{name:"Oxygen gas",formula:"O2",smiles:"O=O",atoms:{O:2},note:"What we breathe in."}]},
   handson:["Make molecules with marshmallows (atoms) and toothpicks (bonds).","Look up a molecule on PubChem and copy its SMILES string."],
   world:["Chemists search databases of millions of molecules by their SMILES strings.","AI models read SMILES to suggest new medicines."],
   values:{good:"Understanding CO₂ and methane helps us act on climate change.",risk:"Some molecules are harmful even in tiny amounts.",safe:"Read hazard labels and safety data sheets before using any chemical."},
   reflect:"Why do you think chemists invented a text code like SMILES for computers?",
   careers:"Chemist, cheminformatics specialist, climate scientist"},
  {id:"3B", strand:"B", emoji:"🌫️", title:"Code the Air Monitor", q:"Is the air near my school healthy to breathe today?",
   chem:"Air, pollutants and particles (PM2.5)", comp:"Variables, lists, loops, functions", ct:"Decomposition, algorithmic thinking",
   life:["During haze, you check the air quality before going out.","Weather apps show air quality numbers."],
   activity:{type:"code", title:"Write the air checker", how:"The sensor gave a list of hourly PM2.5 readings. Finish the function so it gives the right health message, and show the average. In Singapore, a PM2.5 average above 55 over a day is in the unhealthy range. Press Run to test.",
     starter:`// PM2.5 readings (micrograms per cubic metre) for 8 hours
const readings = [18, 22, 35, 41, 56, 38, 27, 20];

function checkAir(list) {
  let total = 0;
  for (const r of list) {
    total = total + r;   // add each reading
  }
  const avg = total / list.length;
  // TODO: if avg is above 55 return "Unhealthy: stay indoors"
  // otherwise return "Healthy: enjoy outside!"
  return "?";
}

console.log("Average:", 0);  // TODO: show the average
console.log(checkAir(readings));`,
     tests:"checkAir", check:"air"},
   handson:["Build a PM2.5 sensor with a microcontroller and log readings every 10 minutes.","Compare readings near a road and in a garden. Is it a fair test?"],
   world:["Environmental agencies publish air quality readings from sensor networks every hour.","Cities use air data to plan bus routes and green spaces."],
   values:{good:"Open air data helps people protect their health.",risk:"Faulty sensors or changed numbers can mislead people.",safe:"Calibrate sensors, share your method, and never change data to make it look better."},
   reflect:"How did breaking the problem into steps help you code it?",
   careers:"Environmental data scientist, software developer, public health officer"},
  {id:"3C", strand:"C", emoji:"🧪", title:"Float or Sink? Plastic Detective", q:"How can a machine tell different plastics apart?",
   chem:"Density; types of plastics (PET, PP, PE, PVC)", comp:"Simple classifiers, thresholds, accuracy", ct:"Generalisation",
   life:["Bottle caps float but bottles sink in water.","Recycling codes ♳ ♴ ♵ are on the bottom of plastic items."],
   activity:{type:"boundary", title:"Set the sorting threshold", how:"Each dot is a plastic flake. Slide the line so the machine labels everything left of it 'floats' and right of it 'sinks'. Then switch to salty water. What changes?"},
   handson:["Drop small pieces of a bottle (PET) and its cap (PP) into water, then salty water.","Record which ones float. Make a table and a chart."],
   world:["Recycling plants use float-sink tanks and infrared cameras to separate plastics.","Engineers measure accuracy to see how often a machine is right."],
   values:{good:"Separating plastics properly lets them be recycled into new products.",risk:"Mislabelled data trains a machine to make mistakes; microplastics harm sea life.",safe:"Check data quality, measure accuracy, and reduce single-use plastic."},
   reflect:"Why did the best line move in salty water? What does that teach you about machines and data?",
   careers:"Polymer scientist, recycling technologist, machine learning engineer"},
  {id:"3D", strand:"D", emoji:"⛓️", title:"Recycle Chain (Blockchain)", q:"How can strangers trust a record of where plastic came from?",
   chem:"Life cycle of materials", comp:"Hash functions and blockchain", ct:"Abstraction, pattern recognition",
   life:["Apps let you collect points for recycling.","You can track your parcel step by step."],
   activity:{type:"chain", mode:"sha", title:"Mine a recycling blockchain", how:"Each block stores a record and the fingerprint (SHA-256 hash) of the block before it. 'Mine' a block by finding a number (nonce) that makes its hash start with 00. Then tamper with an old block and watch the chain break.",
     start:["Collected 120 kg PET at Block 5 HDB","Sorted 115 kg clean PET flakes","Made 3,000 recycled bottles"]},
   handson:["Pass a 'ledger' notebook around the class. Everyone signs each new line.","Try an online SHA-256 tool: change one letter and compare the hashes."],
   world:["Some recycling and plastic-credit schemes record collections on blockchains.","Diamonds and food can be traced from origin to shop with shared ledgers."],
   values:{good:"Traceable records help stop fraud and greenwashing.",risk:"Some blockchains use lots of energy; records can't easily be deleted, so privacy matters.",safe:"Choose energy-efficient designs and never put personal data on a public chain."},
   reflect:"Why does changing one old block break all the blocks after it?",
   careers:"Blockchain developer, supply chain analyst, sustainability officer"}
 ]},
 {id:4, name:"Analysts & Problem Solvers", grades:"Grades 9–10 · Secondary 3–4/5 · Ages 14–16", color:"s4", img:"assets/img/stage4.webp",
  tagline:"Simulate, analyse and train models for real problems.",
  focus:"Reaction rates, quantitative chemistry and water treatment. Simulation, data cleaning, machine learning with bias, qubits and quantum-safe secrets.",
  ct:"Modelling and simulation, data analysis, evaluating algorithms, ethical reasoning.",
  modules:[
  {id:"4A", strand:"A", emoji:"💥", title:"Reaction Rate Simulator", q:"Why does food cook faster in a pressure cooker and spoil slower in the fridge?",
   chem:"Collision theory: temperature, concentration, catalysts", comp:"Computer simulation and models", ct:"Modelling, abstraction",
   life:["Fridges slow down food spoiling.","Enzymes in washing powder clean better in warm water."],
   activity:{type:"particles", title:"Run the particle simulation", how:"Pick a set-up and watch for 5 seconds while the products are counted. Then change one thing and compare. Which change speeds up the reaction most?"},
   handson:["Drop an effervescent tablet into cold, warm and hot water. Time the fizz.","Plot your times on a graph, then compare with the simulation."],
   world:["Catalytic converters in cars speed up reactions that clean exhaust gas.","Chemical engineers simulate reactors on computers before building them."],
   values:{good:"Simulations let us test dangerous reactions safely on a screen.",risk:"Runaway reactions in factories have caused disasters.",safe:"Engineers use simulations, sensors and shutdown systems, and follow safety rules strictly."},
   reflect:"What did the simulation leave out compared with a real reaction?",
   careers:"Chemical engineer, process safety engineer, simulation developer"},
  {id:"4B", strand:"B", emoji:"⚗️", title:"Titration Lab: Data & Robot", q:"How do labs make sure test results are trustworthy?",
   chem:"Titration, moles and concentration", comp:"Functions, data validation, robot control", ct:"Algorithmic thinking, debugging",
   life:["Your bottled water label lists what's in it.","Lab tests check food and medicine quality."],
   activity:{type:"code", title:"Clean the titration data", how:"Students did 6 titrations. One is an outlier. Write code that ignores results more than 0.20 cm³ from the median, then averages the rest (the concordant titres).",
     starter:`// Volumes of acid used (cm3) in 6 titration runs
const titres = [24.10, 24.05, 25.40, 24.15, 24.00, 24.10];

function median(list) {
  const s = [...list].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function concordantAverage(list) {
  const med = median(list);
  // TODO: keep only values within 0.20 of med (use Math.abs)
  const good = list;
  // TODO: return the average of good, rounded to 2 decimals
  return 0;
}

console.log("Median:", median(titres));
console.log("Concordant average:", concordantAverage(titres));`,
     tests:"concordantAverage", check:"titre"},
   activity2:{type:"titrate", title:"Teach a lab robot to titrate", how:"A robot arm adds alkali to an acid and must stop exactly at neutral. It cannot see the answer. It can only sense pH, think and act. Tune its rules so it is both precise and quick."},
   handson:["In the school lab with your teacher, titrate vinegar with dilute sodium hydroxide, or try a virtual titration.","Record repeats and decide which are concordant before you calculate."],
   world:["Water treatment labs run quality checks thousands of times a year.","Lab robots measure and pour liquids day and night, using sensors to correct themselves.","Pharmaceutical labs must keep tamper-evident, audited records of every test."],
   values:{good:"Careful data checks protect public health.",risk:"Deleting 'inconvenient' results without a reason is cheating, and can hurt people.",safe:"State your rule before you look at results, and keep all raw data."},
   reflect:"When is it fair to leave out a result? When is it dishonest?",
   careers:"Analytical chemist, lab robotics engineer, quality control scientist, data engineer"},
  {id:"4C", strand:"C", emoji:"🚰", title:"Train a Water-Safety AI", q:"Can an AI decide if water is safe to drink?",
   chem:"pH, turbidity and water treatment", comp:"Machine learning (k-nearest neighbours), bias", ct:"Evaluation, generalisation",
   life:["You trust tap water to be safe.","Apps recommend videos using machine learning."],
   activity:{type:"knn", title:"Train and test the model", how:"Tap the chart to add labelled samples, or start with fair data. The background shows what the AI predicts: green for safe, red for unsafe. A good model must pass safe water AND catch unsafe water."},
   handson:["Measure the pH and cloudiness of tap, rain and pond water (with adult supervision).","Discuss: who should check the AI's decisions?"],
   world:["Smart water networks use sensors and AI to detect leaks and contamination quickly.","Water engineers combine AI alerts with lab tests and human judgement."],
   values:{good:"AI can spot problems early and protect thousands of people.",risk:"Biased or missing data can make AI unsafe for some communities.",safe:"Test AI on varied data, explain its decisions, and keep a human responsible."},
   reflect:"Who is responsible if the AI says water is safe but it isn't?",
   careers:"Water engineer, ML engineer, AI ethics officer"},
  {id:"4D", strand:"D", emoji:"🌀", title:"Qubits & Quantum-Safe Secrets", q:"Could quantum computers break the codes that protect my messages?",
   chem:"Electrons and energy levels: the quantum world", comp:"Qubits, gates, measurement, cryptography", ct:"Abstraction, probabilistic reasoning",
   life:["Your chats and bank apps use encryption.","Light from neon signs comes from electrons jumping between energy levels."],
   activity:{type:"qubit", title:"Play with a qubit, then catch an eavesdropper", how:"Add gates to a qubit and measure it 100 times. Then run a quantum key exchange (BB84) and switch on Eve, the eavesdropper. Can you detect her?"},
   handson:["Look at a street lamp through a diffraction grating: each element shows its own colour lines.","Try a free online quantum circuit simulator with an H gate."],
   world:["New post-quantum encryption standards were published in 2024 to stay safe from future quantum computers.","Quantum sensors and quantum key distribution are being tested in many countries."],
   values:{good:"Quantum tech could reveal anyone who spies on a shared key, and help design better materials.",risk:"Data stolen today could be decrypted later by quantum computers.",safe:"Upgrade to quantum-safe encryption and protect sensitive data now."},
   reflect:"Why does looking at a qubit change it? How does that help catch Eve?",
   careers:"Quantum engineer, cryptographer, physicist"}
 ]},
 {id:5, name:"Innovators & Changemakers", grades:"Grades 11–12 · JC 1–2 · Polytechnic · ITE · Ages 16–19", color:"s5", img:"assets/img/stage5.webp",
  tagline:"Design responsible solutions with chemistry and computing.",
  focus:"Green chemistry, drug and materials discovery, battery supply chains and quantum chemistry. Optimisation, simulation and emerging technologies in computing, with real questions about using powerful tools well.",
  ct:"Optimisation, systems thinking, evaluating trade-offs, responsible innovation.",
  modules:[
  {id:"5A", strand:"A", emoji:"🌿", title:"Green Chemistry Optimiser", q:"How can we make useful chemicals with less energy and waste?",
   chem:"Green chemistry, yield, atom economy, catalysts", comp:"Optimisation algorithms, self-driving labs", ct:"Search, trade-offs",
   life:["The paracetamol and plastics you use are made in chemical plants.","Your phone's maps app finds the best route: an optimisation problem."],
   activity:{type:"optimiser", title:"Find the best conditions", how:"Each experiment costs time and chemicals. Tap squares to test temperature and catalyst. Find a yield of 90% or more with few experiments. Then let the algorithm search and compare."},
   handson:["Calculate atom economy for two routes to the same product.","Design a 'self-driving lab' flowchart: robot runs experiment → AI chooses next one."],
   world:["Self-driving labs combine robots and AI to run hundreds of experiments in days.","Pharmaceutical firms redesign processes to cut solvent waste dramatically."],
   values:{good:"Fewer experiments means less waste, energy and cost.",risk:"Optimising only for profit or speed can ignore safety and pollution.",safe:"Include safety, energy and waste in the goal you optimise for (the 12 principles of green chemistry)."},
   reflect:"What should a 'good' result include besides high yield?",
   careers:"Process chemist, automation engineer, sustainability consultant"},
  {id:"5B", strand:"B", emoji:"💊", title:"AI Molecule Designer (and Dual-Use)", q:"If AI can design medicines, could it also design poisons?",
   chem:"Structure–property relationships, toxicity, drug design", comp:"Generative AI and scoring functions", ct:"Evaluation, ethical reasoning",
   life:["Medicines you take were tested for years before reaching you.","Generative AI writes text and makes pictures."],
   activity:{type:"designer", title:"Design a candidate medicine", how:"Combine three fragments. Aim for the target window of solubility and potency with low toxicity. Ask the AI for ideas, then decide what to do when it suggests something dangerous."},
   handson:["Compare a medicine's structure with a similar but toxic molecule. What small change matters?","Debate: should powerful molecule-design AI be open to everyone?"],
   world:["AI helped discover new antibiotic candidates such as halicin.","In 2022, researchers showed a drug-design AI could be flipped to suggest toxic molecules, warning the world about dual use."],
   values:{good:"AI can speed up cures for diseases that affect millions.",risk:"The same tools could be misused to create harmful substances.",safe:"Use access controls, screening of outputs, expert oversight and responsible publishing."},
   reflect:"What safeguards would you build into an AI molecule designer?",
   careers:"Medicinal chemist, computational biologist, AI safety researcher"},
  {id:"5C", strand:"C", emoji:"🔋", title:"Battery Passport Ledger", q:"Where did the cobalt and lithium in my phone battery come from?",
   chem:"Electrochemistry, battery materials, recycling", comp:"Distributed ledgers, digital signatures, data integrity", ct:"Systems thinking",
   life:["Your phone, e-scooter and the bus may use lithium-ion batteries.","Second-hand phones get refurbished or recycled."],
   activity:{type:"chain", mode:"sha", title:"Trace a battery through its life", how:"Each step in the battery's life is a block. Mine the next block, then play the fraudster: change the mine's location in an old block. Can the network detect it?",
     start:["Mine: cobalt from certified mine #A17, no child labour audit OK","Refinery: 2 t cobalt sulfate, 30% recycled content","Cell factory: 10,000 NMC cells, carbon footprint 61 kg CO2e/kWh"], next:"E-scooter: battery fitted, serial number logged"},
   handson:["Map the journey of a phone battery on a world map.","Find out where to drop off old batteries in your neighbourhood (e-waste bins)."],
   world:["The EU requires digital 'battery passports' for electric vehicle, e-bike, e-scooter and large industrial batteries from February 2027.","Recycling plants recover lithium, nickel and cobalt from old batteries."],
   values:{good:"Traceability can reward responsible mining and recycling.",risk:"Garbage in, garbage out: a ledger can't fix false data entered at the start; it can also expose workers' privacy.",safe:"Combine ledgers with independent audits, sensors and privacy-by-design."},
   reflect:"What can a blockchain prove, and what can't it prove?",
   careers:"Battery engineer, supply chain auditor, blockchain architect"},
  {id:"5D", strand:"D", emoji:"🔮", title:"Quantum Chemistry Simulator", q:"Why do we need quantum computers to design better batteries and fertilisers?",
   chem:"Bonding energy, molecular orbitals", comp:"Exponential growth, variational quantum algorithms", ct:"Abstraction, complexity",
   life:["Fertilisers grow food for billions; making them uses lots of energy.","Better batteries mean longer phone life and cleaner transport."],
   activity:{type:"quantumchem", title:"Explode the memory, then find the bond", how:"First see how fast classical memory grows as molecules get bigger. Then act as a variational algorithm: tune the bond length of hydrogen (H₂) to find the lowest energy."},
   handson:["Run a small quantum chemistry example in an open-source quantum SDK (with teacher support).","Research one molecule (e.g., FeMoco) that classical computers struggle with."],
   world:["Companies and universities are exploring quantum computers for chemistry and materials.","Today's quantum computers are noisy; useful advantage for chemistry is still being researched."],
   values:{good:"Quantum simulation could help design greener fertilisers and batteries.",risk:"Hype can mislead investors and the public; access may be unequal between countries.",safe:"Communicate honestly about limits and share knowledge openly and fairly."},
   reflect:"Where is quantum computing hype, and where is real progress?",
   careers:"Quantum chemist, research software engineer, science communicator"}
 ]}
];
