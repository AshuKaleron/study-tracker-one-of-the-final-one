// UPSC Tracker V5 Phase 1 — Restructured schedule (Economy L33 + Polity L23 paired from Day 13)
const EXCEL_DEFAULT_DATA = {
  "schedule": [
    {
      "row_idx": 11,
      "day": 1,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 25,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 11,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 12,
      "day": 2,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 26,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 12,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 13,
      "day": 3,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 27,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 13,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 14,
      "day": 4,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 28,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 14,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 15,
      "day": 5,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 29,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 15,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 16,
      "day": 6,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 30,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 16,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 17,
      "day": 7,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 31,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 17,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 18,
      "day": 8,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 32,
          "done": "Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 18,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 19,
      "day": 9,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 19,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 20,
      "day": 10,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 20,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 21,
      "day": 11,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 21,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 22,
      "day": 12,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 22,
          "done": "Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 23,
      "day": 13,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 33,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 23,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 24,
      "day": 14,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 34,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 24,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 25,
      "day": 15,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 35,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 25,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 26,
      "day": 16,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 36,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 26,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 27,
      "day": 17,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 37,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 27,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 28,
      "day": 18,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 38,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 28,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 29,
      "day": 19,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 39,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 29,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 30,
      "day": 20,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 40,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 30,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 31,
      "day": 21,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 41,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 31,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 32,
      "day": 22,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 42,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 32,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 33,
      "day": 23,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 43,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 33,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 34,
      "day": 24,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 44,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 34,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 35,
      "day": 25,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 45,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 35,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 36,
      "day": 26,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 46,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 36,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 37,
      "day": 27,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 47,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 37,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 38,
      "day": 28,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 48,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 38,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 39,
      "day": 29,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 49,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 39,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 40,
      "day": 30,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 50,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 40,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 41,
      "day": 31,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 51,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 41,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 42,
      "day": 32,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 52,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 42,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 43,
      "day": 33,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 53,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 43,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 44,
      "day": 34,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 54,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 44,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 45,
      "day": 35,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 55,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 45,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 46,
      "day": 36,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 56,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 46,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 47,
      "day": 37,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 57,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 47,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 48,
      "day": 38,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Economy",
          "lec_num": 58,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 48,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 1: Economy + Polity"
    },
    {
      "row_idx": 49,
      "day": 39,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 1,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 1,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 49,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 50,
      "day": 40,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 2,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 2,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 50,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 51,
      "day": 41,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 3,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 3,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 51,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 52,
      "day": 42,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 4,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 4,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 52,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 53,
      "day": 43,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 5,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 5,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 53,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 54,
      "day": 44,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 6,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 6,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 54,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 55,
      "day": 45,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 7,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 7,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 55,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 56,
      "day": 46,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 8,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 8,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 56,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 57,
      "day": 47,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 9,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 9,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 57,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 58,
      "day": 48,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 10,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 10,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 58,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 59,
      "day": 49,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 11,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 11,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 59,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 60,
      "day": 50,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 12,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 12,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 60,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 61,
      "day": 51,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 13,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 13,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 61,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 62,
      "day": 52,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 14,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 14,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 62,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 63,
      "day": 53,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 15,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 15,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 63,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 64,
      "day": 54,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 16,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 16,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 64,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 65,
      "day": 55,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 17,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 17,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 65,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 66,
      "day": 56,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 18,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 18,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 66,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 67,
      "day": 57,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 19,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 19,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 67,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 68,
      "day": 58,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 20,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 20,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 68,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 69,
      "day": 59,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 21,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 21,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 69,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 70,
      "day": 60,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 22,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 22,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 70,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 71,
      "day": 61,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 23,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 23,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 71,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 72,
      "day": 62,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 24,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 24,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 72,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 73,
      "day": 63,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 25,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 25,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 73,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 74,
      "day": 64,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 26,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 26,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 74,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 75,
      "day": 65,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 27,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 27,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 75,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 76,
      "day": 66,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 28,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 28,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 76,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 77,
      "day": 67,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 29,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 29,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 77,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 78,
      "day": 68,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 30,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 30,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 78,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 79,
      "day": 69,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 31,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 31,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 79,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 80,
      "day": 70,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 32,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 32,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 80,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 81,
      "day": 71,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 33,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 33,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 81,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 82,
      "day": 72,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 34,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 34,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 82,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 83,
      "day": 73,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 35,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 35,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 83,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 84,
      "day": 74,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 36,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 36,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 84,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 85,
      "day": 75,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 37,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 37,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 85,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 86,
      "day": 76,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 38,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 38,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 86,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 87,
      "day": 77,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 39,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 39,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 87,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 88,
      "day": 78,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 40,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 40,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 88,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 89,
      "day": 79,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 41,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 41,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 89,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 90,
      "day": 80,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 42,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 42,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 90,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 91,
      "day": 81,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 43,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 43,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 91,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 92,
      "day": 82,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 44,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Modern History",
          "lec_num": 44,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 92,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 2: Geography + Modern History + Polity"
    },
    {
      "row_idx": 93,
      "day": 83,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 45,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 46,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 93,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 94,
      "day": 84,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 47,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 48,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 94,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 95,
      "day": 85,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 49,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 50,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 95,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 96,
      "day": 86,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 51,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 52,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 96,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 97,
      "day": 87,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 53,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 54,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 97,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 98,
      "day": 88,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 55,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 56,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 98,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 99,
      "day": 89,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 57,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 58,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 99,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 100,
      "day": 90,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 59,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 60,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 100,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 101,
      "day": 91,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 61,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 62,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 101,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 102,
      "day": 92,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 63,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 64,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 102,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 103,
      "day": 93,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 65,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 66,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 103,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 104,
      "day": 94,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 67,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 68,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 104,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 105,
      "day": 95,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 69,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 70,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 105,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 106,
      "day": 96,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 71,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 72,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 106,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 107,
      "day": 97,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 73,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 74,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 107,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 108,
      "day": 98,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 75,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 76,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 108,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 109,
      "day": 99,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 77,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 78,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 109,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 110,
      "day": 100,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 79,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Geography",
          "lec_num": 80,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 110,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 111,
      "day": 101,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Geography",
          "lec_num": 81,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 111,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 3: Geography + Polity"
    },
    {
      "row_idx": 112,
      "day": 102,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 112,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 113,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 114,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 113,
      "day": 103,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 115,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 116,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 117,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 114,
      "day": 104,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 118,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 119,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 120,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 115,
      "day": 105,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 121,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 122,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 123,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 116,
      "day": 106,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 124,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 125,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 126,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 117,
      "day": 107,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 127,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 128,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 129,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 118,
      "day": 108,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 130,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 131,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 132,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 119,
      "day": 109,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 133,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 134,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 135,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 120,
      "day": 110,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 136,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 137,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 138,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 121,
      "day": 111,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 139,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 140,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 141,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 122,
      "day": 112,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 142,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 143,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 144,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 123,
      "day": 113,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 145,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 146,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 147,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 124,
      "day": 114,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 148,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 149,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 150,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 125,
      "day": 115,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 151,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 152,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 153,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 126,
      "day": 116,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 154,
          "done": "Not Done"
        },
        {
          "slot_idx": 2,
          "subject": "Polity",
          "lec_num": 155,
          "done": "Not Done"
        },
        {
          "slot_idx": 3,
          "subject": "Polity",
          "lec_num": 156,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    },
    {
      "row_idx": 127,
      "day": 117,
      "date": "",
      "slots": [
        {
          "slot_idx": 1,
          "subject": "Polity",
          "lec_num": 157,
          "done": "Not Done"
        }
      ],
      "phase": "Phase 4: Polity Sprint"
    }
  ],
  "chart_data": [
    {
      "day": 1,
      "date": "",
      "polity": 1,
      "economy": 1,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 2,
      "date": "",
      "polity": 2,
      "economy": 2,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 3,
      "date": "",
      "polity": 3,
      "economy": 3,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 4,
      "date": "",
      "polity": 4,
      "economy": 4,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 5,
      "date": "",
      "polity": 5,
      "economy": 5,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 6,
      "date": "",
      "polity": 6,
      "economy": 6,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 7,
      "date": "",
      "polity": 7,
      "economy": 7,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 8,
      "date": "",
      "polity": 8,
      "economy": 8,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 9,
      "date": "",
      "polity": 9,
      "economy": 8,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 10,
      "date": "",
      "polity": 10,
      "economy": 8,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 11,
      "date": "",
      "polity": 11,
      "economy": 8,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 12,
      "date": "",
      "polity": 12,
      "economy": 8,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 13,
      "date": "",
      "polity": 13,
      "economy": 9,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 14,
      "date": "",
      "polity": 14,
      "economy": 10,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 15,
      "date": "",
      "polity": 15,
      "economy": 11,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 16,
      "date": "",
      "polity": 16,
      "economy": 12,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 17,
      "date": "",
      "polity": 17,
      "economy": 13,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 18,
      "date": "",
      "polity": 18,
      "economy": 14,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 19,
      "date": "",
      "polity": 19,
      "economy": 15,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 20,
      "date": "",
      "polity": 20,
      "economy": 16,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 21,
      "date": "",
      "polity": 21,
      "economy": 17,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 22,
      "date": "",
      "polity": 22,
      "economy": 18,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 23,
      "date": "",
      "polity": 23,
      "economy": 19,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 24,
      "date": "",
      "polity": 24,
      "economy": 20,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 25,
      "date": "",
      "polity": 25,
      "economy": 21,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 26,
      "date": "",
      "polity": 26,
      "economy": 22,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 27,
      "date": "",
      "polity": 27,
      "economy": 23,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 28,
      "date": "",
      "polity": 28,
      "economy": 24,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 29,
      "date": "",
      "polity": 29,
      "economy": 25,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 30,
      "date": "",
      "polity": 30,
      "economy": 26,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 31,
      "date": "",
      "polity": 31,
      "economy": 27,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 32,
      "date": "",
      "polity": 32,
      "economy": 28,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 33,
      "date": "",
      "polity": 33,
      "economy": 29,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 34,
      "date": "",
      "polity": 34,
      "economy": 30,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 35,
      "date": "",
      "polity": 35,
      "economy": 31,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 36,
      "date": "",
      "polity": 36,
      "economy": 32,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 37,
      "date": "",
      "polity": 37,
      "economy": 33,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 38,
      "date": "",
      "polity": 38,
      "economy": 34,
      "modern_history": 0,
      "geography": 0
    },
    {
      "day": 39,
      "date": "",
      "polity": 39,
      "economy": 34,
      "modern_history": 1,
      "geography": 1
    },
    {
      "day": 40,
      "date": "",
      "polity": 40,
      "economy": 34,
      "modern_history": 2,
      "geography": 2
    },
    {
      "day": 41,
      "date": "",
      "polity": 41,
      "economy": 34,
      "modern_history": 3,
      "geography": 3
    },
    {
      "day": 42,
      "date": "",
      "polity": 42,
      "economy": 34,
      "modern_history": 4,
      "geography": 4
    },
    {
      "day": 43,
      "date": "",
      "polity": 43,
      "economy": 34,
      "modern_history": 5,
      "geography": 5
    },
    {
      "day": 44,
      "date": "",
      "polity": 44,
      "economy": 34,
      "modern_history": 6,
      "geography": 6
    },
    {
      "day": 45,
      "date": "",
      "polity": 45,
      "economy": 34,
      "modern_history": 7,
      "geography": 7
    },
    {
      "day": 46,
      "date": "",
      "polity": 46,
      "economy": 34,
      "modern_history": 8,
      "geography": 8
    },
    {
      "day": 47,
      "date": "",
      "polity": 47,
      "economy": 34,
      "modern_history": 9,
      "geography": 9
    },
    {
      "day": 48,
      "date": "",
      "polity": 48,
      "economy": 34,
      "modern_history": 10,
      "geography": 10
    },
    {
      "day": 49,
      "date": "",
      "polity": 49,
      "economy": 34,
      "modern_history": 11,
      "geography": 11
    },
    {
      "day": 50,
      "date": "",
      "polity": 50,
      "economy": 34,
      "modern_history": 12,
      "geography": 12
    },
    {
      "day": 51,
      "date": "",
      "polity": 51,
      "economy": 34,
      "modern_history": 13,
      "geography": 13
    },
    {
      "day": 52,
      "date": "",
      "polity": 52,
      "economy": 34,
      "modern_history": 14,
      "geography": 14
    },
    {
      "day": 53,
      "date": "",
      "polity": 53,
      "economy": 34,
      "modern_history": 15,
      "geography": 15
    },
    {
      "day": 54,
      "date": "",
      "polity": 54,
      "economy": 34,
      "modern_history": 16,
      "geography": 16
    },
    {
      "day": 55,
      "date": "",
      "polity": 55,
      "economy": 34,
      "modern_history": 17,
      "geography": 17
    },
    {
      "day": 56,
      "date": "",
      "polity": 56,
      "economy": 34,
      "modern_history": 18,
      "geography": 18
    },
    {
      "day": 57,
      "date": "",
      "polity": 57,
      "economy": 34,
      "modern_history": 19,
      "geography": 19
    },
    {
      "day": 58,
      "date": "",
      "polity": 58,
      "economy": 34,
      "modern_history": 20,
      "geography": 20
    },
    {
      "day": 59,
      "date": "",
      "polity": 59,
      "economy": 34,
      "modern_history": 21,
      "geography": 21
    },
    {
      "day": 60,
      "date": "",
      "polity": 60,
      "economy": 34,
      "modern_history": 22,
      "geography": 22
    },
    {
      "day": 61,
      "date": "",
      "polity": 61,
      "economy": 34,
      "modern_history": 23,
      "geography": 23
    },
    {
      "day": 62,
      "date": "",
      "polity": 62,
      "economy": 34,
      "modern_history": 24,
      "geography": 24
    },
    {
      "day": 63,
      "date": "",
      "polity": 63,
      "economy": 34,
      "modern_history": 25,
      "geography": 25
    },
    {
      "day": 64,
      "date": "",
      "polity": 64,
      "economy": 34,
      "modern_history": 26,
      "geography": 26
    },
    {
      "day": 65,
      "date": "",
      "polity": 65,
      "economy": 34,
      "modern_history": 27,
      "geography": 27
    },
    {
      "day": 66,
      "date": "",
      "polity": 66,
      "economy": 34,
      "modern_history": 28,
      "geography": 28
    },
    {
      "day": 67,
      "date": "",
      "polity": 67,
      "economy": 34,
      "modern_history": 29,
      "geography": 29
    },
    {
      "day": 68,
      "date": "",
      "polity": 68,
      "economy": 34,
      "modern_history": 30,
      "geography": 30
    },
    {
      "day": 69,
      "date": "",
      "polity": 69,
      "economy": 34,
      "modern_history": 31,
      "geography": 31
    },
    {
      "day": 70,
      "date": "",
      "polity": 70,
      "economy": 34,
      "modern_history": 32,
      "geography": 32
    },
    {
      "day": 71,
      "date": "",
      "polity": 71,
      "economy": 34,
      "modern_history": 33,
      "geography": 33
    },
    {
      "day": 72,
      "date": "",
      "polity": 72,
      "economy": 34,
      "modern_history": 34,
      "geography": 34
    },
    {
      "day": 73,
      "date": "",
      "polity": 73,
      "economy": 34,
      "modern_history": 35,
      "geography": 35
    },
    {
      "day": 74,
      "date": "",
      "polity": 74,
      "economy": 34,
      "modern_history": 36,
      "geography": 36
    },
    {
      "day": 75,
      "date": "",
      "polity": 75,
      "economy": 34,
      "modern_history": 37,
      "geography": 37
    },
    {
      "day": 76,
      "date": "",
      "polity": 76,
      "economy": 34,
      "modern_history": 38,
      "geography": 38
    },
    {
      "day": 77,
      "date": "",
      "polity": 77,
      "economy": 34,
      "modern_history": 39,
      "geography": 39
    },
    {
      "day": 78,
      "date": "",
      "polity": 78,
      "economy": 34,
      "modern_history": 40,
      "geography": 40
    },
    {
      "day": 79,
      "date": "",
      "polity": 79,
      "economy": 34,
      "modern_history": 41,
      "geography": 41
    },
    {
      "day": 80,
      "date": "",
      "polity": 80,
      "economy": 34,
      "modern_history": 42,
      "geography": 42
    },
    {
      "day": 81,
      "date": "",
      "polity": 81,
      "economy": 34,
      "modern_history": 43,
      "geography": 43
    },
    {
      "day": 82,
      "date": "",
      "polity": 82,
      "economy": 34,
      "modern_history": 44,
      "geography": 44
    },
    {
      "day": 83,
      "date": "",
      "polity": 83,
      "economy": 34,
      "modern_history": 44,
      "geography": 46
    },
    {
      "day": 84,
      "date": "",
      "polity": 84,
      "economy": 34,
      "modern_history": 44,
      "geography": 48
    },
    {
      "day": 85,
      "date": "",
      "polity": 85,
      "economy": 34,
      "modern_history": 44,
      "geography": 50
    },
    {
      "day": 86,
      "date": "",
      "polity": 86,
      "economy": 34,
      "modern_history": 44,
      "geography": 52
    },
    {
      "day": 87,
      "date": "",
      "polity": 87,
      "economy": 34,
      "modern_history": 44,
      "geography": 54
    },
    {
      "day": 88,
      "date": "",
      "polity": 88,
      "economy": 34,
      "modern_history": 44,
      "geography": 56
    },
    {
      "day": 89,
      "date": "",
      "polity": 89,
      "economy": 34,
      "modern_history": 44,
      "geography": 58
    },
    {
      "day": 90,
      "date": "",
      "polity": 90,
      "economy": 34,
      "modern_history": 44,
      "geography": 60
    },
    {
      "day": 91,
      "date": "",
      "polity": 91,
      "economy": 34,
      "modern_history": 44,
      "geography": 62
    },
    {
      "day": 92,
      "date": "",
      "polity": 92,
      "economy": 34,
      "modern_history": 44,
      "geography": 64
    },
    {
      "day": 93,
      "date": "",
      "polity": 93,
      "economy": 34,
      "modern_history": 44,
      "geography": 66
    },
    {
      "day": 94,
      "date": "",
      "polity": 94,
      "economy": 34,
      "modern_history": 44,
      "geography": 68
    },
    {
      "day": 95,
      "date": "",
      "polity": 95,
      "economy": 34,
      "modern_history": 44,
      "geography": 70
    },
    {
      "day": 96,
      "date": "",
      "polity": 96,
      "economy": 34,
      "modern_history": 44,
      "geography": 72
    },
    {
      "day": 97,
      "date": "",
      "polity": 97,
      "economy": 34,
      "modern_history": 44,
      "geography": 74
    },
    {
      "day": 98,
      "date": "",
      "polity": 98,
      "economy": 34,
      "modern_history": 44,
      "geography": 76
    },
    {
      "day": 99,
      "date": "",
      "polity": 99,
      "economy": 34,
      "modern_history": 44,
      "geography": 78
    },
    {
      "day": 100,
      "date": "",
      "polity": 100,
      "economy": 34,
      "modern_history": 44,
      "geography": 80
    },
    {
      "day": 101,
      "date": "",
      "polity": 101,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 102,
      "date": "",
      "polity": 104,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 103,
      "date": "",
      "polity": 107,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 104,
      "date": "",
      "polity": 110,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 105,
      "date": "",
      "polity": 113,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 106,
      "date": "",
      "polity": 116,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 107,
      "date": "",
      "polity": 119,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 108,
      "date": "",
      "polity": 122,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 109,
      "date": "",
      "polity": 125,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 110,
      "date": "",
      "polity": 128,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 111,
      "date": "",
      "polity": 131,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 112,
      "date": "",
      "polity": 134,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 113,
      "date": "",
      "polity": 137,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 114,
      "date": "",
      "polity": 140,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 115,
      "date": "",
      "polity": 143,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 116,
      "date": "",
      "polity": 146,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    },
    {
      "day": 117,
      "date": "",
      "polity": 147,
      "economy": 34,
      "modern_history": 44,
      "geography": 81
    }
  ],
  "sunday_makeup": []
};
