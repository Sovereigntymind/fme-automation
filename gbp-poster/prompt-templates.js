import { TONE_GUIDE, BUSINESS_CONTEXT } from "./services.js";

export function buildPrompt(postType, service) {
  const base = `
You are writing a Google Business Profile post for ${BUSINESS_CONTEXT}

Tone guide:
${TONE_GUIDE}

Service context:
- Service: ${service.name}
- What it is: ${service.description}
- Problem it solves: ${service.problem}
`;

  if (postType === "tip") {
    return `${base}
Write a helpful marketing tip related to "${service.name}" that a Florida small business owner would find genuinely useful.
The tip should stand on its own — don't make it a sales pitch.
Mention Freeland Marketing naturally at the end as someone who can help if they want to take it further.
`;
  }

  if (postType === "spotlight") {
    return `${base}
Write a Google Business Profile post that spotlights our "${service.name}" service.
Explain what the problem is, how we solve it, and who it's best for.
Keep it grounded and real — no hype.
End with an invitation to book a free strategy call at freelandme.com.
`;
  }

  if (postType === "promo") {
    return `${base}
Write a Google Business Profile post that lets local Florida businesses know we have availability to take on new clients for "${service.name}".
Make it feel genuine and low-pressure — not a hard sell.
Mention no contracts and direct access to our team.
End with freelandme.com or our free strategy call offer.
`;
  }
}

export function getPostType(weekNumber) {
  const types = ["tip", "spotlight", "promo"];
  return types[weekNumber % 3];
}
