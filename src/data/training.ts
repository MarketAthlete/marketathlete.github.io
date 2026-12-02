/* The training floor. */
import { said } from "./said";

export const training = {
  lede: said.likeFitness,
  intro: [
    "Market Athlete is two things held together: markets and fitness. The channel says so in its first sentence, and again in how it ends.",
  ],
  second: said.mindBodyPortfolio,

  shortsTitle: "From the floor",
  shortsNote: "Two of the shorts on the channel are about training itself.",
  /* The ids of the uploads to show, from uploads.ts. */
  shorts: ["8cynK28Bvuc", "3JfwFkigEa8"],
  lines: [said.stagnantEnergy, said.theFireInside, said.loveTheProcess],

  kept: "What Erkan trains, and how, in Erkan's own words.",

  drill: {
    title: "The drill",
    lead: "Three reps, one for each of Erkan's three words. Hold, wait for the line, and let go on it. Nothing is scored and nothing is kept.",
    start: "Start the drill",
    hold: "Hold",
    holdHelp: "Press and hold the button, or hold the space bar. Let go when the marker meets the line.",
    again: "Go again",
    reps: [
      { word: "Precision", cue: "Let go exactly on the line." },
      { word: "Patience", cue: "It will look ready before it is. Wait for the line." },
      { word: "Execution", cue: "When it gets there, do not hesitate." },
    ],
    results: {
      on: "On the line.",
      early: "Early. The setup was not there yet.",
      late: "Late. It was there, and it went.",
    },
    done: "Three reps. The same three words, every session.",
    closing: said.stayPatient,
  },
};
