const loader = document.getElementById("loader");

async function searchWord() {
  const word = document.getElementById("wordInput").value;
  const resultDiv = document.getElementById("result");

  if (!word) return;

  loader.classList.remove("hidden");
  resultDiv.innerHTML = "";

  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    const data = await res.json();

    loader.classList.add("hidden");

    if (data.title) {
      resultDiv.innerHTML = "❌ Word not found";
      return;
    }

    const info = data[0];

    const meaning = info.meanings[0].definitions[0].definition;
    const example = info.meanings[0].definitions[0].example || "No example";

    const synonyms = info.meanings[0].synonyms.slice(0,5).join(", ") || "None";
    const antonyms = info.meanings[0].antonyms.slice(0,5).join(", ") || "None";
    resultDiv.innerHTML = `
    <h2>${word} 🔊 <button onclick="speakWord('${word}', '${meaning}')">🔊</button></h2>
    <p><b>Meaning:</b> ${meaning}</p>
    <p><b>Example:</b> ${example}</p>
    <p><b>Synonyms:</b> ${synonyms}</p>
    <p><b>Antonyms:</b> ${antonyms}</p>
    `;
  } catch {
    loader.classList.add("hidden");
    resultDiv.innerHTML = "⚠️ Error fetching data";
  }
}

function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Voice recognition not supported");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.continuous = false;

  recognition.start();

  recognition.onresult = function(event) {
  let transcript = event.results[0][0].transcript;

  console.log("Raw:", transcript);

  // ✅ REMOVE punctuation + extra spaces
  transcript = transcript
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, "")
    .trim();


  console.log("Cleaned:", transcript);

  document.getElementById("wordInput").value = transcript;

  searchWord(); // auto search
};

  recognition.onerror = function(event) {
    console.error("Speech error:", event.error);
  };

}
