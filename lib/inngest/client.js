import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "wealthify", // Unique app ID
  isDev: process.env.NODE_ENV !== "production",
});