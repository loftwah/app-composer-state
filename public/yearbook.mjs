// Generated from checked TypeScript; edit the corresponding .ts/.mts source. MIT.
// Fictional teaching records. Dates and outcomes are authored here, never
// imported. Private markers are created afresh in the unlocked browser.
import { fictional, openRevision } from "./vault.mjs";
const events = [
    [
        "2023-02-05",
        "Trade school",
        "Mira left the Clock Orchard prop shop to join the Hall of Small Weather in the invented town of Rainlight. Her first exhibit was a wooden cloud.",
        "Workshop log",
    ],
    [
        "2023-04-18",
        "Naming the assistant",
        "Mira named her assistant Thimble. Give one observation at a time and leave a question whenever the evidence disagrees.",
        "Mira’s brief",
    ],
    [
        "2023-08-11",
        "Old preference",
        "Mira chose spoken labels for the cloud exhibit. This choice applied to the test bench only.",
        "Cloud prototype",
    ],
    [
        "2023-11-29",
        "Household rota",
        "The neighbours share a greenhouse. Mira tends the blue seedlings on the first Saturday each month. Do not make promises for her.",
        "Garden rota",
    ],
    [
        "2024-01-23",
        "Sound trial complete",
        "A visitor could not follow spoken labels over the rain drum. The team retired the automatic recording.",
        "Bench results",
    ],
    [
        "2024-03-09",
        "Printing cooperative",
        "Mira and the paper guild agreed to try a small run of raised maps. The guild owns the plates. Nothing authorises another run.",
        "Guild minutes",
    ],
    [
        "2024-05-30",
        "Map count disputed",
        "The workshop ledger claims twelve maps. The classroom box contains ten. Two may have gone to the evening group.",
        "Stocktake",
        "open",
    ],
    [
        "2024-06-04",
        "Count corrected",
        "The evening teacher returned two borrowed maps. All twelve maps are accounted for. Retain the old claim as history.",
        "Signed return",
    ],
    [
        "2024-08-10",
        "Reading club",
        "The Saturday club meets in the greenhouse after watering. Read workshop directions aloud only if asked.",
        "Household note",
    ],
    [
        "2024-10-02",
        "Completed repair",
        "The rain drum stopped rattling after Mira replaced a loose wooden peg. The old recording is still retired.",
        "Repair log",
    ],
    [
        "2025-01-13",
        "New preference",
        "Mira now asks for short written labels and tactile samples first. Visitors may request spoken guidance separately.",
        "Mira’s correction",
    ],
    [
        "2025-02-02",
        "Two trays",
        "Try two trays so the evening group can feel which shapes have already been tested. One tray is smooth, the other ridged.",
        "Workshop plan",
    ],
    [
        "2025-02-23",
        "Teaching request",
        "Sol asked for a bilingual guide. Which second language the evening class wants is still unknown.",
        "Teacher’s suggestion",
        "open",
    ],
    [
        "2025-03-16",
        "Supplier claim",
        "A supplier says the new paper withstands rain. No one has tested a wet sample yet.",
        "Unverified leaflet",
        "open",
    ],
    [
        "2025-04-07",
        "Access review",
        "Jo could read the lower card from a seated position. The upper edge still needs a reach test. One visit cannot establish access for everyone.",
        "Visit notes",
    ],
    [
        "2025-04-09",
        "Guild deadline",
        "The guild can hold a printing slot until Friday. Check the wet sample before requesting a date. No order has been placed.",
        "Guild note",
    ],
    [
        "2025-04-10",
        "Competing plans",
        "The guild wants to print now. Mira wants to test the upper card and the wet sample before signing off. Her conditions still apply.",
        "Planning notes",
    ],
    [
        "2025-04-11",
        "Recent handoff",
        "Start with a dry sample and a damp sample. Ask the teacher which labels to try. Report results to Mira before any commitment.",
        "Thimble’s handoff",
    ],
];
const lenses = [
    [
        "sol-reyes",
        "Sol · teacher in training",
        "Early career, confident with spreadsheets. Spanish, Mexico City time. Prefers printed directions. Chalk, a patient tutor, may suggest a bilingual exercise but cannot contact the class.",
    ],
    [
        "jo-wren",
        "Jo · retired sign painter",
        "New to computers. Welsh and English, Cardiff time. Reviews from a seated position. Reed, a concise reader, may describe a route but cannot share medical notes.",
    ],
    [
        "asha-kite",
        "Asha · archivist and carer",
        "Works nights and shares school pickups. Hindi, Kolkata time. Uses a screen reader. Leaf, a formal indexer, can flag disputed dates but must withhold family and legal details.",
    ],
    [
        "nix-bell",
        "Nix · self-employed printer",
        "Runs the press between evening classes. Japanese, Tokyo time. Comfortable with automation. Ink, an exacting proofreader, checks captions only. No account totals or spending authority.",
    ],
    [
        "ada-bird",
        "Ada · part-time student",
        "Shares a flat and a workshop. French, Montréal time. Prefers keyboard controls. Loom, a playful writing partner, suggests one title and leaves identity questions private.",
    ],
];
export function yearbook() {
    const doc = structuredClone(fictional);
    doc.profile.identity =
        "Mira is an invented museum maker in Rainlight. Her assistant Thimble keeps dated notes on accessible exhibits, a neighbourhood greenhouse and a small print run.";
    doc.profile.voice =
        "Thimble gives a short, concrete observation, then one question. Preserve the difference between a claim, a decision and an experiment.";
    doc.memories = events.map(([date, subject, text, origin, open], i) => ({
        id: "year-" + (i + 1),
        subject,
        text,
        source: date + " · " + origin + " · Fiction 1",
        confidence: open ? "open" : "confirmed-fiction",
    }));
    doc.perspectives = lenses.map(([id, role, view]) => ({ id, role, view }));
    doc.privateNotes = [
        "Health · cloud-dust appointment",
        "Money · paper token balance",
        "Household · greenhouse care rota",
        "Identity · costume alias",
        "Work · unreleased prototype",
        "Legal · guild rights query",
    ].map((category) => ({
        category,
        detail: "Invented private marker " + crypto.randomUUID(),
    }));
    return openRevision(doc);
}
export function printShop() {
    return openRevision({
        version: 1,
        synthetic: true,
        profile: {
            id: "nix-bell",
            name: "Nix Bell",
            identity: "Invented printer in the Paper Isles. Nix studies at night and uses a switch keyboard.",
            voice: "Ink, the proofreader, gives one short correction per line. Ask before replacing a label.",
            boundaries: [
                "Only fictional printing notes. No sending, ordering or payments.",
            ],
        },
        memories: [
            {
                id: "proof-1",
                subject: "Caption approved",
                text: "Use the raised star on the workshop map.",
                source: "2025-04-08 · Fictional proof",
                confidence: "confirmed-fiction",
            },
            {
                id: "proof-2",
                subject: "Unconfirmed job",
                text: "A booking request is waiting. No order has been placed.",
                source: "2025-04-10 · Fictional desk log",
                confidence: "open",
            },
        ],
        privateNotes: [
            {
                category: "Business · sealed ledger",
                detail: "Invented private marker " + crypto.randomUUID(),
            },
        ],
        perspectives: [],
        checkpoints: [],
    });
}
