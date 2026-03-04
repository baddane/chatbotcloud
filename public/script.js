let pdfText = "";

document.getElementById("pdfFile").addEventListener("change", async function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const statusEl = document.getElementById("pdf-status");
  const questionEl = document.getElementById("question");
  const sendBtn = document.getElementById("sendBtn");

  statusEl.textContent = "⏳ Chargement du PDF...";
  statusEl.className = "loading";
  pdfText = "";

  try {
    const arrayBuffer = await file.arrayBuffer();
    const typedarray = new Uint8Array(arrayBuffer);

    // CORRECTION : workerSrc doit être défini avant getDocument()
    const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pdfText += content.items.map((item) => item.str).join(" ") + " ";
    }

    statusEl.textContent = `✅ PDF chargé (${pdf.numPages} page(s), ${pdfText.length} caractères)`;
    statusEl.className = "success";
    questionEl.disabled = false;
    sendBtn.disabled = false;
  } catch (err) {
    statusEl.textContent = "❌ Erreur lors du chargement : " + err.message;
    statusEl.className = "error";
    console.error(err);
  }
});

async function askQuestion() {
  const question = document.getElementById("question").value.trim();
  const responseEl = document.getElementById("response");
  const sendBtn = document.getElementById("sendBtn");

  if (!question) {
    responseEl.textContent = "⚠️ Veuillez écrire une question.";
    return;
  }

  if (!pdfText) {
    responseEl.textContent = "⚠️ Veuillez d'abord charger un PDF.";
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = "⏳ En cours...";
  responseEl.textContent = "Réflexion en cours...";

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: question,
        // CORRECTION : limite à 12000 chars pour éviter de dépasser le contexte du LLM
        context: pdfText.substring(0, 12000),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Erreur serveur ${res.status}: ${errText}`);
    }

    const data = await res.json();

    // CORRECTION : vérification que la réponse contient bien le champ attendu
    if (data.answer) {
      responseEl.textContent = data.answer;
    } else if (data.error) {
      responseEl.textContent = "❌ " + data.error;
    } else {
      responseEl.textContent = "❌ Réponse inattendue du serveur.";
      console.error("Réponse reçue :", data);
    }
  } catch (err) {
    responseEl.textContent = "❌ Erreur : " + err.message;
    console.error(err);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Envoyer";
  }
}
