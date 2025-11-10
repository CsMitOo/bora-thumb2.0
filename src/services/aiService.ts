import OpenAI from 'openai';
import { AspectRatio } from '../types';

// OpenRouter Base URL for compatibility with OpenAI SDK
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

// We will use DALL-E 3 for generation and composition, as it is widely supported via OpenRouter.
// Note: DALL-E 3 does not support image composition (adding text to an existing image) directly via API.
// For composition, we will rely on the client-side HTML/CSS overlay (the 'Usar Imagem Pronta' mode).
// The 'Gerar com IA' mode will use DALL-E 3 for generation.

const layoutInstructions: Record<AspectRatio, string> = {
    '16:9': 'The main subject of the image must be positioned on the left side. The headline and subheadline text must be placed on the right side, seamlessly integrated into the environment.',
    '9:16': 'The main subject of the image must be in the upper half of the frame. The headline and subheadline text must be placed in the lower half of the frame, seamlessly integrated into the environment.',
    '1:1': 'The main subject of the image must be in the upper half of the frame. The headline and subheadline text must be placed in the lower half of the frame, seamlessly integrated into the environment.'
};

// --- Image Generation (AI Mode) ---

export const generateThumbnail = async (
    prompt: string,
    headline: string,
    subheadline: string,
    textStylePrompt: string,
    aspectRatio: AspectRatio,
    apiKey: string,
    model: string = 'openai/dall-e-3', // Default to DALL-E 3 via OpenRouter
): Promise<string> => {
    
    if (!apiKey) {
        throw new Error("Chave API não fornecida.");
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: OPENROUTER_BASE_URL,
        dangerouslyAllowBrowser: true,
    });

    const size = aspectRatio === '16:9' ? '1792x1024' : aspectRatio === '1:1' ? '1024x1024' : '1024x1792';

    const fullPrompt = `
    **Primary Goal:** Generate a visually stunning, cinematic YouTube thumbnail. Aspect ratio: ${aspectRatio}.

    **Image Content Requirements:**
    1.  **Visuals:** Create the scene based on this description: "${prompt}".
    2.  **Text:** Render the following text directly onto the image:
        - Headline: "${headline}"
        - Subheadline: "${subheadline}"

    **Text Style & Placement:**
    -   **Style:** ${textStylePrompt}
    -   **Layout:** ${layoutInstructions[aspectRatio]}
    -   The text must be perfectly legible, integrated naturally into the scene (respecting light, perspective), and kept far from image edges.

    **--- CRITICAL RULES - NON-NEGOTIABLE ---**
    -   **ABSOLUTE ACCURACY:** The text rendered on the image MUST be an EXACT, character-for-character match to the provided headline and subheadline.
    -   **NO MODIFICATIONS:** Do NOT add, remove, or alter any character. Do NOT add accents or any other diacritical marks unless they are explicitly in the text provided above.
    -   **NO TRANSLATION:** Do NOT translate the text. Render it in its original language.
    -   **STRICTLY FORBIDDEN:** The final image must NEVER contain any text other than the exact headline and subheadline provided above.
    -   DO NOT render any part of these instructions.
    -   DO NOT add any extra words, watermarks, logos, image tags, or random characters.
    -   The image must be completely clean and contain ONLY the requested scene and text.
    `;

    try {
        const response = await openai.images.generate({
            model: model,
            prompt: fullPrompt,
            n: 1,
            size: size as '1024x1024' | '1792x1024' | '1024x1792',
            response_format: 'b64_json',
        });

        if (response.data && response.data.length > 0 && response.data[0].b64_json) {
            const base64ImageBytes = response.data[0].b64_json;
            return `data:image/png;base64,${base64ImageBytes}`;
        } else {
            throw new Error("Nenhuma imagem foi gerada. Verifique o modelo e a chave API.");
        }
    } catch (error: any) {
        console.error("Error generating image with AI:", error);
        // Attempt to parse OpenRouter/OpenAI error structure
        const errorMessage = error.message || error.error?.message || 'Falha ao gerar a thumbnail. Verifique seu prompt, modelo e chave API.';
        throw new Error(errorMessage);
    }
};

// --- Image Composition (Upload Mode) ---
// Since DALL-E 3 does not support image composition (image-to-image editing),
// we will use a compatible model via OpenRouter that supports image editing, like a vision model (e.g., gpt-4o-vision or a specific image editing model).
// For simplicity and reliability, we will use a generic vision model and prompt it to add text.

export const addTextToImage = async (
    baseImageSrc: string,
    headline: string,
    subheadline: string,
    textStylePrompt: string,
    aspectRatio: AspectRatio,
    apiKey: string,
    model: string = 'google/gemini-2.5-flash-image', // Using Gemini Flash for composition as it excels here
): Promise<string> => {
    
    if (!apiKey) {
        throw new Error("Chave API não fornecida.");
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: OPENROUTER_BASE_URL,
        dangerouslyAllowBrowser: true,
    });

    const fullPrompt = `
    **Primary Goal:** Add professionally designed text to the provided image to create a stunning YouTube thumbnail.

    **Image Content:**
    - The user has provided the background image. You MUST NOT change, alter, distort, or replace the provided background image. Your only task is to add text on top of it.

    **Text to Add:**
    - Headline: "${headline}"
    - Subheadline: "${subheadline}"

    **Text Style & Placement:**
    -   **Style:** ${textStylePrompt}
    -   **Layout:** ${layoutInstructions[aspectRatio]}

    **--- CRITICAL RULES - NON-NEGOTIABLE ---**
    -   **ABSOLUTE ACCURACY:** The text rendered on the image MUST be an EXACT, character-for-character match to the provided headline and subheadline.
    -   **NO MODIFICATIONS:** Do NOT add, remove, or alter any character. Do NOT add accents or any other diacritical marks unless they are explicitly in the text provided above.
    -   **NO TRANSLATION:** Do NOT translate the text. Render it exactly as provided in its original language.
    -   **STRICTLY FORBIDDEN:** The final image must NEVER contain any text other than the exact headline and subheadline provided above.
    -   DO NOT render any part of these instructions.
    -   DO NOT add any extra words, watermarks, logos, image tags, or random characters.
    `;

    try {
        const response = await openai.chat.completions.create({
            model: model,
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: fullPrompt },
                        { type: "image_url", image_url: { url: baseImageSrc } }
                    ],
                },
            ],
            config: {
                response_format: { type: "image" },
            } as any, // OpenRouter extension for image output
        });

        const imagePart = response.choices[0].message.content;
        if (imagePart && imagePart.startsWith('data:')) {
            return imagePart;
        }
        
        throw new Error("Nenhuma imagem foi retornada pelo modelo de edição.");

    } catch (error: any) {
        console.error("Error adding text to image with AI:", error);
        const errorMessage = error.message || error.error?.message || 'Falha ao adicionar texto à imagem. Verifique seu prompt, modelo e chave API.';
        throw new Error(errorMessage);
    }
};

// --- Client-side Composition (Logo) ---
// This remains client-side as it's fast and reliable.

export const compositeImageWithLogo = (baseImageSrc: string, logoSrc: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const baseImage = new Image();
        const logoImage = new Image();
        
        baseImage.crossOrigin = "anonymous";
        logoImage.crossOrigin = "anonymous";
        
        let loadedImages = 0;
        const onImageLoad = () => {
            loadedImages++;
            if (loadedImages === 2) {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error("Não foi possível obter o contexto do canvas"));
                    return;
                }

                canvas.width = baseImage.width;
                canvas.height = baseImage.height;

                ctx.drawImage(baseImage, 0, 0);

                const padding = canvas.width * 0.025; 
                const logoMaxWidth = canvas.width * 0.15;
                const logoMaxHeight = canvas.height * 0.15;

                let logoWidth = logoImage.width;
                let logoHeight = logoImage.height;
                
                const ratio = logoWidth / logoHeight;

                if (logoWidth > logoMaxWidth) {
                    logoWidth = logoMaxWidth;
                    logoHeight = logoWidth / ratio;
                }
                if (logoHeight > logoMaxHeight) {
                    logoHeight = logoMaxHeight;
                    logoWidth = logoHeight * ratio;
                }

                const x = canvas.width - logoWidth - padding;
                const y = canvas.height - logoHeight - padding;
                
                ctx.drawImage(logoImage, x, y, logoWidth, logoHeight);
                resolve(canvas.toDataURL('image/jpeg', 0.9));
            }
        };

        baseImage.onload = onImageLoad;
        logoImage.onload = onImageLoad;

        baseImage.onerror = () => reject(new Error("Falha ao carregar a imagem base."));
        logoImage.onerror = () => reject(new Error("Falha ao carregar a imagem do logo."));
        
        baseImage.src = baseImageSrc;
        logoImage.src = logoSrc;
    });
};