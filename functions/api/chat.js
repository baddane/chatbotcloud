/**
 * Cloudflare Pages Function : POST /api/chat
 * Binding requis dans wrangler.toml : [ai] binding = "AI"
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  // CORRECTION : vérification que le binding AI est disponible
  if (!env.AI) {
    return new Response(
      JSON.stringify({ error: "Binding AI manquant. Vérifiez wrangler.toml." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  let question, pdfContent;

  // CORRECTION : parsing sécurisé du body
  try {
    const body = await request.json();
    question = body.question;
    pdfContent = body.context;
  } catch {
    return new Response(
      JSON.stringify({ error: "Corps de la requête invalide (JSON attendu)." }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // CORRECTION : validation des champs obligatoires
  if (!question || typeof question !== "string" || question.trim() === "") {
    return new Response(
      JSON.stringify({ error: "Le champ 'question' est requis." }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  if (!pdfContent || typeof pdfContent !== "string" || pdfContent.trim() === "") {
    return new Response(
      JSON.stringify({ error: "Le champ 'context' (contenu PDF) est requis." }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  try {
    const aiResponse = await env.AI.run("@cf/meta/llama-3-8b-instruct", {
      messages: [
        {
          role: "system",
          content:
            "Tu es un assistant qui répond uniquement en te basant sur le contexte PDF fourni. Si la réponse ne se trouve pas dans le contexte, dis-le clairement.",
        },
        {
          role: "user",
          content: `Contexte PDF :\n${pdfContent}\n\nQuestion : ${question.trim()}`,
        },
      ],
    });

    // CORRECTION : le modèle retourne { response: "..." } — on vérifie la structure
    const answer = aiResponse?.response ?? aiResponse?.result?.response;

    if (!answer) {
      return new Response(
        JSON.stringify({ error: "Le modèle AI n'a pas retourné de réponse." }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    return new Response(JSON.stringify({ answer }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Erreur lors de l'appel au modèle AI : " + err.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

// CORRECTION : handler OPTIONS pour CORS (utile en dev local)
export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
