import Anthropic from "@anthropic-ai/sdk";
import { google } from "googleapis";
import { SERVICES } from "./services.js";
import { buildPrompt, getPostType } from "./prompt-templates.js";

// --- Config from environment ---
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;
const GBP_ACCOUNT_ID = process.env.GBP_ACCOUNT_ID;
const GBP_LOCATION_ID = process.env.GBP_LOCATION_ID;

// --- Helpers ---
function getWeekNumber() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  return Math.floor((now - start) / (7 * 24 * 60 * 60 * 1000));
}

function pickService(weekNumber) {
  return SERVICES[weekNumber % SERVICES.length];
}

// --- Generate post with Claude ---
async function generatePost(prompt) {
  const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY });
  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 500,
    messages: [{ role: "user", content: prompt }],
  });
  return message.content[0].text.trim();
}

// --- Post to Google Business Profile ---
async function postToGBP(postText) {
  const auth = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET);
  auth.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

  const response = await fetch(
    `https://mybusiness.googleapis.com/v4/accounts/${GBP_ACCOUNT_ID}/locations/${GBP_LOCATION_ID}/localPosts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${(await auth.getAccessToken()).token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        languageCode: "en-US",
        summary: postText,
        topicType: "STANDARD",
        callToAction: {
          actionType: "LEARN_MORE",
          url: "https://freelandme.com",
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`GBP API error: ${response.status} — ${error}`);
  }

  return await response.json();
}

// --- Main ---
async function main() {
  const weekNumber = getWeekNumber();
  const postType = getPostType(weekNumber);
  const service = pickService(weekNumber);

  console.log(`Week ${weekNumber} | Post type: ${postType} | Service: ${service.name}`);

  const prompt = buildPrompt(postType, service);
  console.log("Generating post with Claude...");
  const postText = await generatePost(prompt);

  console.log("\n--- Generated Post ---");
  console.log(postText);
  console.log("----------------------\n");

  console.log("Posting to Google Business Profile...");
  const result = await postToGBP(postText);

  console.log("Successfully posted!");
  console.log("Post name:", result.name);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
