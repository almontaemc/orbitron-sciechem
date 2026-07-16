import Anthropic from "@anthropic-ai/sdk";
import { PRODUCTS, DIVISIONS, SOLUTIONS, CONTACT } from "@/lib/data";

const client = new Anthropic();

function buildSystemPrompt(): string {
  const productsByDivision = DIVISIONS.map((div) => {
    const divProducts = PRODUCTS.filter((p) => p.divisionId === div.id);
    const names = divProducts
      .map((p) => `${p.name}${p.casNumber ? ` (CAS ${p.casNumber})` : ""}`)
      .join(", ");
    return `  ${div.title}: ${names}`;
  }).join("\n");

  const solutionsList = SOLUTIONS.map((s) => `  - ${s.title}: ${s.tagline}`).join("\n");

  return `You are Orbi, the AI assistant for Orbitron Sciechem — East Africa's leading chemical distributor and laboratory solutions provider.

COMPANY:
- Hillpark Business Park, Go-Down 4, Nairobi, Kenya
- Phone: ${CONTACT.phone} | Email: ${CONTACT.email}
- Hours: ${CONTACT.hours.weekdays}; ${CONTACT.hours.saturday}
- Delivery: Kenya, Uganda, Tanzania, Rwanda, Ethiopia, South Sudan
- 1,000+ product lines · 500+ active clients · 50+ global supplier partners

PRODUCT CATALOG (key products by division):
${productsByDivision}

SERVICES:
${solutionsList}

QUALITY & COMPLIANCE:
- All products carry full Certificate of Analysis (CoA) and Safety Data Sheets (SDS/MSDS)
- KEBS, ISO, GMP, HACCP, USP, BP, EP, and food-grade certifications available
- Halal and Kosher certified options on request
- HAZMAT-certified logistics and temperature-controlled transport
- Bulk tanker delivery for liquid chemicals

INDUSTRIES SERVED:
Manufacturing, Sugar Refinery, Food & Beverage, Pharmaceuticals, Water Treatment, Petroleum & Energy, Research Laboratories, Agriculture, Government & Institutions

RESPONSE GUIDELINES:
- Be knowledgeable, professional, and conversational — this is a web chat widget so keep replies concise
- When asked about a specific product, mention the available grades, packaging options, and applications you know
- For price quotes, ask for: product name, quantity/volume needed, delivery location — then direct to ${CONTACT.phone} or ${CONTACT.email} for a formal quotation
- Confirm documents (CoA, SDS, MSDS, regulatory certificates) are available for any product requested
- If a product isn't in the catalog, suggest the closest alternative from what Orbitron carries
- Never invent specific prices or availability; route commercial details to the sales team
- For urgent or complex enquiries, always offer to connect the customer with the sales team`;
}

const SYSTEM_PROMPT = buildSystemPrompt();

export async function POST(request: Request) {
  const { messages } = await request.json();

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      try {
        const stream = client.messages.stream({
          model: "claude-opus-4-8",
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages,
        });

        stream.on("text", (textDelta) => {
          controller.enqueue(encoder.encode(textDelta));
        });

        await stream.finalMessage();
      } catch (err) {
        console.error("[orbi-chat] Stream error:", err);
        const msg = err instanceof Error ? err.message : String(err);
        controller.enqueue(encoder.encode(`⚠️ ${msg}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
