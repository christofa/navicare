import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaLibSQL({
  url: process.env.TURSO_DATABASE_URL ?? "file:./local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const prisma = new PrismaClient({ adapter });

const doctors = [
  {
    id: "d1",
    name: "Dr. Amina Yusuf",
    initials: "AY",
    specialty: "Internal Medicine",
    slot: "Today, 2:00 to 6:00pm",
    availableToday: true,
    sessions: 128,
  },
  {
    id: "d2",
    name: "Dr. Emmanuel Okoro",
    initials: "EO",
    specialty: "Cardiology",
    slot: "Today, 4:00 to 7:00pm",
    availableToday: true,
    sessions: 96,
  },
  {
    id: "d3",
    name: "Dr. Chioma Eze",
    initials: "CE",
    specialty: "Pulmonology",
    slot: "Today, 9:00am to 1:00pm",
    availableToday: true,
    sessions: 112,
  },
  {
    id: "d4",
    name: "Dr. Sadiq Ibrahim",
    initials: "SI",
    specialty: "Neurology",
    slot: "Tomorrow, 10:00am to 3:00pm",
    availableToday: false,
    sessions: 84,
  },
];

async function main() {
  for (const doctor of doctors) {
    await prisma.doctor.upsert({
      where: { id: doctor.id },
      update: doctor,
      create: doctor,
    });
  }

  console.log(`Seeded ${doctors.length} sample doctors.`);
}

main()
  .catch((error: unknown) => {
    console.error("Could not seed the database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });