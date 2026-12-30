import "./styles/base.css";
import "./styles/day.css";
import { ROOT, still } from "./config.js";
import { startDay } from "./ui/day.js";
import { startTalk } from "./ui/talk.js";
import { startBills } from "./ui/bill.js";
import { startTicks } from "./ui/ticks.js";
import { startStops } from "./ui/stops.js";

startTalk();
startBills();
startTicks();
const root = document.documentElement;
let day = null;
try {
  if (!("DecompressionStream" in window)) throw new Error("old browser");
  day = startDay({ base: ROOT, still });
} catch (e) {
  root.dataset.why = String(e).slice(0, 300);
  // Without 3D the same day is a page of pictures and words.
  root.classList.remove("wait");
  root.classList.add("flat");
}
startStops(day);
