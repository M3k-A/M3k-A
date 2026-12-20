// goGreen: draws "M3K-A 7-7" on your 2025 GitHub contribution graph.
// Runs in GitHub Actions; no local setup required.

import jsonfile from "jsonfile";
import moment from "moment";
import { simpleGit } from "simple-git";

const path = "./data.json";
const git = simpleGit();

// Top-left square of the 2025 graph: the Sunday on or before Jan 1.
const START = "2024-12-29";

// [x = week, y = day (0 is Sunday), commits]. More commits, darker green.
const ART = [
  [3, 0, 10], [3, 1, 10], [3, 2, 10], [3, 3, 10], [3, 4, 10], [3, 5, 10], [3, 6, 10], [4, 1, 10],
  [5, 2, 10], [5, 3, 10], [6, 1, 10], [7, 0, 10], [7, 1, 10], [7, 2, 10], [7, 3, 10], [7, 4, 10],
  [7, 5, 10], [7, 6, 10], [9, 0, 10], [9, 6, 10], [10, 0, 10], [10, 3, 10], [10, 6, 10], [11, 0, 10],
  [11, 3, 10], [11, 6, 10], [12, 0, 10], [12, 3, 10], [12, 6, 10], [13, 1, 10], [13, 2, 10], [13, 4, 10],
  [13, 5, 10], [15, 0, 10], [15, 1, 10], [15, 2, 10], [15, 3, 10], [15, 4, 10], [15, 5, 10], [15, 6, 10],
  [16, 3, 10], [17, 2, 10], [17, 4, 10], [18, 1, 10], [18, 5, 10], [19, 0, 10], [19, 6, 10], [21, 3, 10],
  [22, 3, 10], [23, 3, 10], [25, 1, 10], [25, 2, 10], [25, 3, 10], [25, 4, 10], [25, 5, 10], [25, 6, 10],
  [26, 0, 10], [26, 3, 10], [27, 0, 10], [27, 3, 10], [28, 0, 10], [28, 3, 10], [29, 1, 10], [29, 2, 10],
  [29, 3, 10], [29, 4, 10], [29, 5, 10], [29, 6, 10], [35, 0, 10], [36, 0, 10], [36, 4, 10], [36, 5, 10],
  [36, 6, 10], [37, 0, 10], [37, 3, 10], [38, 0, 10], [38, 2, 10], [39, 0, 10], [39, 1, 10], [41, 3, 10],
  [42, 3, 10], [43, 3, 10], [45, 0, 10], [46, 0, 10], [46, 4, 10], [46, 5, 10], [46, 6, 10], [47, 0, 10],
  [47, 3, 10], [48, 0, 10], [48, 2, 10], [49, 0, 10], [49, 1, 10],
];

const TOTAL = ART.reduce((sum, [, , commits]) => sum + commits, 0);
let count = 0;

const markCommit = async (x, y) => {
  // Noon UTC avoids timezone shifts into a neighbouring square.
  const date = moment.utc(START).add(x, "w").add(y, "d").hour(12).format();
  const data = { date, count: ++count };
  await jsonfile.writeFile(path, data);
  await git.add([path]).commit(date, { "--date": date });
};

const drawGraph = async () => {
  for (const [x, y, commits] of ART) {
    for (let i = 0; i < commits; i++) await markCommit(x, y);
    process.stdout.write(`\\r${count} / ${TOTAL} commits`);
  }
  console.log("\\nPushing...");
  await git.push(["-u", "origin", "HEAD"]);
  console.log("\\nDone. Open your profile and select 2025.");
};

drawGraph().catch((err) => {
  console.error("\\n" + err.message);
  process.exit(1);
});
