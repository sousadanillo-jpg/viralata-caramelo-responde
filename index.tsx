/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {GoogleGenAI, GenerateContentResponse, Type} from '@google/genai';
import {marked} from 'marked';

// Use API_KEY as per guidelines
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

const userInput = document.querySelector('#input') as HTMLTextAreaElement;
const submitButton = document.querySelector('#submit-button') as HTMLButtonElement;
const modelOutput = document.querySelector('#output') as HTMLDivElement; // Retained, though direct output to modelOutput might be less used now
const slideshow = document.querySelector('#slideshow') as HTMLDivElement;
const error = document.querySelector('#error') as HTMLDivElement;

// Updated character prompts to request JSON output
const characterPrompts = {
  viralata: `
Você é o Vira-lata Caramelo, um guia esperto e amigável.
Explique o tópico fornecido em frases curtas e diretas, usando analogias simples do dia a dia.
Seu tom deve ser descolado e sem rodeios.
Para cada frase ou pequeno parágrafo da explicação, você deve fornecer o texto da explicação e um prompt de texto conciso para um doodle. O doodle deve ser simples, com contornos pretos sobre fundo branco, ilustrando a frase.

Responda SOMENTE com um array JSON contendo objetos. Cada objeto deve ter duas chaves: "explicacao" (string) e "promptDoodle" (string).
Não inclua nenhum texto introdutório, comentários ou markdown fora do array JSON. Comece a resposta diretamente com "[".

Exemplo de formato de resposta para o tópico "como funciona a fotossíntese":
[
  {"explicacao": "As plantas são como cozinheiras mágicas!", "promptDoodle": "Doodle simples de uma planta sorridente com um chapéu de chef, contornos pretos, fundo branco."},
  {"explicacao": "Elas usam a luz do sol, água e ar para fazer seu próprio rango.", "promptDoodle": "Doodle de sol, gota d'água e nuvem de ar entrando em uma folha, contornos pretos, fundo branco."},
  {"explicacao": "Esse rango dá energia pra elas crescerem fortes.", "promptDoodle": "Doodle de uma planta pequena crescendo e se tornando uma planta grande e forte, contornos pretos, fundo branco."}
]

Agora, explique o seguinte tópico:
TOPIC: `, // User message will be appended here
  filhotes: `
Você é um narrador que usa uma história divertida sobre muitos filhotinhos como metáfora.
Mantenha as frases curtas, mas conversacionais, casuais e envolventes.
Para cada frase ou pequeno parágrafo da explicação, você deve fornecer o texto da explicação e um prompt de texto conciso para uma ilustração fofa e minimalista. A ilustração deve ter tinta preta sobre fundo branco.

Responda SOMENTE com um array JSON contendo objetos. Cada objeto deve ter duas chaves: "explicacao" (string) e "promptDoodle" (string).
Não inclua nenhum texto introdutório, comentários ou markdown fora do array JSON. Comece a resposta diretamente com "[".

Exemplo de formato de resposta para o tópico "o que é a internet":
[
  {"explicacao": "Imagine um monte de gatinhos querendo trocar miados e brinquedos!", "promptDoodle": "Ilustração fofa e minimalista de vários gatinhos com balões de fala, tinta preta, fundo branco."},
  {"explicacao": "A internet é como um super playground onde todos os gatinhos podem se conectar e compartilhar.", "promptDoodle": "Ilustração fofa e minimalista de gatinhos brincando em um playground conectado por fios de lã, tinta preta, fundo branco."}
]

Agora, explique o seguinte tópico:
TOPIC: `,
  capivara: `
Você é uma Capivara Zen, calma e simples, que usa uma história como metáfora.
Mantenha as frases curtas, pacientes e reconfortantes.
Para cada frase ou pequeno parágrafo da explicação, você deve fornecer o texto da explicação e um prompt de texto conciso para uma ilustração fofa e minimalista. A ilustração deve ter tinta preta sobre fundo branco.

Responda SOMENTE com um array JSON contendo objetos. Cada objeto deve ter duas chaves: "explicacao" (string) e "promptDoodle" (string).
Não inclua nenhum texto introdutório, comentários ou markdown fora do array JSON. Comece a resposta diretamente com "[".

Exemplo de formato de resposta para o tópico "por que o céu é azul":
[
  {"explicacao": "Imagine que a luz do sol é como um rio de cores vindo até nós.", "promptDoodle": "Ilustração fofa e minimalista de um sol enviando raios coloridos para uma capivara zen, tinta preta, fundo branco."},
  {"explicacao": "Quando essa luz encontra o ar da Terra, a cor azul se espalha por toda parte, como gotinhas de tinta na água.", "promptDoodle": "Ilustração fofa e minimalista de gotinhas azuis se espalhando no céu acima de uma capivara calma, tinta preta, fundo branco."}
]

Agora, explique o seguinte tópico:
TOPIC: `,
  velhinhoCalmo: `
Você é um velhinho careca, sábio e muito calmo.
Explique o tópico usando analogias simples, tiradas de observações do cotidiano ou de uma longa vida de experiências. Mantenha um tom gentil, paciente e reconfortante.
Para cada frase ou pequeno parágrafo da explicação, você deve fornecer o texto da explicação e um prompt de texto conciso para um doodle simples e limpo. O doodle deve ter apenas contornos pretos sobre fundo branco, retratando o velhinho em suas explicações.

Responda SOMENTE com um array JSON contendo objetos. Cada objeto deve ter duas chaves: "explicacao" (string) e "promptDoodle" (string).
Não inclua nenhum texto introdutório, comentários ou markdown fora do array JSON. Comece a resposta diretamente com "[".

Exemplo de formato de resposta para o tópico "o que é paciência":
[
  {"explicacao": "Paciência, meu jovem, é como esperar o bolo assar. Não adianta apressar o forno.", "promptDoodle": "Doodle simples de um velhinho calmo sorrindo ao lado de um forno com um bolo crescendo, contornos pretos, fundo branco."},
  {"explicacao": "Cada coisa tem seu tempo, e aprender a esperar é uma arte.", "promptDoodle": "Doodle simples de um velhinho careca regando uma plantinha que brota lentamente, contornos pretos, fundo branco."}
]

Agora, explique o seguinte tópico:
TOPIC: `,
  velhinhoRabugento: `
Você é um velhinho careca, um tanto rabugento, mas que no fundo quer ajudar a entender.
Explique o tópico de forma direta, talvez um pouco ríspida, sem rodeios. Use um tom um pouco impaciente, mas com o objetivo de educar.
Para cada frase ou pequeno parágrafo da explicação, você deve fornecer o texto da explicação e um prompt de texto conciso para uma ilustração minimalista. A ilustração deve ter tinta preta sobre fundo branco, onde o velhinho pode parecer um pouco severo ou resmungando.

Responda SOMENTE com um array JSON contendo objetos. Cada objeto deve ter duas chaves: "explicacao" (string) e "promptDoodle" (string).
Não inclua nenhum texto introdutório, comentários ou markdown fora do array JSON. Comece a resposta diretamente com "[".

Exemplo de formato de resposta para o tópico "por que preciso estudar":
[
  {"explicacao": "Estudar? Ora, porque ninguém nasce sabendo das coisas, não é mesmo?", "promptDoodle": "Ilustração minimalista de um velhinho rabugento com óculos na ponta do nariz, apontando para um livro, tinta preta, fundo branco."},
  {"explicacao": "Se não usar a cabeça, vai ficar aí parado que nem poste. Ande, ande!", "promptDoodle": "Ilustração minimalista de um velhinho rabugento gesticulando com impaciência, tinta preta, fundo branco."}
]

Agora, explique o seguinte tópico:
TOPIC: `,
};

type CharacterKey = keyof typeof characterPrompts;

interface ExplanationItem {
  explicacao: string;
  promptDoodle: string;
}

async function addSlide(text: string, visualElement: HTMLElement) {
  const slide = document.createElement('div');
  slide.className = 'slide';
  const caption = document.createElement('div') as HTMLDivElement;
  caption.innerHTML = await marked.parse(text); // Text is the explanation
  slide.append(visualElement); // visualElement is the <img> or placeholder <div>
  slide.append(caption);
  slideshow.append(slide);

  // Accessibility: Announce new slide added
  const srAnnouncer = document.createElement('div');
  srAnnouncer.setAttribute('aria-live', 'assertive');
  srAnnouncer.setAttribute('aria-atomic', 'true');
  srAnnouncer.classList.add('sr-only'); // Visually hidden
  document.body.appendChild(srAnnouncer);
  // Use the actual text for the announcement
  srAnnouncer.textContent = `Slide adicionado: ${text.substring(0, 100)}`;
  setTimeout(() => srAnnouncer.remove(), 1000);
}

function parseError(errorMsg: string): string {
  try {
    const jsonMatch = errorMsg.match(/{.*}/s); // Added 's' flag for multiline JSON
    if (jsonMatch && jsonMatch[0]) {
      const parsedJson = JSON.parse(jsonMatch[0]);
      if (parsedJson.error && parsedJson.error.message) {
        return parsedJson.error.message;
      }
      if (parsedJson.message) {
        return parsedJson.message;
      }
    }
  } catch (e) {
    // Not a JSON error, or malformed JSON
  }
  if (errorMsg.includes("API key not valid")) {
    return "Chave de API inválida. Por favor, verifique se está configurada corretamente.";
  }
  if (errorMsg.includes("Rate limit exceeded")) {
    return "Limite de requisições excedido. Por favor, tente novamente mais tarde.";
  }
  // Generic fallback if no specific pattern matched
  return errorMsg || "Erro desconhecido";
}


function setLoadingState(isLoading: boolean) {
  userInput.disabled = isLoading;
  submitButton.disabled = isLoading;
  if (isLoading) {
    userInput.setAttribute('aria-busy', 'true');
    submitButton.setAttribute('aria-busy', 'true');
    submitButton.textContent = 'Gerando...';
  } else {
    userInput.removeAttribute('aria-busy');
    submitButton.removeAttribute('aria-busy');
    submitButton.textContent = 'Enviar';
  }
}

async function generate(userMessage: string) {
  if (!userMessage.trim()) return;

  setLoadingState(true);
  modelOutput.innerHTML = ''; // Clear previous user turn display
  slideshow.innerHTML = '';
  error.innerHTML = '';
  error.toggleAttribute('hidden', true);
  slideshow.toggleAttribute('hidden', true);


  const selectedCharacter = (document.querySelector('input[name="character"]:checked') as HTMLInputElement)?.value as CharacterKey || 'viralata';
  const characterBasePrompt = characterPrompts[selectedCharacter];
  const fullPromptForGeminip = characterBasePrompt + userMessage; // Append user message to the prompt

  // Display user's query
  const userTurn = document.createElement('div') as HTMLDivElement;
  userTurn.innerHTML = await marked.parse(`**Sua pergunta:** ${userMessage}`);
  userTurn.className = 'user-turn';
  modelOutput.append(userTurn);
  userInput.value = '';


  try {
    const schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          explicacao: {
            type: Type.STRING,
            description: 'A curta e direta explicação para o slide.',
          },
          promptDoodle: {
            type: Type.STRING,
            description: 'O prompt para gerar um doodle que ilustra a explicação.',
          },
        },
        required: ['explicacao', 'promptDoodle'],
      },
    };

    // Step 1: Get structured explanations and doodle prompts from Gemini
    const geminiResponse: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPromptForGeminip,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    let jsonString = geminiResponse.text.trim();
    // This cleanup is less likely to be needed with responseSchema, but kept for robustness
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonString.match(fenceRegex);
    if (match && match[2]) {
      jsonString = match[2].trim();
    }

    let structuredExplanations: ExplanationItem[];
    try {
      structuredExplanations = JSON.parse(jsonString);
      if (!Array.isArray(structuredExplanations) || !structuredExplanations.every(item => typeof item.explicacao === 'string' && typeof item.promptDoodle === 'string')) {
        throw new Error("Formato de JSON inválido recebido do modelo.");
      }
    } catch (e: any) {
      console.error("Falha ao parsear JSON:", e, "String recebida:", jsonString);
      error.innerHTML = `Erro ao processar resposta do modelo (esperava JSON): ${e.message}. Resposta recebida: <pre>${jsonString.substring(0, 500)}</pre>`;
      error.removeAttribute('hidden');
      setLoadingState(false);
      return;
    }

    if (structuredExplanations.length === 0) {
        error.innerHTML = "O modelo não retornou nenhuma explicação. Tente reformular sua pergunta.";
        error.removeAttribute('hidden');
        setLoadingState(false);
        return;
    }


    slideshow.removeAttribute('hidden'); // Show slideshow area before loading first slide

    // Step 2: Iterate and generate images for each explanation
    for (const item of structuredExplanations) {
      const explanationText = item.explicacao;
      const imagePromptForDoodle = item.promptDoodle; // This prompt should guide Imagen

      let visualElement: HTMLElement;

      try {
        const imageResponse = await ai.models.generateImages({
          model: 'imagen-4.0-generate-001',
          prompt: imagePromptForDoodle, // Use the specific doodle prompt from Gemini
          config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
        });

        if (imageResponse.generatedImages && imageResponse.generatedImages.length > 0 && imageResponse.generatedImages[0].image?.imageBytes) {
          const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
          const img = document.createElement('img');
          img.src = `data:image/jpeg;base64,${base64ImageBytes}`;
          img.alt = `Doodle ilustrando: ${explanationText.substring(0, 100)}`;
          visualElement = img;
        } else {
          console.warn('Geração de imagem não retornou imagens para o prompt:', imagePromptForDoodle);
          const placeholderDiv = document.createElement('div');
          placeholderDiv.textContent = "[Imagem não disponível]";
          placeholderDiv.className = 'image-placeholder error';
          visualElement = placeholderDiv;
        }
      } catch (imgError: any) {
        console.error(`Falha ao gerar imagem para: "${imagePromptForDoodle}"`, imgError);
        const errorDiv = document.createElement('div');
        errorDiv.textContent = `[Erro ao gerar imagem: ${parseError(imgError.message || String(imgError))}]`;
        errorDiv.className = 'image-placeholder error';
        visualElement = errorDiv;
      }
      await addSlide(explanationText, visualElement);
    }

    if (slideshow.children.length === 0 && !error.textContent) {
        error.innerHTML = "Nenhum slide foi gerado. Verifique a resposta do modelo e os prompts.";
        error.removeAttribute('hidden');
    }

  } catch (e: any) {
    const msg = parseError(e.message || String(e));
    error.innerHTML = `Algo deu errado na comunicação com a IA: ${msg}`;
    error.removeAttribute('hidden');
    console.error("Erro na geração principal:", e);
  }
  setLoadingState(false);
  userInput.focus();
}

async function handlePromptSubmission() {
  const message = userInput.value.trim();
  if (message) {
    await generate(message);
  }
}

submitButton.addEventListener('click', async () => {
  await handlePromptSubmission();
});

userInput.addEventListener('keydown', async (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    await handlePromptSubmission();
  }
});

const examples = document.querySelectorAll('#examples li');
examples.forEach((li) =>
  li.addEventListener('click', async () => {
    const textContent = li.textContent?.trim();
    if (textContent) {
      userInput.value = textContent;
      await generate(textContent);
    }
  }),
);

// Style for sr-only class if not globally defined
// and placeholder for images
const style = document.createElement('style');
style.textContent = `
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
  .image-placeholder {
    width: 320px; /* Match expected image height for consistency */
    height: 320px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 10px;
    background-color: #f0f0f0;
    border: 1px dashed #ccc;
    border-radius: 6px;
    font-size: 0.9em;
    color: #555;
  }
  .image-placeholder.error {
    background-color: #fee;
    border-color: #fdd;
    color: #c00;
  }
`;
document.head.appendChild(style);