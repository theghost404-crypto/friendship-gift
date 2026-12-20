// ✏️ EDIT YOUR CONTENT HERE ------------------------------------------

// The quiz. First answer is ALWAYS the correct one; order is shuffled on screen.
const QUIZ = [
  { q: "What's my favorite thing to do when I'm bored?", a: ["Play video games", "Reorganize my entire room", "Stare at the ceiling", "Text you 47 memes"] },
  { q: "What's my most-used phrase?", a: ["ايه ده", "يلا بينا", "خلاص كده", "معلش"] },
  { q: "What's my dream destination?", a: ["Japan", "Iceland", "Paris", "A hotel with free breakfast"] },
  { q: "Am I more of a morning person or a night person?", a: ["Definitely a night person", "Morning person, I wake up singing", "Only after three coffees", "I'm nocturnal AND allergic to sunlight"] },
  { q: "What's my favorite food?", a: ["Burger", "Koshary", "Sushi", "Whatever you're not sharing"] },
  { q: "If I could have one superpower, what would I choose?", a: ["Time control", "Invisibility", "Flying", "Free WiFi everywhere"] },
  { q: "What do I value most in a friendship?", a: ["Loyalty", "Matching outfits", "Sharing snacks", "Fast replies"] },
  { q: "If I were arrested, what would probably be the reason?", a: ["Doing something stupid with friends", "Arguing with a traffic light", "Stealing a shawarma", "Too much dramatic dancing"] },
  { q: "What's my most predictable reaction?", a: ["Staying silent", "Screaming dramatically", "Laughing at the wrong moment", "Leaving the chat"] },
  { q: "What's the quickest way to annoy me?", a: ["Someone making the same mistake repeatedly", "Chewing loudly", "Spoiling a show", "Walking slowly in front of me"] }
];

// Part 2 of the quiz: True/False statements (answer: true or false). They come after the multiple-choice questions.
const TF_QUIZ = [
  { q: "I get annoyed easily by small things.", a: false },
  { q: "I overthink situations more than I admit.", a: true },
  { q: "I prefer texting over calling.", a: false },
  { q: "I usually hide my feelings instead of talking about them.", a: true },
  { q: "I would choose a spontaneous adventure over a planned day.", a: true },
  { q: "I find it difficult to admit when I'm wrong.", a: false },
  { q: "I enjoy being alone more than being around people.", a: true },
  { q: "I rarely regret the decisions I make.", a: true },
  { q: "I can easily start a conversation with a stranger.", a: true },
  { q: "I prefer having everything planned ahead rather than improvising.", a: true }
];

// Quiz result messages (score out of 20): the highest "min" that fits the score is used.
const RESULTS = [
  { min: 0, msg: "Do we even know each other?? Hand over the sheep license. 😭" },
  { min: 8, msg: "Not bad, but this calls for a rematch. Study harder! 📚" },
  { min: 14, msg: "Pretty good! You know me better than most. 🐑" },
  { min: 18, msg: "Almost perfect! Certified best friend energy. 💗" },
  { min: 20, msg: "20/20!! You're officially the most شطورة girl alive. 👑" }
];

// Teddy reaction messages (one is picked at random each time).
const GOOD_MSGS = ["THAT'S OUR شطورة!", "SHE ACTUALLY KNOWS HIM!", "WE KNEW YOU COULD DO IT!", "THE JURY IS IMPRESSED!", "SHE'S COOKING!"];
const BAD_MSGS = ["ARE YOU EVEN PAYING ATTENTION?", "WE TRUSTED YOU...", "THE DISAPPOINTMENT IS REAL.", "WE'LL PRETEND WE DIDN'T SEE THAT.", "WE NEED TO RECONSIDER THIS FRIENDSHIP.", "THE BEARS NEED THERAPY AFTER THIS."];

// Final message on the results screen: 11-20 correct gets FINAL_PASS, 0-10 gets FINAL_FAIL.
const FINAL_PASS = "Congratulations! You've officially survived my extremely important, highly classified, and absolutely life-changing exam. Your official certificate of being a شطورة is on its way.";
const FINAL_FAIL = "After reviewing your answers, the Teddy Jury is beginning to question whether this friendship is as strong as previously claimed. 💀";
