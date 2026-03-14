import Anthropic from "@anthropic-ai/sdk";
import { SERVICES } from "./services.js";
import { buildFacebookPrompt, buildInstagramPrompt, getPostType } from "./prompt-templates.js";

// --- Config from environment ---
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const FB_PAGE_ID = process.env.FB_PAGE_ID;
const FB_PAGE_ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;
const IG_USER_ID = process.env.IG_USER_ID;               // optional — set to enable Instagram
const IG_IMAGE_URL = process.env.IG_IMAGE_URL;           // optional — public image URL for IG posts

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
    max_tokens: 400,
    messages: [{ role: "user", content: prompt }],
  });
  return message.content[0].text.trim();
}

// --- Post to Facebook Page ---
async function postToFacebook(message) {
  const url = `https://graph.facebook.com/v21.0/${FB_PAGE_ID}/feed`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      access_token: FB_PAGE_ACCESS_TOKEN,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Facebook API error: ${response.status} — ${error}`);
  }

  return await response.json();
}

// --- Post to Instagram (requires image URL) ---
async function postToInstagram(caption) {
  if (!IG_USER_ID || !IG_IMAGE_URL) {
    console.log("Instagram skipped — IG_USER_ID or IG_IMAGE_URL not set.");
    return null;
  }

  // Step 1: Create media container
  const containerRes = await fetch(
    `https://graph.facebook.com/v21.0/${IG_USER_ID}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: IG_IMAGE_URL,
        caption,
        access_token: FB_PAGE_ACCESS_TOKEN,
      }),
    }
  );

  if (!containerRes.ok) {
    const error = await containerRes.text();
    throw new Error(`Instagram container error: ${containerRes.status} — ${error}`);
  }

  const { id: creationId } = await containerRes.json();

  // Step 2: Publish container
  const publishRes = await fetch(
    `https://graph.facebook.com/v21.0/${IG_USER_ID}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: creationId,
        access_token: FB_PAGE_ACCESS_TOKEN,
      }),
    }
  );

  if (!publishRes.ok) {
    const error = await publishRes.text();
    throw new Error(`Instagram publish error: ${publishRes.status} — ${error}`);
  }

  return await publishRes.json();
}

// --- Main ---
async function main() {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, 3=Wed, 5=Fri
  const weekNumber = getWeekNumber();
  const postType = getPostType(dayOfWeek);
  const service = pickService(weekNumber);

  console.log(`Day: ${dayOfWeek} | Week: ${weekNumber} | Post type: ${postType} | Service: ${service.name}`);

  // --- Facebook ---
  console.log("\nGenerating Facebook post...");
  const fbPrompt = buildFacebookPrompt(postType, service);
  const fbText = await generatePost(fbPrompt);
  console.log("\n--- Facebook Post ---");
  console.log(fbText);
  console.log("---------------------\n");

  console.log("Posting to Facebook...");
  const fbResult = await postToFacebook(fbText);
  console.log("Facebook post published! ID:", fbResult.id);

  // --- Instagram ---
  if (IG_USER_ID && IG_IMAGE_URL) {
    console.log("\nGenerating Instagram caption...");
    const igPrompt = buildInstagramPrompt(postType, service);
    const igCaption = await generatePost(igPrompt);
    console.log("\n--- Instagram Caption ---");
    console.log(igCaption);
    console.log("-------------------------\n");

    console.log("Posting to Instagram...");
    const igResult = await postToInstagram(igCaption);
    if (igResult) {
      console.log("Instagram post published! ID:", igResult.id);
    }
  } else {
    console.log("Instagram skipped — set IG_USER_ID and IG_IMAGE_URL secrets to enable.");
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
