import { PrismaClient, Frequency } from "@prisma/client";
import { createHash } from "crypto";

const prisma = new PrismaClient();

function hashPin(pin: string): string {
  return createHash("sha256").update(pin).digest("hex");
}

interface TemplateData {
  sortOrder: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  frequency: Frequency;
  frequencyDays?: number;
  requiresProofOfWork: boolean;
  requiresConfirmation: boolean;
  confirmationLabel?: string;
  isHardStop: boolean;
  hardStopMinutes?: number;
  priority: number;
  streakTaskKey?: string;
  gateKeepers: string[];
  rotationProjects: string[];
}

const templates: TemplateData[] = [
  {
    sortOrder: 1,
    title: "Morning Routine & Duolingo German",
    description: "Morning routine followed by 30min Duolingo German lesson",
    startTime: "07:30",
    endTime: "08:30",
    frequency: Frequency.DAILY,
    requiresProofOfWork: false,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    streakTaskKey: "duolingo-german",
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 2,
    title: "Trading Study (Zerodha Varsity) & Pre-Market Levels",
    description: "Study trading concepts and mark pre-market support/resistance levels",
    startTime: "08:30",
    endTime: "09:30",
    frequency: Frequency.DAILY,
    requiresProofOfWork: false,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    streakTaskKey: "trading-study",
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 3,
    title: "Indian Options Trading — HARD STOP 11:30 AM",
    description: "Live options trading session. MUST exit all positions and close broker by 11:30 AM IST.",
    startTime: "09:30",
    endTime: "11:30",
    frequency: Frequency.DAILY,
    requiresProofOfWork: false,
    requiresConfirmation: true,
    confirmationLabel: "Confirm Broker Closed",
    isHardStop: true,
    hardStopMinutes: 5,
    priority: 5,
    streakTaskKey: "market-exit",
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 4,
    title: "Cook Lunch, Eat & Screen-Free Reset",
    description: "Prepare lunch, eat mindfully, no screens",
    startTime: "11:35",
    endTime: "13:00",
    frequency: Frequency.DAILY,
    requiresProofOfWork: false,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 5,
    title: "UNTOUCHABLE: C++ NeetCode (DSA → LLD → HLD)",
    description: "2-hour focused C++ problem solving. DSA first, then LLD, then HLD. Non-negotiable.",
    startTime: "13:30",
    endTime: "15:30",
    frequency: Frequency.DAILY,
    requiresProofOfWork: true,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 10,
    streakTaskKey: "cpp-neetcode",
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 6,
    title: "Primary Income MVP: Local Business WhatsApp/Booking Agents",
    description: "Build and ship features for local business automation MVP",
    startTime: "16:00",
    endTime: "19:00",
    frequency: Frequency.DAILY,
    requiresProofOfWork: true,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    streakTaskKey: "income-mvp",
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 7,
    title: "Exercise, Cook Dinner & Eat",
    description: "Physical exercise followed by dinner preparation and eating",
    startTime: "19:15",
    endTime: "20:45",
    frequency: Frequency.DAILY,
    requiresProofOfWork: false,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    gateKeepers: [],
    rotationProjects: [],
  },
  {
    sortOrder: 8,
    title: "Evening Rotation Slot",
    description: "Work on personal projects in rotation. Shows most overdue project in 4-day window.",
    startTime: "21:00",
    endTime: "23:00",
    frequency: Frequency.EVERY_N_DAYS,
    frequencyDays: 4,
    requiresProofOfWork: false,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    streakTaskKey: "evening-rotation",
    gateKeepers: ["market-exit", "cpp-neetcode"],
    rotationProjects: [
      "Personal NAS Software",
      "Lookbook/Magazine SaaS",
      "Kala Pravah Brand",
    ],
  },
  {
    sortOrder: 9,
    title: "Sleep Lock",
    description: "Wind down and sleep. No screens after 23:00.",
    startTime: "23:00",
    endTime: "07:00",
    frequency: Frequency.DAILY,
    requiresProofOfWork: false,
    requiresConfirmation: false,
    isHardStop: false,
    priority: 0,
    gateKeepers: [],
    rotationProjects: [],
  },
];

const streakTaskKeys = [
  "duolingo-german",
  "trading-study",
  "market-exit",
  "cpp-neetcode",
  "income-mvp",
  "evening-rotation",
];

async function main() {
  await prisma.appSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      pinHash: hashPin("1234"),
    },
  });

  for (const t of templates) {
    await prisma.scheduleTemplate.upsert({
      where: { sortOrder: t.sortOrder },
      update: {
        title: t.title,
        description: t.description,
        startTime: t.startTime,
        endTime: t.endTime,
        frequency: t.frequency,
        frequencyDays: t.frequencyDays ?? null,
        requiresProofOfWork: t.requiresProofOfWork,
        requiresConfirmation: t.requiresConfirmation,
        confirmationLabel: t.confirmationLabel ?? null,
        isHardStop: t.isHardStop,
        hardStopMinutes: t.hardStopMinutes ?? null,
        priority: t.priority,
        streakTaskKey: t.streakTaskKey ?? null,
        gateKeepers: t.gateKeepers,
        rotationProjects: t.rotationProjects,
      },
      create: t,
    });
  }

  for (const taskKey of streakTaskKeys) {
    await prisma.taskStreak.upsert({
      where: { taskKey },
      update: {},
      create: { taskKey },
    });
  }

  console.log("Seed complete: settings, templates, and streaks created.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
