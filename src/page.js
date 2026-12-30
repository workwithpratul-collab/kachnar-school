import "./styles/base.css";
import "./styles/pages.css";
import { startTalk, slip } from "./ui/talk.js";
import { startBills } from "./ui/bill.js";
import { startTicks } from "./ui/ticks.js";
import { startBoard } from "./ui/board.js";

startTalk();
startBills();
startTicks();
startBoard();
const box = /** @type {HTMLElement|null} */ (document.querySelector("main [data-slip]"));
if (box) slip(box, box.dataset.want ?? "");
