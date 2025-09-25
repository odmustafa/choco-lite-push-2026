import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

// Nightly seeding of availability refresh schedules at 02:00 UTC
crons.daily(
  "seed-availability-refresh",
  { hourUTC: 2, minuteUTC: 0 },
  api.integrations.kickoffAvailabilityScheduling,
  {}
);

// Hourly backup kick to ensure near-term shows keep getting scheduled
crons.hourly(
  "hourly-kick-availability-refresh",
  { minuteUTC: 5 },
  api.integrations.kickoffAvailabilityScheduling,
  {}
);

export default crons;
