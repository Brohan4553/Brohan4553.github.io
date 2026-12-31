const CONTACT = {"email":"muhammadburhanmasood@gmail.com","upwork":"","cv":""};
const WORK = [
 {
  "id": "drop",
  "name": "Drop",
  "kind": "Limited clothes",
  "open": "Open Drop",
  "tags": [
   "Service design",
   "UX and UI",
   "Build"
  ],
  "film": [
   "sc/dr-d.mp4",
   "sc/dr-m.mp4",
   "dr-1"
  ],
  "strip": [
   "dr-1",
   "dr-m2",
   "dr-5",
   "dr-2",
   "dr-m6",
   "dr-3",
   "dr-m4",
   "dr-6",
   "dr-11",
   "dr-m7",
   "dr-10",
   "dr-13"
  ],
  "line": "Limited clothes, without the race.",
  "hook": "Popular releases go to the fastest, and the fastest is often a bot. Drop replaces the race with a draw. You see your chance before you enter, and anyone can check the result. Pieces made in bigger runs skip the draw and go straight into a bag, and every piece says which workshop made it.",
  "problem": "You set an alarm, press buy in the first second, and it is gone. An hour later the same jacket is on sale elsewhere for three times the price. Being early never helped, because you were racing software.",
  "who": "Someone who saves for one jacket a season. They have work, slow internet or a child to put to bed when sales open.",
  "basis": "One published case study about bots, and how raffles for limited shoes commonly work. The workshops, clothes, prices and entry numbers are samples. I have not interviewed buyers or a shop yet.",
  "flowT": "From wanting it to wearing it",
  "flow": [
   [
    "dr-m1",
    "Twenty-two pieces, one evening"
   ],
   [
    "dr-m6",
    "Turn on the chances and compare"
   ],
   [
    "dr-m2",
    "Every size shows its own chance"
   ],
   [
    "dr-m3",
    "One phone number, one entry"
   ],
   [
    "dr-m4",
    "Watch the draw, or read about it later"
   ],
   [
    "dr-m5",
    "A full day to pay, or pass it on"
   ],
   [
    "dr-m7",
    "Wins and stock pieces in one bag"
   ],
   [
    "dr-m8",
    "Follow it from the workshop to the door"
   ]
  ],
  "src": [
   "At one large shoe shop, more than 99.8% of visits in the three weeks around a limited release came from bots.",
   "F5 Labs, June 2023. One shop, reported by a company that sells bot protection",
   "https://www.f5.com/labs/articles/how-a-sneaker-bot-earned-2m-profit-from-one-shoe-drop"
  ],
  "pts": [
   "dr-2",
   "The page of a leather jacket, its photo cut into 148 squares",
   "One screen, up close",
   [
    [
     0.36,
     0.9,
     "The photo is the count. 148 people want this jacket in M, so it is cut into 148 squares."
    ],
    [
     0.665,
     0.29,
     "One square is yours. You can follow it through the whole draw."
    ],
    [
     0.692,
     0.695,
     "Each size carries its own chance. A less popular size is a real choice."
    ],
    [
     0.692,
     0.87,
     "Entering is free, so the button asks for no money."
    ]
   ]
  ],
  "dec": [
   [
    "A draw, not a race",
    "Entries stay open all day and close at nine. Someone on a night shift can enter at noon, and a script gains nothing by being first.",
    "A countdown to a buy button.",
    "dr-1",
    "The opening of Drop, a person in a fleece jacket under a bridge",
    "Effort no longer helps, and some fans will miss the thrill. The shop also waits a day for its money."
   ],
   [
    "Show the chance as a picture",
    "The photo breaks into one square for every person who wants it. At nine all of them turn dark except the ones that win. It is easy to read past “1 in 18”. Twelve lit squares in a dark wall are harder to miss.",
    "A line that says “limited stock”.",
    "dr-7",
    "A dark wall of squares at nine in the evening, with the winning ones lit",
    "An honest picture will put some people off. I think those people would have been disappointed later."
   ],
   [
    "Send people where the chance is",
    "One switch turns every photo in the shop into its own draw. The bright photos are easy to win and the dark ones are hard, so you can compare twenty-two pieces without reading a number.",
    "Sorting by “most popular”, which sends everyone to the same jacket.",
    "dr-5",
    "All the pieces with most of each photo dark, and only the winning squares lit",
    "Some people will enter for something they only half want, because it looks easy."
   ],
   [
    "Losing counts for something",
    "Miss out once and your number goes in twice next time. It stops at three.",
    "A polite “better luck next time”.",
    "dr-4",
    "Tonight, after two missed evenings: three entries and a chance of 1 in 5",
    "Every extra entry makes a newcomer’s chance a little smaller. That is why there is a limit."
   ],
   [
    "A draw you can check",
    "A short code decides the numbers. Its fingerprint is published before entries open and the code itself afterwards, so nobody can change the winners in between.",
    "A promise that it was fair.",
    "dr-8",
    "A past draw run again, with its winning numbers",
    "Few people will ever run it. It has to make sense in one plain sentence to everyone else."
   ],
   [
    "Not everything needs a draw",
    "Tees, hoodies, knits and bags are made in bigger runs, so there is one for everyone. They sit in their own row, go straight into the bag, and say how many are left in each size.",
    "Putting every piece through a draw, even ones that never sell out.",
    "dr-14",
    "Eleven pieces that skip the draw, each in its own photo",
    "There are now two ways to buy in one shop. The row says “no draw needed” before anything else, so nobody waits for a draw that isn’t coming."
   ],
   [
    "One bag for wins and buys",
    "A won piece lands in the bag by itself, next to anything bought from stock, and both are paid in one checkout. After paying, the order shows each step from the workshop to the door.",
    "A separate payment page for every won piece.",
    "dr-12",
    "An order after paying: packed at the workshop, with the receipt beside it",
    "A win now waits in the bag with other things, so it says when it has to be paid by."
   ]
  ],
  "was": [
   "The chart sat next to the clothes",
   "The version before this one had the same rules, but showed the chance as small grey tickets, away from the clothes. It read like a form. Cutting the photo itself put the number and the jacket in one place, so I rebuilt every screen around that.",
   "dr-was2",
   "The earlier version of Drop, with a field of small grey tickets"
  ],
  "next": [
   [
    "Do people understand “1 in 18” before they enter?",
    "Ask them to say it in their own words"
   ],
   [
    "Does a second number after a loss bring people back?",
    "Entries in the next release, with it and without it"
   ],
   [
    "Does one phone number for each entry really slow bots down?",
    "Numbers that enter many times, or were made that day"
   ],
   [
    "Does the size page lead to fewer returns?",
    "Returns for size, from people who measured and people who did not"
   ]
  ],
  "c": "#ffd21f"
 },
 {
  "id": "orvane",
  "name": "Orvane",
  "kind": "Perfume shop",
  "open": "Open the shop",
  "tags": [
   "Online shop",
   "UX and UI",
   "Motion"
  ],
  "film": [
   "sc/or-d.mp4",
   "sc/or-m.mp4",
   "or-1"
  ],
  "strip": [
   "or-1",
   "or-m3",
   "or-2",
   "or-9",
   "or-m5",
   "or-7",
   "or-m6",
   "or-11"
  ],
  "line": "Buying a perfume you cannot smell.",
  "hook": "A $140 bottle is a gamble on a screen. Orvane makes the scent something you can see, compare and try first.",
  "problem": "You cannot smell a perfume through a screen. So a $140 bottle feels like a gamble, however good the photo is.",
  "who": "Someone who knows what they like but not what it is called, and someone buying a present.",
  "basis": "I compared the product pages of Byredo, Diptyque and Le Labo: what they show, in what order, and where the price sits. I have not interviewed buyers yet.",
  "flowT": "From “I don’t know” to a safe first order",
  "flow": [
   [
    "or-m1",
    "One scent fills the screen, ready to buy"
   ],
   [
    "or-m2",
    "Two sliders find the closest of eleven"
   ],
   [
    "or-m3",
    "See how it changes in eight hours"
   ],
   [
    "or-m5",
    "Try two together before you buy both"
   ],
   [
    "or-m4",
    "Not sure? Six samples, taken off the next bottle"
   ]
  ],
  "src": [
   "86% of people in Britain who use perfume say the scent itself most influences what they buy. It is the one thing a web page cannot send.",
   "YouGov, October 2025",
   "https://yougov.com/en-gb/articles/53212-scent-first-brand-later-how-britons-buy-their-perfume"
  ],
  "pts": [
   "or-6",
   "All eleven perfumes in a grid, with a filter for women and men",
   "One screen, up close",
   [
    [
     0.795,
     0.206,
     "Women or Men narrows eleven to seven. Scents for everyone stay in both."
    ],
    [
     0.14,
     0.712,
     "Name, size and price share one line, so nothing waits behind a tap."
    ],
    [
     0.654,
     0.742,
     "The same words as the finder: warm or fresh, quiet or strong."
    ],
    [
     0.835,
     0.79,
     "The button is always there. On a phone there is no hover to find it."
    ]
   ]
  ],
  "dec": [
   [
    "Two sliders, no quiz",
    "Fresh or warm, quiet or strong. Move either one and the closest bottle comes forward straight away. You learn the range while you choose.",
    "A ten-question quiz that ends with an email form.",
    "or-2",
    "The finder, with two sliders and a switch for women and men",
    "Two sliders cannot hold every taste. Someone who hates vanilla still has to open the notes."
   ],
   [
    "Show the scent over time",
    "A perfume at noon is not the one you sprayed at eight. Drag through the day and the notes pass one by one, the strongest in the middle. You can set the hour you put it on.",
    "The usual pyramid of top, heart and base notes.",
    "or-8",
    "Rose at eleven in the morning, three hours after Ember was sprayed at eight",
    "The hours are my reading of the notes. A real perfume house would have to supply its own."
   ],
   [
    "Let two bottles meet",
    "Pick any pair, set how much of each, and read what is left after three hours. When two perfumes fight, it says so.",
    "“Customers also bought” under every bottle.",
    "or-9",
    "Ember and Tide side by side, with clove and wet slate left after three hours",
    "It is worked out from the list of notes, not smelled. A perfumer would have to check every pair."
   ],
   [
    "Make the price fair to compare",
    "Three sizes side by side with a price per millilitre, and a refill next to the new bottle. The cheaper habit is as easy to pick as the first purchase.",
    "A “best value” label nobody can check.",
    "or-5",
    "Sizes compared by price per millilitre",
    "A refill that saves $90 can make the new bottle look expensive."
   ]
  ],
  "was": [
   "A chart became the scent",
   "My first version drew six curves. It was correct, but it looked like a lab report and nobody shops for a graph. The same data now sits around the bottle: strong notes are close and large, weak ones small.",
   "or-was1",
   "The first version, with curves on a chart"
  ],
  "next": [
   [
    "Do the two sliders lead people to a scent they really like?",
    "How many sample sets are followed by the bottle the sliders suggested"
   ],
   [
    "Does the timeline raise trust, or slow people down?",
    "Orders and returns, with the timeline and without it"
   ],
   [
    "Would more people start with the samples if they came sooner?",
    "First orders that begin with the sample set"
   ]
  ],
  "c": "#ff4b33"
 },
 {
  "id": "averin",
  "name": "Averin",
  "kind": "Eye clinic",
  "open": "Open the website",
  "tags": [
   "Booking website",
   "UX and UI",
   "Build"
  ],
  "film": [
   "sc/av-d.mp4",
   "sc/av-m.mp4",
   "av-1"
  ],
  "strip": [
   "av-1",
   "av-m2",
   "av-3",
   "av-7",
   "av-m4",
   "av-4",
   "av-m5",
   "av-8"
  ],
  "line": "An eye clinic you can book without knowing which visit you need.",
  "hook": "Patients know what feels wrong, not what the visit is called. Averin starts there and suggests the right one. It is also the rest of eye care in one place: glasses that fit before you come in, contact lenses priced by the days you wear them, and eye drops that know when you need a doctor instead.",
  "problem": "Clinics ask you to pick a service. But you do not know if blurry sight means an eye exam, a lens fitting or a cataract check.",
  "who": "Someone who noticed a change in their sight, is a little worried, and is booking on a phone between other things.",
  "basis": "How clinic booking commonly works. That people pick the wrong visit is my assumption: I have not talked to patients yet.",
  "flowT": "Worried, to booked",
  "flow": [
   [
    "av-m1",
    "A light crosses a real eye, as it does in an exam"
   ],
   [
    "av-m2",
    "Say what brings you in, get a suggestion"
   ],
   [
    "av-m3",
    "One price, and the next free times"
   ],
   [
    "av-m4",
    "Try the lens question before you arrive"
   ]
  ],
  "src": [
   "Many adults find health information hard to use. The NHS asks its teams to write at a level most people can understand.",
   "NHS digital service manual",
   "https://service-manual.nhs.uk/content/health-literacy"
  ],
  "pts": [
   "av-6",
   "Visits and prices, with one visit open",
   "One screen, up close",
   [
    [
     0.345,
     0.405,
     "Every price is here before any form."
    ],
    [
     0.78,
     0.277,
     "Some visits work by video. They have their own prices, on the same screen."
    ],
    [
     0.93,
     0.5,
     "What will happen in the room, in plain words."
    ],
    [
     0.955,
     0.885,
     "Real times sit under the visit, so choosing and booking are one step."
    ]
   ]
  ],
  "dec": [
   [
    "Suggest, don’t ask",
    "Six plain reasons replace the list of services. Choosing one suggests a visit, its length, its price and the next free times, all on the same screen.",
    "A menu of medical services.",
    "av-2",
    "Six reasons in round photos, with a suggested visit below",
    "A suggestion can be wrong. So every visit can still be picked by hand, and urgent symptoms are told to call."
   ],
   [
    "Show the condition",
    "Drag a line across one view: clear on the left, short sight or cataract on the right. It explains in two seconds what a paragraph cannot.",
    "A page of symptoms.",
    "av-3",
    "One landscape, half clear and half blurred",
    "Seeing a cataract may worry someone more. That is the first thing I would test."
   ],
   [
    "Say what will happen",
    "The visit is a ruler of 45 minutes. Drag along it to see who does what at each minute, and answer two of the questions before you arrive.",
    "A welcome video from the director.",
    "av-4",
    "A ruler of 45 minutes with the first four coloured in, above questions about your eyes",
    "The page gets longer. Someone in a hurry must be able to skip it, so “Book a visit” stays in the header."
   ],
   [
    "A doctor without the trip",
    "A red eye, a new prescription, a second opinion. These start on a video call, for less money. If the doctor needs a microscope, you come in the same day and the fee comes off.",
    "One “telehealth” page, away from the other visits.",
    "av-7",
    "The four visits that work by video, with prices from $30",
    "A camera can miss something. Anything that sounds urgent is told to call instead."
   ],
   [
    "Your size is already on your glasses",
    "Three small numbers inside the arm of any pair give lens width, nose bridge and arm length. A glass slides over them, you type them in, and the six frames sort themselves by how close they sit to yours. Up to four go on a tray and are put out for your visit.",
    "A face-scan that guesses your size.",
    "av-8",
    "A magnifier over the numbers inside a tortoiseshell arm, with three number fields beside it",
    "Not everyone has an old pair. So every frame still shows its own numbers, and the visit is where the fit is checked."
   ],
   [
    "Drops, or a doctor?",
    "You say how your eyes feel. Pain, light hurting, sudden blur, or redness while wearing lenses stops the shop and says to call today. Only then does the shelf mark the drops that fit.",
    "A shelf of drops with a search box.",
    "av-9",
    "Six drops named by what they do, with lubricating drops marked for dry eyes",
    "A shop that says “don't buy” sells less. For a clinic, that trust is the point."
   ]
  ],
  "was": [
   "Two openings I dropped",
   "First a lens over a portrait, then glasses over a night street. The glasses did show what a lens does, but they looked cartoonish for a place you trust with your eyes.",
   "av-was2",
   "The dropped opening, with glasses over a street"
  ],
  "next": [
   [
    "Do people pick the right reason without help?",
    "Visits that reception has to change afterwards"
   ],
   [
    "Is a worried person calmer after seeing the condition, or more worried?",
    "The same question before and after, from one to five"
   ],
   [
    "Does everyone with an urgent symptom find the phone number?",
    "Time to find it, from any page"
   ]
  ],
  "c": "#58cbd8"
 },
 {
  "id": "ostrey",
  "name": "Ostrey",
  "kind": "Kitchen shop",
  "open": "Open the shop",
  "tags": [
   "Online shop",
   "UX and UI",
   "Build"
  ],
  "film": [
   "ostrey/media/pour.mp4",
   "ostrey/media/pour-s.mp4",
   "os-3"
  ],
  "strip": [
   "os-1",
   "os-m2",
   "os-3",
   "os-9",
   "os-m6",
   "os-8",
   "os-m3",
   "os-5"
  ],
  "line": "A kitchen shop that stays useful after the sale.",
  "hook": "People pay more for things that promise to last. Ostrey lets them check that promise before they buy, and lean on it afterwards. It has 21 products, spare parts, care guides, a brew timer, a gift list and a full checkout.",
  "problem": "You pay extra for a kettle that promises to last. Then the lid breaks, and the shop can only sell you a new kettle.",
  "who": "Someone replacing a cheap pan for the third time. They would pay more once, but “made to last” sounds like marketing.",
  "basis": "I read public customer reviews of well-known kitchen brands. Coatings that wear out and slow replacements kept coming up. I have not interviewed anyone yet.",
  "flowT": "From first coffee to first repair",
  "flow": [
   [
    "os-m1",
    "Opens on a warm kitchen, with two ways in"
   ],
   [
    "os-m2",
    "Name, price and Add to cart, always in view"
   ],
   [
    "os-m3",
    "The cart starts with free delivery"
   ],
   [
    "os-m4",
    "A cracked glass costs $18, not $64"
   ],
   [
    "os-m5",
    "Care steps, and a reminder for next time"
   ],
   [
    "os-m6",
    "Back every morning, for the timer"
   ]
  ],
  "src": [
   "77% of Europeans would rather repair an appliance than replace it. Most still throw it away.",
   "Eurobarometer, reported by Euronews, September 2026",
   "https://www.euronews.com/2026/09/07/how-can-new-eu-rules-save-you-hundreds-on-broken-appliances"
  ],
  "pts": [
   "os-3",
   "The page of a French press",
   "One screen, up close",
   [
    [
     0.64,
     0.33,
     "Name and price first. No discount to decode."
    ],
    [
     0.75,
     0.422,
     "The description says what can be replaced."
    ],
    [
     0.96,
     0.48,
     "The button repeats the price and stays on the screen on a phone."
    ],
    [
     0.91,
     0.635,
     "Delivery and returns are answered before the cart."
    ]
   ]
  ],
  "dec": [
   [
    "Answer the price with use",
    "A $64 French press sounds expensive. Used every day for ten years it is 1.8¢ a cup. The visitor sets how often and how long, so the number is theirs.",
    "A discount banner. It says the first price was not honest.",
    "os-7",
    "What the press costs each time you use it, with a slider for years",
    "The sum assumes the press lasts. If it breaks in year two the number was wrong, which is why the parts page matters."
   ],
   [
    "Start from what broke",
    "Nobody knows the name of a part. They know the glass is cracked. Pick the piece, then what happened, and see the part beside the price of a new one.",
    "A list of part numbers as the only way in.",
    "os-4",
    "The spare parts page, asking what went wrong",
    "Every product needs its own photos and answers. That is steady work for the shop."
   ],
   [
    "Sets that people build",
    "Any three pieces together cost 10% less. The tray shows how many are left to choose, and the saving appears when it is real.",
    "Fixed bundles with one thing you never wanted.",
    "os-5",
    "Three pieces chosen in the set builder, with 10% off",
    "The shop cannot plan its stock the way it can with fixed boxes."
   ],
   [
    "A reason to come back",
    "A timer that tells you when to pour, for the maker you own. It asks for nothing. The shop is simply where the kettle’s instructions live.",
    "A newsletter with recipes.",
    "os-9",
    "The brew timer at thirty seconds, telling you to pour all the water in",
    "It earns nothing you can point at. I would keep it only if people open it more than once."
   ]
  ],
  "was": [
   "I went back a version",
   "I replaced this design with a colder, more dramatic one that opened on a film with a price on top. It looked like an advert and the shop got harder to use. I returned to the warm one and spent the time on pages instead.",
   "os-was2",
   "The version I dropped, with a price over a film"
  ],
  "next": [
   [
    "Can five people find the right spare part in under a minute?",
    "Time taken, and wrong parts picked"
   ],
   [
    "Does cost per use build trust, or feel like a sales trick?",
    "Orders and returns, with it on the page and without it"
   ],
   [
    "Do people come back for a care reminder without an account?",
    "Reminders that bring someone back within a year"
   ]
  ],
  "c": "#f0a04b"
 },
 {
  "id": "noor",
  "name": "Noor",
  "kind": "First homes",
  "open": "Open Noor",
  "tags": [
   "Cost estimator",
   "UX and UI",
   "Build"
  ],
  "film": [
   "sc/nr-d.mp4",
   "sc/nr-m.mp4",
   "nr-1"
  ],
  "strip": [
   "nr-1",
   "nr-m8",
   "nr-6",
   "nr-13",
   "nr-m6",
   "nr-7"
  ],
  "line": "Building a home when you don’t have the words for it.",
  "hook": "People know the house they want when they see it. Noor walks them through a real one, tells them what it will cost from the size of their plot, and writes the brief for the architect.",
  "problem": "You are about to spend more than ever before, and the first question is “what style do you want?” You have no words for it, so you guess. Months later the guess is a wall, and moving it costs weeks.",
  "who": "Two people building their first home. They have never worked with an architect, and they choose together, on a phone, in the evening.",
  "basis": "My own reading of how a first meeting with an architect goes, and public surveys about building costs. I have not interviewed anyone yet.",
  "flowT": "From a blank plot to a talk with an architect",
  "flow": [
   [
    "nr-m1",
    "Scroll through a real house, from the door to the evening"
   ],
   [
    "nr-m2",
    "Pick a photo and say what you like in it"
   ],
   [
    "nr-m6",
    "Enter the plot and see a price range"
   ],
   [
    "nr-m7",
    "The estimate goes into the brief"
   ],
   [
    "nr-m5",
    "A later change shows its price first"
   ]
  ],
  "src": [
   "31% of US homeowners who remodelled in 2019 went over budget. One of the main reasons was choosing dearer materials than they had planned.",
   "Houzz, 2020 survey. Remodels, not new homes",
   "https://www.houzz.com/magazine/why-remodels-go-over-budget-and-how-to-keep-yours-in-line-stsetivw-vs~137254353"
  ],
  "pts": [
   "nr-13",
   "The estimator: plot size, share built on, floors and finish beside the plot from above and the price",
   "One screen, up close",
   [
    [0.08, 0.2, "Type the plot size or drag. People who own land usually know this number."],
    [0.14, 0.4, "How much of the plot the house covers. Above 60% a note asks you to check local limits."],
    [0.6, 0.3, "The plot from above. The glass outline grows with the share built on and stacks with each floor."],
    [0.8, 0.62, "Where the money goes, worked out again with every change."]
   ]
  ],
  "dec": [
   [
    "A price before a conversation",
    "Ask two things people already know, the size of the plot and how much of it they want to build on. Add floors and a finish, and show a price range, the floor area, the building time and where the money goes. Every number on the cost page follows the same four inputs, including which change saves the most.",
    "“Contact us for a quote”, which gives no number until someone replies.",
    "nr-13",
    "The estimator: plot size, share built on, floors and finish beside the plot seen from above and a price range",
    "A range from sample rates can be far from a real quote, and a low number can set the wrong expectation. The page says the rates are samples and that only a builder's quote is a price."
   ],
   [
    "Pictures, not a form",
    "Five pairs of photos replace the questionnaire. Each choice is followed by one question: what do you like here? The answer becomes a line in the brief.",
    "Forty questions about style, rooms and budget.",
    "nr-2",
    "A chosen photo with three points to like, and the line it adds to the brief",
    "Pictures steer people. A handsome photo can win for the wrong reason, which is why the question comes straight after."
   ],
   [
    "Say the hard part early",
    "Privacy and a wall of glass pull against each other. The brief says so before the first meeting, and gives the question to ask.",
    "A tidy summary that hides the problem until the drawings.",
    "nr-8",
    "A conflict in the brief, beside four facts about the family",
    "It is bad news after a pleasant start. The tone has to stay calm and the list short."
   ],
   [
    "The price before the request",
    "The same change is cheap in a sketch and expensive on a building site. Pick a moment, and see the money and the weeks.",
    "A form that ends in “we will get back to you”.",
    "nr-5",
    "Moving the kitchen island, with its price at four moments",
    "The architect has to keep the figures honest. Mine are samples, and a wrong estimate would hurt more than none."
   ]
  ],
  "was": [
   "The first house was not real",
   "It opened on a house I had modelled and rendered myself. It had the right idea, a walk through a home, but it looked like a video game, and nobody pictures their life in one. I kept the walk and changed the house. Now it is film of a real home, cut so that you go in through its front door, look out of the kitchen window and come back when the lamps are on.",
   "nr-was1",
   "The earlier opening, a rendered house with a planted roof"
  ],
  "next": [
   [
    "Does building the house first make the first meeting better, or harder?",
    "How much of their own house is still there in the architect’s first plan"
   ],
   [
    "Do the photos push people into a style they regret?",
    "Ask again a week later and count the choices that stay"
   ],
   [
    "Does an early price lead to fewer late changes?",
    "Changes asked for after the plan is drawn"
   ]
  ],
  "c": "#9db8ff"
 },
 {
  "id": "offcut",
  "name": "Offcut",
  "kind": "Meal app",
  "open": "Open Offcut",
  "tags": [
   "Phone app",
   "UX and UI",
   "Build"
  ],
  "film": [
   "",
   "",
   "of-1"
  ],
  "strip": [
   "of-1",
   "of-m2",
   "of-6",
   "of-m5",
   "of-4",
   "of-m6"
  ],
  "line": "See what is on your plate.",
  "hook": "Photograph a meal and Offcut names it, then estimates its calories, protein, carbs and fat. What you leave goes to the fridge, and tomorrow’s plan uses it first.",
  "problem": "Writing down every meal takes longer than people keep it up. Taking a photo is quick, but a photo cannot show the oil in the pan or how much stayed on the plate. The number looks exact and is often wrong.",
  "who": "Someone who cooks a few nights a week, eats out on the others and wants to eat a bit better. They have one hand free and a plate going cold.",
  "basis": "One 2026 study of photo apps, official US food values, and a small open model that reads the photo on the phone itself. The sample days are made up. I have not tested it with people yet.",
  "flowT": "From a photo to tomorrow’s lunch",
  "flow": [
   [
    "of-m1",
    "Take a photo, or try a sample plate"
   ],
   [
    "of-m2",
    "Check the name and say how much you ate"
   ],
   [
    "of-m3",
    "See the day as plates on a table"
   ],
   [
    "of-m4",
    "What you left waits in the fridge"
   ],
   [
    "of-m5",
    "Tomorrow’s plan uses it first"
   ],
   [
    "of-m6",
    "Look back without a single number"
   ]
  ],
  "src": [
   "In a 2026 study, photo apps came out 250 to 345 kcal too low per meal, mostly because they missed fat.",
   "ScienceDaily, July 2026",
   "https://sciencedaily.com/releases/2026/07/260726015237.htm"
  ],
  "pts": [
   "of-2",
   "A plate of tacos with its estimate, the questions about it and a button to add it to today",
   "One screen, up close",
   [
    [
     0.225,
     0.2,
     "The rim is the control. Turn it to say how much you ate, or use the buttons below."
    ],
    [
     0.945,
     0.275,
     "A range next to the number, because a photo cannot be exact."
    ],
    [
     0.74,
     0.435,
     "The next best guesses stay in sight, so a wrong name takes one tap to fix."
    ],
    [
     0.8,
     0.735,
     "It asks about what a photo hides. Each answer makes the range smaller."
    ]
   ]
  ],
  "dec": [
   [
    "Show the doubt",
    "In my tests the model called a Caesar salad gnocchi. So Offcut always shows its other guesses, and nothing is saved until you tap.",
    "One confident name and a number.",
    "of-5",
    "A Caesar salad, with the app’s three real guesses and how sure it was",
    "One more tap for every meal, including the ones it got right."
   ],
   [
    "Ask about the oil",
    "The same salmon can be 640 or 870 kcal, and both look identical in a photo. Offcut asks only about the extras that dish usually hides.",
    "Quietly adding an average.",
    "of-3",
    "The same plate of salmon, now cooked in oil and butter",
    "People who eat out will not always know. They can skip it, and the range stays wide."
   ],
   [
    "Leftovers are a meal",
    "The part you did not eat lifts off the plate and waits in the fridge, already counted. The plan puts it first.",
    "Counting the whole plate, or asking for grams.",
    "of-8",
    "Three slices of pizza waiting in the fridge",
    "It only knows what you tell it. If someone else eats the pizza, the plan is wrong until you say so."
   ],
   [
    "Numbers can be switched off",
    "Counting is not good for everyone. One switch replaces every number with words and plates, where a bigger plate means more energy.",
    "A streak and a daily score.",
    "of-7",
    "A week of meals, each one a plate",
    "Without numbers, two similar days are hard to tell apart."
   ]
  ],
  "was": [
   "From the kitchen’s bin to your plate",
   "Offcut began as a tool for restaurants, to log what they throw away. The useful part was seeing what gets left. That idea stayed, and moved to one person’s plate.",
   "of-was1",
   "The first version, with vegetables as a chart of what a kitchen threw away"
  ],
  "next": [
   [
    "Do people correct a wrong name?",
    "Wrong guesses that were fixed before saving"
   ],
   [
    "Do the questions help, or annoy?",
    "Answers given and skipped, compared with weighed meals"
   ],
   [
    "Does the leftover get eaten?",
    "Plates in the fridge that end as a meal within two days"
   ]
  ],
  "c": "#8fd14f"
 }
];
const SERVICES = [["New products",["Finding the real problem","First-time use","Decisions and approvals"],"noor"],["Online shops",["Product pages","Finders and sets","Carts and checkout"],"ostrey"],["Brand and motion",["Campaign pages","Scroll stories","Films and transitions"],"orvane"],["Booking websites",["From “what do I need?”","Prices and free times","Reminders"],"averin"]];
const VIDEOS = [["tiktok","Why you can’t stop scrolling TikTok"],["duolingo","The trick behind Duolingo’s streak"],["amazon","Why Amazon looks ugly, and why it works"]];
const SIZE = {"p-drop":[600,1298],"p-orvane":[600,1298],"p-averin":[600,1298],"p-ostrey":[600,1298],"p-noor":[600,1298],"p-offcut":[600,1298],"dr-1":[1600,1000],"dr-m2":[600,1298],"dr-3":[1600,1000],"dr-2":[1600,1000],"dr-m4":[600,1298],"dr-6":[1600,1000],"dr-m1":[600,1298],"dr-m3":[600,1298],"dr-m5":[600,1298],"dr-7":[1600,1000],"dr-4":[1600,1000],"dr-8":[1600,1000],"dr-was2":[1600,1000],"or-1":[1600,1000],"or-m3":[600,1298],"or-2":[1600,1000],"or-5":[1600,1000],"or-m4":[600,1298],"or-6":[1600,1000],"or-m1":[600,1298],"or-m2":[600,1298],"or-3":[1600,1000],"or-was1":[1600,1000],"av-1":[1600,1000],"av-m2":[600,1298],"av-3":[1600,1000],"av-6":[1600,1000],"av-m4":[600,1298],"av-5":[1600,1000],"av-m1":[600,1298],"av-m3":[600,1298],"av-2":[1600,1000],"av-4":[1600,1000],"av-was2":[1600,1000],"os-3":[1600,1000],"os-1":[1600,1000],"os-m2":[600,1298],"os-5":[1600,1000],"os-m3":[600,1298],"os-6":[1600,1000],"os-m1":[600,1298],"os-m4":[600,1298],"os-m5":[600,1298],"os-7":[1600,1000],"os-4":[1600,1000],"os-was2":[1600,1000],"nr-1":[1600,1000],"nr-m3":[600,1298],"nr-6":[1600,1000],"nr-12":[1600,1000],"nr-m2":[600,1298],"nr-7":[1600,1000],"nr-m1":[600,1298],"nr-m4":[600,1298],"nr-m5":[600,1298],"nr-13":[1600,1000],"nr-14":[1600,1000],"nr-m6":[600,1298],"nr-m7":[600,1298],"nr-m8":[600,1298],"nr-11":[1600,1000],"nr-2":[1600,1000],"nr-8":[1600,1000],"nr-5":[1600,1000],"nr-was1":[1600,1000],"v-tiktok":[600,1067],"v-duolingo":[600,1067],"v-amazon":[600,1067],"dr-5":[1600,1000],"dr-m6":[600,1298],"or-9":[1600,1000],"or-m5":[600,1298],"or-7":[1600,1000],"or-m6":[600,1298],"or-11":[1600,1000],"or-8":[1600,1000],"av-7":[1600,1000],"av-8":[1600,1000],"av-9":[1600,1000],"av-m5":[600,1298],"os-9":[1600,1000],"os-m6":[600,1298],"os-8":[1600,1000],"of-was1":[1600,1000],"of-1":[1600,1000],"of-2":[1600,1000],"of-3":[1600,1000],"of-4":[1600,1000],"of-5":[1600,1000],"of-6":[1600,1000],"of-7":[1600,1000],"of-8":[1600,1000],"of-m1":[600,1298],"of-m2":[600,1298],"of-m3":[600,1298],"of-m4":[600,1298],"of-m5":[600,1298],"of-m6":[600,1298]};
