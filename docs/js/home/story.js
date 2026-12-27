// Every word of the homepage. Change a sentence here and nowhere else.
// Each line is: part of the way, from, to (in blocks), what Mirza says there.
// Parts: A the hill, C the lymph node and the lung, W the way down, D the papers, G the projects, F after work.
const link = (href, text) => `<a href="${href}" tabindex="-1">${text}</a>`;

export const SAYS = [
  // Who is he?
  ["A", 0, 10, "Looking for Arash? I know the way."],
  ["A", 20, 38, "He likes to build things. I test them."],
  ["A", 40, 51, "Biology in Iran first. Now a PhD at UAB."],
  ["A", 53, 64, "He studies the immune system."],
  ["A", 65, 72, "It guards us. And the mouse."],
  ["A", 72.5, 78, "Sadly, the mouse has the flu."],
  ["A", 78, 91, "Let us look inside."],
  // The wedding
  ["C", 0, 10, "A lymph node. Immune cells meet here."],
  ["C", 11, 17, "Think of a wedding."],
  ["C", 18, 27, "Planned. Clean. Everyone has a seat."],
  ["C", 28, 38, "B cells at round tables. T cells in rows."],
  ["C", 41, 48.5, "But the flu is in the lung."],
  ["C", 49, 59, "So cells travel: first lymph, then blood."],
  // The party
  ["C", 61, 70, "A lung is mostly air."],
  ["C", 71, 80, "After the flu, B cells move in."],
  ["C", 81, 88, "They form clusters. FDCs appear inside."],
  ["C", 89, 95, "T cells stay close by."],
  ["C", 96, 102, "No plan. No seats. This is a party!"],
  ["C", 102, 108, "Messy, but it can do the job."],
  ["C", 109, 115, "It is called a TLS. In the lung, iBALT."],
  ["C", 115.5, 122, "Arash maps who stands next to whom."],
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
  ["G", 100, 122, "A robot that reads lab plates. My cousin. " + link("projects.html", "All projects")],
  // After work
  ["F", 5, 18, "After work, Arash runs."],
  ["F", 19, 30, "So do I. With shorter legs."],
  ["F", 46, 57, "We made it!"],
  ["F", 62, 76, "Pickleball. He says he lets me win."],
  ["F", 104, 121, "He builds tiny rooms by hand."],
  ["F", 122, 132, "Finally, something in my size."],
  ["F", 146, 161, "And his notes will be here. " + link("blog.html", "Blog")],
];

export const ENDING = "Now you know Arash. Say hello?<br>" +
  link("mailto:arash.bagherabadi@gmail.com?subject=Hello%20Arash", "Write") + " &nbsp;" +
  link("connect.html", "Connect");

// What he says when a jump does something
export const WOW = {
  hill: "Oh. A new block.",
  person: "Hello to you, too!",
  mouse: "It jumps back!",
  alive: "Careful. It is alive.",
  other: "Did I do that?",
};

// Signs where a new part begins
export const SIGNS = [["C", -4.5, "Lymph node"], ["C", 61.5, "Lung"], ["D", 4, "Papers"], ["G", 2, "Projects"], [
  "F",
  3,
  "After work",
], ["F", 145, "Blog"]];

// Which tab of the menu is underlined from here on
export const MENU = [
  ["A", 0, "Home"],
  ["A", 40, "About"],
  ["W", 3, "Publications"],
  ["q", 6, "Projects"],
  ["F", 3, "About"],
  ["F", 145, "Blog"],
  ["F", 165, "Connect"],
];
