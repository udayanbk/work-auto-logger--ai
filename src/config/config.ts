import dotenv from "dotenv";

dotenv.config();

export const config = {
  baseUrl: process.env.BASE_URL!,
  paths: {
    timesheet: process.env.TIMESHEET_PATH!,
    schedule: process.env.SCHEDULE_PATH!
  }
};