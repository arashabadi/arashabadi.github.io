// Every word of the homepage. Change a sentence here and nowhere else.
// Each line is: part of the way, from, to (in blocks), what Mirza says there.
// Scenes with a name: code his computer, bench his lab bench, scope the microscope, mini the tiny room, blog the notebook.
// Parts: A the desk, L the way through the lung, C the lymph node and the lung again, W the way down, D the papers, G the projects, F after work.
const link = (href, text) => `<a href="${href}" tabindex="-1">${text}</a>`;

export const SAYS = [
  // Who is he?
  ["A", 0, 10, "Looking for Arash? I know the way."],
  // What does he do? He builds
  ["A", 18, 26, "He likes to build things."],
  ["A", 26, 34, "Layer by layer. He is patient."],
  ["A", 34, 41, "Hm. Handsome fellow."],
  // About him
  ["A", 54, 64, "This is Iran. Persepolis is 2,500 years old."],
  ["A", 64, 72, "Arash studied biology in this country."],
  ["A", 74, 101, "Then he took a very long flight."],
  ["A", 106, 118, "Birmingham, Alabama. Vulcan says hello."],
  ["A", 118, 129, "Now Arash is a PhD student at UAB."],
  // Two hands: computing beside the lab
  ["code", 2, 11, "Arash works with two hands."],
  ["code", 11, 20, "This hand writes code."],
  ["code", 20, 29, "Big data? A supercomputer helps."],
  ["code", 30, 41, "That hand works with real cells."],
  ["code", 41, 50, "Cells become data. Each dot is a cell."],
  ["code", 50, 60, "Data brings a new question. And again!"],
  // The lab bench
  ["bench", 2, 12, "Now the other lab. Real cells, real ice."],
  ["bench", 12, 23, "Cells pass a laser, one by one."],
  ["bench", 23, 33, "Each one gives a signal. He counts them all."],
  ["bench", 41, 54, "Then thin slices of mouse lung."],
  ["bench", 54, 62, "Antibodies make the cells glow."],
  ["bench", 65, 76, "Slice on slice, flat becomes 3D."],
  ["bench", 76, 86, "So he sees who lives where."],
  ["scope", 4, 12, "He studies the immune system."],
  ["scope", 12, 21, "What does he see in there? Come!"],
  // Inside the lung
  ["L", 0, 9, "A slice of lung. It is mostly air."],
  ["L", 10, 20, "This is an airway. Mind the hairs."],
  ["L", 21, 33, "Oh no. The flu is here, too."],
  ["L", 35, 43, "This cell saw it. It takes a piece."],
  ["L", 44, 58, "Now it runs to tell the others."],
  ["L", 59, 73, "After it! It knows the way."],
  // The wedding
  ["C", 0, 10, "A lymph node. Immune cells meet here."],
  ["C", 11, 17, "Think of a wedding."],
  ["C", 18, 27, "Planned. Clean. Everyone has a seat."],
  ["C", 28, 38, "B cells at round tables. T cells in rows."],
  ["C", 41, 48.5, "But the flu is still in the lung."],
  ["C", 49, 59, "So cells travel: first lymph, then blood."],
  // The party
  ["C", 61, 70, "Back in the lung. What happened here?"],
  ["C", 71, 80, "After the flu, B cells move in."],
  ["C", 81, 88, "They form clusters. FDCs appear inside."],
  ["C", 89, 95, "T cells stay close by."],
  ["C", 96, 102, "No plan. No seats. This is a party!"],
  ["C", 102, 108, "Messy, but it can do the job."],
  ["C", 109, 115, "It is called a TLS. In the lung, iBALT."],
  ["C", 115.5, 122, "His code shows who stands next to whom."],
  // The papers
  ["W", 3, 24, "He asked other questions before this one."],
  ["D", 6, 41, "Two papers on prostate cancer."],
  ["D", 46, 62, "One on the heart."],
  ["D", 66, 88, "One on DNA and machine learning. " + link("publications.html", "All papers")],
  ["D", 92, 106, "Every letter finds its partner."],
  // The projects
  ["G", 4, 20, "He makes tools, too. This book teaches bioinformatics."],
  ["G", 22, 40, "This app shows what a cell may become."],
  ["G", 44, 58, "A big choice for a small cell."],
  ["G", 65, 82, "A mouse lung you can turn around."],
  ["G", 83, 99, "Lab guides you can try before you run them."],
  ["G", 100, 110, "Next, a robot to read lab plates. My cousin."],
  ["G", 110.5, 122, "And a question: can waves find a TLS? " + link("projects.html", "All projects")],
  // After work
  ["F", 5, 18, "After work, Arash runs."],
  ["F", 19, 30, "So do I. With shorter legs."],
  ["F", 46, 57, "We made it!"],
  ["F", 62, 76, "Pickleball. He says he lets me win."],
  // Dioramas and miniatures
  ["mini", 4, 14, "Oh, a nice room. Just my size."],
  ["mini", 14, 23, "I could live here. Good light, books."],
  ["mini", 23, 32, "Wait. Whose hand is that?"],
  ["mini", 34, 46, "It is Arash! He makes dioramas."],
  ["mini", 46, 57, "Tiny rooms, tiny chairs. All by hand."],
  ["blog", 10, 25, "He writes about biology and computing. " + link("blog.html", "Blog")],
];

// While nobody scrolls yet, he invites
export const CALLS = ["You scroll, I walk. Deal?", "This way! Just scroll.", "The story is down there."];

export const ENDING = "Now you know Arash. Say hello?<br>" +
  link("mailto:arash.bagherabadi@gmail.com?subject=Hello%20Arash", "Write") + " &nbsp;" +
  link("connect.html", "Connect");

// What he says when a jump does something
export const WOW = {
  print: "It is alive!",
  person: "Hello to you, too!",
  vulcan: "He waved! Did you see?",
  alive: "Careful. It is alive.",
  other: "Did I do that?",
};

// Signs where a new part begins
export const SIGNS = [
  ["L", 1.5, "Lung"],
  ["C", 1.5, "Lymph node"],
  ["C", 61.5, "Lung again"],
  ["D", 4, "Papers"],
  [
    "G",
    2,
    "Projects",
  ],
  [
    "F",
    3,
    "After work",
  ],
  ["code", -6, "Computing"],
  ["bench", -6, "Lab bench"],
  ["mini", -6, "Miniatures"],
  ["blog", 9, "Blog"],
];

// Which tab of the menu is underlined from here on
export const MENU = [
  ["A", 0, "Home"],
  ["A", 48, "About"],
  ["W", 3, "Publications"],
  ["q", 6, "Projects"],
  ["F", 3, "About"],
  ["blog", 9, "Blog"],
  ["blog", 29, "Connect"],
];
