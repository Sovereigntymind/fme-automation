import { TONE_GUIDE, BUSINESS_CONTEXT } from "./services.js";

export function getPostType(dayOfWeek) {
  // Monday = 1, Wednesday = 3, Friday = 5
  if (dayOfWeek === 1) return "tip";
  if (dayOfWeek === 3) return "spotlight";
  if (dayOfWeek === 5) return "promo";
  return "tip"; // fallback for manual runs
}

export function buildFacebookPrompt(postType, service) {
  const base = `
You are writing a Facebook post for ${BUSINESS_CONTEXT}

Tone guide:
${TONE_GUIDE}
- Maximum 500 characters (Facebook sweet spot for engagement)
- No hashtags

Service context:
- Service: ${service.name}
- What it is: ${service.description}
- Problem it solves: ${service.problem}
`;

  if (postType === "tip") {
    return `${base}
Write a genuinely useful tip related to "${service.name}" that a business owner would find valuable.
The tip should stand on its own — not a sales pitch.
Mention Freeland Marketing naturally at the end as someone who can help if they want to go further.
`;
  }

  if (postType === "spotlight") {
    return `${base}
Write a Facebook post spotlighting our "${service.name}" service.
Explain the problem it solves and who it's for.
Keep it grounded and real — no hype.
End with an invitation to book a free strategy call at freelandme.com.
`;
  }

  if (postType === "promo") {
    return `${base}
Write a Facebook post letting businesses know we have availability for new clients for "${service.name}".
Make it feel genuine and low-pressure — not a hard sell.
Mention no contracts and direct access to our team.
End with freelandme.com or our free strategy call offer.
`;
  }
}

export function buildInstagramPrompt(postType, service) {
  const base = `
You are writing an Instagram caption for ${BUSINESS_CONTEXT}

Tone guide:
${TONE_GUIDE}
- Maximum 300 characters for the caption (keep it punchy for Instagram)
- Add 5 to 8 relevant hashtags at the end on a new line (hashtags are appropriate for Instagram)
- Mix broad and niche hashtags (e.g. #marketing #smallbusiness #FloridaBusiness #socialmediamarketing)

Service context:
- Service: ${service.name}
- What it is: ${service.description}
- Problem it solves: ${service.problem}
`;

  if (postType === "tip") {
    return `${base}
Write a short, punchy Instagram caption with a useful tip related to "${service.name}".
Hook them in the first line. Keep the tip actionable.
End with a soft CTA to visit freelandme.com or book a free call.
Then add relevant hashtags on a new line.
`;
  }

  if (postType === "spotlight") {
    return `${base}
Write an Instagram caption spotlighting our "${service.name}" service.
Lead with the problem, follow with the solution, end with a CTA.
Then add relevant hashtags on a new line.
`;
  }

  if (postType === "promo") {
    return `${base}
Write an Instagram caption announcing availability for new clients for "${service.name}".
Low-pressure, genuine tone. Mention no contracts.
End with freelandme.com. Then add relevant hashtags on a new line.
`;
  }
}
