import React, { useState, useCallback, useRef } from 'react';
import { AspectRatio } from './src/types';
import { generateThumbnail, compositeImageWithLogo } from './src/services/aiService'; // Changed import
import ImageEditor from './src/components/ImageEditor'; 

// --- Text Styles and Types (kept for AI mode) ---

const DEFAULT_TEXT_STYLE_PROMPT = `The main Headline must use large, bold, uppercase 3D metallic letters with a silver gradient (light gray to white), similar to Bebas Neue or Impact font. Apply a soft rim light, a slight bevel, and an outer glow for depth and reflection. The Subheadline must be in smaller, gold metallic text with an inner glow and a slight emboss effect. Both texts must be centrally aligned relative to each other and positioned in front of the main character (never behind). Maintain a clean, cinematic contrast—the text must stand out clearly from the background. Add a soft drop shadow to improve legibility on detailed backgrounds. Ensure perfect alignment and consistent hierarchy between the Headline and Subheadline.`;

const textStyles = {
    'Cinematográfico': DEFAULT_TEXT_STYLE_PROMPT,
    'Neon Futurista': `The main Headline uses a vibrant, glowing neon font (like 'Lazydog' or 'Neon Tubes 2') in electric blue or hot pink. The Subheadline is a thinner neon font in a contrasting color (e.g., yellow or cyan). Both texts should have a strong outer glow effect to simulate neon light bleed and be positioned over a dark, reflective surface within the image for maximum impact.`,
    'Vintage Retrô': `The main Headline uses a bold, groovy, 70s-style font (like 'Cooper Black' or 'Bookmania') with a warm color palette (oranges, yellows, browns). Apply a subtle texture overlay and a thick drop shadow. The Subheadline should be a simpler, rounded sans-serif font. The overall text composition should feel nostalgic and analog.`
};

type TextStyleKey = keyof typeof textStyles | 'Personalizado';
type GenerationMode = 'ai' | 'upload';

// Available models via OpenRouter for image generation
const IMAGE_GENERATION_MODELS = [
    { id: 'openai/dall-e-3', name: 'DALL-E 3 (Recomendado)' },
    { id: 'stabilityai/stable-diffusion-xl', name: 'Stable Diffusion XL' },
    { id: 'google/imagen-3.0-generate-002', name: 'Imagen 3.0' },
];

// Helper components
const IconCamera = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const IconX = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const IconDownloadOriginal = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const IconNew = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5m-5-5a9 9 0 0115.55 5.55M4 19v-5h5m-5 5a9 9 0 015.55-15.55" />
    </svg>
);

const IconRedo = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5m-5-5a9 9 0 0115.55 5.55M4 19v-5h5m-5 5a9 9 0 015.55-15.55" />
    </svg>
);

const Spinner: React.FC = () => (
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
);

const App: React.FC = () => {
    const [generationMode, setGenerationMode] = useState<GenerationMode>('ai');
    const [userApiKey, setUserApiKey] = useState<string>(''); 
    const [prompt, setPrompt] = useState<string>('');
    const [imageEditPrompt, setImageEditPrompt] = useState<string>('');
    const [headline, setHeadline] = useState<string>('');
    const [subheadline, setSubheadline] = useState<string>('');
    const [textStylePrompt, setTextStylePrompt] = useState<string>(DEFAULT_TEXT_STYLE_PROMPT);
    const [activeTextStyle, setActiveTextStyle] = useState<TextStyleKey>('Cinematográfico');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [logo, setLogo] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [finalImage, setFinalImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
    const [selectedModel, setSelectedModel] = useState<string>(IMAGE_GENERATION_MODELS[0].id); // New state for model selection
    
    const quickStyles = ['Fotorrealista 8k', 'Hiperrealista 8k', 'Cyber Punk', 'Pixar 3D', 'Cinematográfico 8k'];
    const [selectedQuickStyle, setSelectedQuickStyle] = useState<string>(quickStyles[0]);
    
    const logoInputRef = useRef<HTMLInputElement>(null);

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setLogo(reader.result as string);
            reader.readAsDataURL(file);
        }
    };
    
    const handleGenerate = useCallback(async () => {
        const apiKey = userApiKey || process.env.GEMINI_API_KEY;
        
        if (!apiKey) {
            setError("Por favor, insira sua Chave API para continuar.");
            return;
        }
        if (!headline) {
            setError("O texto do título é obrigatório.");
            return;
        }
        if (!prompt) {
            setError("O resumo do vídeo é obrigatório para gerar uma imagem com IA.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        setFinalImage(null);

        try {
            const fullPrompt = `${prompt}, ${selectedQuickStyle}`;
            const baseImage = await generateThumbnail(fullPrompt, headline, subheadline, textStylePrompt, aspectRatio, apiKey, selectedModel);
            setImageEditPrompt(fullPrompt);

            setGeneratedImage(baseImage);

            if (logo) {
                const compositedImage = await compositeImageWithLogo(baseImage, logo);
                setFinalImage(compositedImage);
            } else {
                setFinalImage(baseImage);
            }

        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro desconhecido.');
        } finally {
            setIsLoading(false);
        }
    }, [userApiKey, prompt, headline, subheadline, textStylePrompt, aspectRatio, logo, selectedQuickStyle, selectedModel]);
    
    const handleRegenerateImage = useCallback(async () => {
        const apiKey = userApiKey || process.env.GEMINI_API_KEY;
        
        if (!apiKey) {
            setError("Por favor, insira sua Chave API para regenerar.");
            return;
        }
        if (!imageEditPrompt) {
            setError("O prompt de edição da imagem não pode estar vazio.");
            return;
        }
        if (!headline) {
            setError("O texto do título é obrigatório para regenerar.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        setFinalImage(null);

        try {
            const baseImage = await generateThumbnail(imageEditPrompt, headline, subheadline, textStylePrompt, aspectRatio, apiKey, selectedModel);
            setGeneratedImage(baseImage);

            if (logo) {
                const compositedImage = await compositeImageWithLogo(baseImage, logo);
                setFinalImage(compositedImage);
            } else {
                setFinalImage(baseImage);
            }
        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro desconhecido.');
        } finally {
            setIsLoading(false);
        }
    }, [userApiKey, imageEditPrompt, headline, subheadline, textStylePrompt, aspectRatio, logo, selectedModel]);

    const handleDownload = useCallback(() => {
        if (!finalImage) return;
        const defaultName = headline.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-').toLowerCase() || 'thumbnail-gerada';
        const filename = `${defaultName}.jpeg`;
        const link = document.createElement('a');
        link.href = finalImage;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [finalImage, headline]);
    
    const handleReset = () => {
        setPrompt(''); setHeadline(''); setSubheadline(''); setAspectRatio('16:9'); setLogo(null);
        if (logoInputRef.current) logoInputRef.current.value = "";
        setGeneratedImage(null); setFinalImage(null);
        setIsLoading(false); setError(null); setIsPreviewOpen(false); setImageEditPrompt('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <header className="bg-gray-800 p-6 shadow-lg relative">
                 <div className="text-center">
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white inline-flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        <span className="bg-gradient-to-r from-fuchsia-500 to-cyan-400 bg-clip-text text-transparent">BORA POSTAR?</span>
                    </h1>
                    <p className="mt-2 text-md text-gray-400">Gerador de Thumbnail para Youtube</p>
                </div>
            </header>

            <div className="p-4 md:px-8">
                 <div className="max-w-md mx-auto">
                    <div className="flex bg-gray-700 rounded-lg p-1">
                        <button onClick={() => setGenerationMode('ai')} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition ${generationMode === 'ai' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>
                            Gerar com IA
                        </button>
                        <button onClick={() => setGenerationMode('upload')} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition ${generationMode === 'upload' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>
                            Usar Imagem Pronta
                        </button>
                    </div>
                 </div>
            </div>

            {/* API Key Input Section */}
            <div className="max-w-screen-2xl mx-auto p-4 md:px-8 pt-0">
                <div className="bg-gray-800 p-4 rounded-lg shadow-xl mb-6">
                    <label htmlFor="api-key" className="block text-sm font-medium text-gray-300 mb-2">Chave API (OpenRouter, OpenAI, ou Gemini)</label>
                    <input 
                        type="password" 
                        id="api-key" 
                        className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" 
                        placeholder="Insira sua chave API aqui (ex: sk-or-v1-...)" 
                        value={userApiKey} 
                        onChange={(e) => setUserApiKey(e.target.value)} 
                    />
                    <p className="mt-2 text-xs text-gray-500">Recomendamos usar uma chave OpenRouter para acessar DALL-E 3 e outros modelos de imagem. O sistema agora é compatível com o padrão OpenAI/OpenRouter.</p>
                </div>
            </div>

            <div className="max-w-screen-2xl mx-auto flex flex-col lg:flex-row p-4 md:p-8 md:pt-4 gap-8 h-[calc(100vh-250px)]">
                {generationMode === 'ai' ? (
                    <>
                        {/* AI Control Panel */}
                        <div className="lg:w-1/2 bg-gray-800 p-6 rounded-lg shadow-2xl flex flex-col gap-6 overflow-y-auto">
                            <div>
                                <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">1. Resumo do Vídeo / Prompt da Imagem</label>
                                <textarea id="prompt" rows={4} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="Ex: Um chef fazendo uma pizza gigante..." value={prompt} onChange={(e) => setPrompt(e.target.value)} />
                            </div>
                            <div>
                                <label htmlFor="model-select" className="block text-sm font-medium text-gray-300 mb-2">Modelo de Geração de Imagem</label>
                                <select id="model-select" value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                    {IMAGE_GENERATION_MODELS.map(model => (
                                        <option key={model.id} value={model.id}>{model.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="quick-style" className="block text-sm font-medium text-gray-300 mb-2">Estilo Rápido</label>
                                <div className="flex gap-2">
                                    <select id="quick-style" value={selectedQuickStyle} onChange={(e) => setSelectedQuickStyle(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                                        {quickStyles.map(style => (<option key={style} value={style}>{style}</option>))}
                                    </select>
                                    <button onClick={() => setPrompt(p => p.trim() ? `${p.trim()}, ${selectedQuickStyle}` : selectedQuickStyle)} className="py-2 px-4 rounded-md text-sm font-semibold transition bg-gray-600 hover:bg-gray-500 whitespace-nowrap">
                                        + Adicionar
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="headline" className="block text-sm font-medium text-gray-300 mb-2">2. Texto do Título</label>
                                    <input type="text" id="headline" className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="Título Principal" value={headline} onChange={(e) => setHeadline(e.target.value)} />
                                </div>
                                <div>
                                    <label htmlFor="subheadline" className="block text-sm font-medium text-gray-300 mb-2">3. Texto do Subtítulo</label>
                                    <input type="text" id="subheadline" className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="Subtítulo (opcional)" value={subheadline} onChange={(e) => setSubheadline(e.target.value)} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">4. Estilos de Texto</label>
                                <div className="flex flex-wrap gap-2">
                                    {(Object.keys(textStyles) as Array<keyof typeof textStyles>).map(name => (
                                        <button key={name} onClick={() => { setActiveTextStyle(name); setTextStylePrompt(textStyles[name]); }} className={`flex-grow py-2 px-3 rounded-md text-sm font-semibold transition text-center ${activeTextStyle === name ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>{name}</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                 <label htmlFor="textStyle" className="block text-sm font-medium text-gray-300 mb-2">Prompt de Estilo do Texto (Avançado)</label>
                                <textarea id="textStyle" rows={6} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" value={textStylePrompt} onChange={(e) => { setTextStylePrompt(e.target.value); setActiveTextStyle('Personalizado'); }}/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">5. Proporção da Imagem</label>
                            <div className="flex gap-2">
                                {(['16:9', '9:16', '1:1'] as AspectRatio[]).map(ratio => (
                                    <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition ${aspectRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>{ratio}</button>
                                ))}
                            </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">6. Adicionar Logo (Opcional)</label>
                                <div className="flex items-center gap-4">
                                    <input type="file" id="logo-upload" ref={logoInputRef} className="hidden" accept="image/png, image/jpeg" onChange={handleLogoUpload}/>
                                    <label htmlFor="logo-upload" className="cursor-pointer bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-md transition">Escolher Arquivo</label>
                                    {logo && (<div className="flex items-center gap-2"><img src={logo} alt="Prévia do Logo" className="h-10 w-10 object-contain bg-white/20 rounded"/><button onClick={() => { setLogo(null); if (logoInputRef.current) logoInputRef.current.value = ""; }} className="text-red-400 hover:text-red-300 text-xs">Remover</button></div>)}
                            </div>
                            </div>
                            <div className="mt-4">
                                <button onClick={handleGenerate} disabled={isLoading} className="w-full flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                                    {isLoading ? <Spinner /> : <><IconCamera /> Gerar Thumbnail</>}
                                </button>
                                {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
                            </div>
                        </div>
                        {/* AI Preview Area */}
                        <div className="lg:w-1/2 bg-gray-800 p-6 rounded-lg shadow-2xl flex items-center justify-center transition-all duration-300 aspect-video">
                            {isLoading ? (
                                 <div className="text-center text-gray-400 flex flex-col items-center gap-4">
                                    <Spinner />
                                    <p className="text-lg">Gerando sua obra-prima...</p>
                                    <p className="text-sm text-gray-500">Isso pode levar um momento.</p>
                                </div>
                            ) : finalImage ? (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                                    <div className="w-full flex-shrink-0">
                                        <label htmlFor="imageEditPrompt" className="block text-sm font-medium text-gray-300 mb-2">Editar prompt da imagem e gerar novamente</label>
                                        <div className="flex gap-2">
                                            <textarea id="imageEditPrompt" rows={2} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-2 focus:ring-indigo-500 transition" placeholder="Descreva a imagem que você quer gerar novamente..." value={imageEditPrompt} onChange={(e) => setImageEditPrompt(e.target.value)} />
                                            <button onClick={handleRegenerateImage} disabled={isLoading} className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50 whitespace-nowrap">
                                               <IconRedo /> Gerar Novamente
                                            </button>
                                        </div>
                                    </div>
                                    <div className="relative w-full flex-grow group cursor-pointer" onClick={() => setIsPreviewOpen(true)}>
                                        <img src={finalImage} alt="Thumbnail Gerada" className="w-full h-full object-contain rounded-md transition-transform duration-300 group-hover:scale-105" />
                                         <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                                            <p className="text-white text-lg font-bold">Clique para ampliar</p>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 flex items-center justify-center gap-4">
                                        <button onClick={handleDownload} className="flex items-center justify-center bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105">
                                           <IconDownloadOriginal /> Baixar Imagem
                                        </button>
                                        <button onClick={handleReset} className="flex items-center justify-center bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105">
                                           <IconNew /> Criar Outra
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                 <div className="text-center text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-24 w-24 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    <p className="mt-4">Sua thumbnail gerada aparecerá aqui.</p>
                                 </div>
                            )}
                        </div>
                    </>
                ) : (
                    <ImageEditor userApiKey={userApiKey} />
                )}
            </div>

            {isPreviewOpen && finalImage && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in-scale" onClick={() => setIsPreviewOpen(false)}>
                    <button onClick={() => setIsPreviewOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition z-50 bg-gray-900/50 rounded-full p-2"><IconX /></button>
                    <div className="relative flex flex-col gap-4 items-center" onClick={(e) => e.stopPropagation()}>
                        <img src={finalImage} alt="Prévia da Thumbnail Final" className="block max-h-[80vh] max-w-[90vw] rounded-lg shadow-2xl"/>
                         <div className="flex items-center justify-center gap-4">
                            <button onClick={handleDownload} className="flex items-center justify-center bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105">
                               <IconDownloadOriginal /> Baixar Imagem
                            </button>
                            <button onClick={handleReset} className="flex items-center justify-center bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105">
                               <IconNew /> Criar Outra
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <style>{`
                @keyframes fade-in-scale { 0% { opacity: 0; transform: scale(0.95); } 100% { opacity: 1; transform: scale(1); } }
                .animate-fade-in-scale { animation: fade-in-scale 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default App;