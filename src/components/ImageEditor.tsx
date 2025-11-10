import React, { useState, useCallback, useRef, useEffect, forwardRef } from 'react';
import * as htmlToImage from 'html-to-image';
import { AspectRatio } from '../types';
import { addTextToImage } from '../services/aiService';

// --- Local Types and Icons (extracted from App.tsx) ---

interface TextStyle {
  fontFamily: 'Roboto' | 'Montserrat' | 'Lobster' | 'Anton' | 'Bebas Neue' | 'Oswald' | 'Jumper' | 'Bionix' | 'Impact' | 'Bangers' | 'Poetsen One' | 'Conde Sans' | 'Open Sans' | 'Lato' | 'Poppins' | 'Hello Valentica' | 'Campana Script' | 'Ananda' | 'Hello' | 'Karina' | 'Bristle Radiant' | 'Sunlight Dreams' | 'Mermaid' | 'Germanica' | 'Urban Blocker' | 'Streetbomber' | 'Graffiti City' | 'Docallisme On Street';
  fontSize: number;
  fontWeight: '400' | '700';
  color: string;
  textAlign: 'left' | 'center' | 'right';
  strokeWidth: number;
  strokeColor: string;
  lineHeight: number;
  letterSpacing: number;
  position: {
    x: number;
    y: number;
  };
}

const DownloadIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
);

const AlignLeftIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="17" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="17" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line>
    </svg>
);

const AlignCenterIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="18" y1="10" x2="6" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="18" y1="14" x2="6" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line>
    </svg>
);

const AlignRightIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="21" y1="10" x2="7" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="7" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line>
    </svg>
);

const PhotoIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
);

const LightningIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
);

// --- Preview Panel ---

interface PreviewPanelProps {
    image: string | null;
    aspectRatio: AspectRatio;
    headline: string;
    textStyle: TextStyle;
    setTextStyle: (style: TextStyle | ((prev: TextStyle) => TextStyle)) => void;
    subheadline: string;
    subheadlineStyle: TextStyle;
    setSubheadlineStyle: (style: TextStyle | ((prev: TextStyle) => TextStyle)) => void;
    activeElement: 'headline' | 'subheadline' | null;
    setActiveElement: (element: 'headline' | 'subheadline' | null) => void;
}

const getFontFamilyString = (fontFamily: TextStyle['fontFamily']): string => {
    switch (fontFamily) {
        case 'Jumper': return "'Lilita One', cursive";
        case 'Bionix': return "'Teko', sans-serif";
        case 'Bangers': return "'Bangers', cursive";
        case 'Impact': return "Impact, charcoal, sans-serif";
        case 'Poetsen One': return "'Poetsen One', sans-serif";
        case 'Conde Sans': return "'Wire One', sans-serif";
        case 'Hello Valentica': return "'Great Vibes', cursive";
        case 'Campana Script': return "'Allura', cursive";
        case 'Ananda': return "'Alex Brush', cursive";
        case 'Hello': return "'Dancing Script', cursive";
        case 'Karina': return "'Cinzel', serif";
        case 'Bristle Radiant': return "'Abril Fatface', cursive";
        case 'Sunlight Dreams': return "'Playfair Display', serif";
        case 'Mermaid': return "'Lora', serif";
        case 'Germanica': return "'UnifrakturCook', cursive";
        case 'Urban Blocker': return "'Luckiest Guy', cursive";
        case 'Streetbomber': return "'Rock Salt', cursive";
        case 'Graffiti City': return "'Rubik Spray Paint', sans-serif";
        case 'Docallisme On Street': return "'Bungee Shade', cursive";
        default: return `'${fontFamily}', sans-serif`;
    }
};

const createTextCss = (style: TextStyle): React.CSSProperties => ({
    fontFamily: getFontFamilyString(style.fontFamily),
    fontSize: `${style.fontSize}px`,
    fontWeight: style.fontWeight,
    textAlign: style.textAlign,
    lineHeight: style.lineHeight,
    letterSpacing: `${style.letterSpacing}px`,
    position: 'absolute',
    top: `${style.position.y}%`,
    left: `${style.position.x}%`,
    transform: 'translate(-50%, -50%)',
    whiteSpace: 'pre',
    WebkitTextStroke: `${style.strokeWidth}px ${style.strokeColor}`,
    paintOrder: 'stroke fill',
    color: style.color,
});

const PreviewPanel = forwardRef<HTMLDivElement, PreviewPanelProps>(({ image, aspectRatio, headline, textStyle, setTextStyle, subheadline, subheadlineStyle, setSubheadlineStyle, activeElement, setActiveElement }, ref) => {
    const textRef = useRef<HTMLDivElement>(null);
    const subheadlineTextRef = useRef<HTMLDivElement>(null);
    const draggingElement = useRef<'headline' | 'subheadline' | null>(null);
    const dragStartOffset = useRef({ x: 0, y: 0 });

    const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>, element: 'headline' | 'subheadline') => {
        setActiveElement(element);
        const targetRef = element === 'headline' ? textRef : subheadlineTextRef;
        if (!targetRef.current) return;
        
        draggingElement.current = element;
        const textRect = targetRef.current.getBoundingClientRect();
        
        dragStartOffset.current = {
            x: e.clientX - textRect.left,
            y: e.clientY - textRect.top,
        };
        
        e.preventDefault();
        e.stopPropagation();
    }, [setActiveElement]);

    const handleMouseUp = useCallback(() => {
        draggingElement.current = null;
        document.body.classList.remove('cursor-grabbing');
    }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!draggingElement.current || !ref || typeof ref === 'function' || !ref.current) return;
        
        const element = draggingElement.current;
        const targetRef = element === 'headline' ? textRef : subheadlineTextRef;
        const setStyle = element === 'headline' ? setTextStyle : setSubheadlineStyle;
        
        if (!targetRef.current) return;

        document.body.classList.add('cursor-grabbing');
        const previewRect = ref.current.getBoundingClientRect();
        
        const newX = e.clientX - previewRect.left - dragStartOffset.current.x;
        const newY = e.clientY - previewRect.top - dragStartOffset.current.y;
        
        const xPercent = ((newX + targetRef.current.offsetWidth / 2) / previewRect.width) * 100;
        const yPercent = ((newY + targetRef.current.offsetHeight / 2) / previewRect.height) * 100;

        setStyle(prev => ({
            ...prev,
            position: {
                x: Math.max(0, Math.min(100, xPercent)),
                y: Math.max(0, Math.min(100, yPercent)),
            }
        }));
    }, [ref, setTextStyle, setSubheadlineStyle]);

    useEffect(() => {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('mouseleave', handleMouseUp);
        
        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.removeEventListener('mouseleave', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);
    
    const textStyles = createTextCss(textStyle);
    const subheadlineStyles = createTextCss(subheadlineStyle);

    const sizeAndAspectClasses = {
        '16:9': 'w-full max-w-5xl aspect-video',
        '1:1': 'w-full max-w-3xl aspect-square',
        '9:16': 'h-full max-h-[80vh] aspect-[9/16]',
    };

    return (
        <div 
            ref={ref}
            className={`${image ? 'bg-white' : 'bg-zinc-800'} rounded-lg shadow-xl flex items-center justify-center overflow-hidden relative select-none ${sizeAndAspectClasses[aspectRatio]}`}
            style={{
                backgroundImage: image ? `url(${image})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}
            onClick={() => setActiveElement(null)}
        >
            {!image && (
                <div className="text-center text-neutral-500 p-4 flex flex-col items-center justify-center gap-2 bg-transparent w-full h-full">
                    <PhotoIcon className="w-16 h-16 text-neutral-600" />
                    <p className="font-semibold text-neutral-400">Envie uma imagem para começar</p>
                    <p className="text-xs text-neutral-500">Seu texto aparecerá aqui.</p>
                </div>
            )}
            
            <div
                ref={textRef}
                className={`cursor-grab active:cursor-grabbing p-2 rounded-sm ${activeElement === 'headline' ? 'outline-dashed outline-2 outline-violet-400 outline-offset-4' : ''}`}
                style={textStyles}
                onMouseDown={(e) => handleMouseDown(e, 'headline')}
            >
                {headline}
            </div>
            
            {subheadline && (
              <div
                  ref={subheadlineTextRef}
                  className={`cursor-grab active:cursor-grabbing p-2 rounded-sm ${activeElement === 'subheadline' ? 'outline-dashed outline-2 outline-violet-400 outline-offset-4' : ''}`}
                  style={subheadlineStyles}
                  onMouseDown={(e) => handleMouseDown(e, 'subheadline')}
              >
                  {subheadline}
              </div>
            )}
        </div>
    );
});

// --- Control Components ---

const Label: React.FC<{ htmlFor?: string; children: React.ReactNode }> = ({ htmlFor, children }) => (
    <label htmlFor={htmlFor} className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{children}</label>
);

const Slider: React.FC<{ id: string; label: string; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; min: number; max: number; step?: number; }> = ({ id, label, ...props }) => (
    <div>
        <div className="flex justify-between items-center mb-1">
            <label htmlFor={id} className="text-sm text-neutral-300">{label}</label>
            <span className="text-sm font-mono bg-zinc-900 px-2 py-0.5 rounded">{props.value}</span>
        </div>
        <input id={id} type="range" {...props} className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-violet-500" />
    </div>
);

const ColorPicker: React.FC<{ id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ id, label, value, onChange }) => (
    <div>
        <Label>{label}</Label>
        <div className="relative">
            <label htmlFor={id} className="flex items-center w-full bg-zinc-700 border border-zinc-600 rounded-md py-2 px-3 cursor-pointer">
                <span className="w-6 h-6 rounded-sm border border-zinc-500" style={{ backgroundColor: value }}></span>
                <span className="ml-3 text-sm font-mono text-neutral-300 uppercase">{value}</span>
            </label>
            <input id={id} type="color" value={value} onChange={onChange} className="absolute w-0 h-0 opacity-0" />
        </div>
    </div>
);

interface StyleControlsProps { style: TextStyle; onStyleChange: (updater: (prev: TextStyle) => TextStyle) => void; idPrefix: string; };

const StyleControls: React.FC<StyleControlsProps> = ({ style, onStyleChange, idPrefix }) => {
    const fixedWeightFonts: { [key in TextStyle['fontFamily']]?: '400' | '700' } = { 'Jumper': '400', 'Bangers': '400', 'Impact': '400', 'Poetsen One': '400', 'Conde Sans': '400', 'Hello Valentica': '400', 'Campana Script': '400', 'Ananda': '400', 'Hello': '400', 'Lobster': '400', 'Bristle Radiant': '400', 'Germanica': '700', 'Urban Blocker': '400', 'Streetbomber': '400', 'Graffiti City': '400', 'Docallisme On Street': '400' };
    
    const handleValueChange = <K extends keyof TextStyle>(key: K, value: TextStyle[K]) => onStyleChange(prev => ({ ...prev, [key]: value }));

    useEffect(() => {
        const fixedWeight = fixedWeightFonts[style.fontFamily as keyof typeof fixedWeightFonts];
        if (fixedWeight && style.fontWeight !== fixedWeight) handleValueChange('fontWeight', fixedWeight);
    }, [style.fontFamily]);

    const isSingleWeight = style.fontFamily in fixedWeightFonts;
    const fixedWeightValue = isSingleWeight ? fixedWeightFonts[style.fontFamily as keyof typeof fixedWeightFonts] : undefined;
    
    return (
        <div className="space-y-4">
            <div>
                <Label htmlFor={`${idPrefix}-font-family`}>Fonte</Label>
                <select id={`${idPrefix}-font-family`} value={style.fontFamily} onChange={(e) => handleValueChange('fontFamily', e.target.value as TextStyle['fontFamily'])} className="w-full bg-zinc-700 border border-zinc-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-violet-500 focus:border-violet-500 sm:text-sm text-white">
                    <optgroup label="Fontes de Graffiti"><option value="Urban Blocker">Urban Blocker</option><option value="Streetbomber">Streetbomber</option><option value="Graffiti City">Graffiti City</option><option value="Docallisme On Street">Docallisme On Street</option></optgroup>
                    <optgroup label="Fontes Góticas"><option value="Germanica">Germanica</option></optgroup>
                    <optgroup label="Fontes Elegantes"><option value="Karina">Karina</option><option value="Bristle Radiant">Bristle Radiant</option><option value="Sunlight Dreams">Sunlight Dreams</option><option value="Mermaid">Mermaid</option></optgroup>
                    <optgroup label="Fontes Script"><option value="Hello Valentica">Hello Valentica</option><option value="Campana Script">Campana Script</option><option value="Ananda">Ananda</option><option value="Hello">Hello</option><option value="Lobster">Lobster</option></optgroup>
                    <optgroup label="Fontes de Impacto"><option value="Jumper">Jumper</option><option value="Bionix">Bionix</option><option value="Impact">Impact</option><option value="Bangers">Bangers</option><option value="Anton">Anton</option><option value="Bebas Neue">Bebas Neue</option><option value="Oswald">Oswald</option></optgroup>
                    <optgroup label="Fontes Modernas"><option value="Poetsen One">Poetsen One</option><option value="Conde Sans">Conde Sans</option><option value="Montserrat">Montserrat</option><option value="Poppins">Poppins</option></optgroup>
                    <optgroup label="Fontes Padrão"><option value="Lato">Lato</option><option value="Open Sans">Open Sans</option><option value="Roboto">Roboto</option></optgroup>
                </select>
            </div>
            <Slider id={`${idPrefix}-font-size`} label="Tamanho da Fonte" min={10} max={300} value={style.fontSize} onChange={(e) => handleValueChange('fontSize', parseInt(e.target.value, 10))} />
            <Slider id={`${idPrefix}-line-height`} label="Espaçamento Linhas" min={0.8} max={3} step={0.1} value={style.lineHeight} onChange={(e) => handleValueChange('lineHeight', parseFloat(e.target.value))} />
            <Slider id={`${idPrefix}-letter-spacing`} label="Espaçamento Letras" min={-10} max={50} value={style.letterSpacing} onChange={(e) => handleValueChange('letterSpacing', parseInt(e.target.value, 10))} />
            <div>
                <Label htmlFor={`${idPrefix}-font-weight`}>Peso</Label>
                <select id={`${idPrefix}-font-weight`} value={style.fontWeight} onChange={(e) => handleValueChange('fontWeight', e.target.value as TextStyle['fontWeight'])} className="w-full bg-zinc-700 border border-zinc-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-violet-500 focus:border-violet-500 sm:text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed" disabled={isSingleWeight}>
                    <option value="400">Regular</option><option value="700">Negrito</option>
                </select>
                {isSingleWeight && <p className="text-xs text-neutral-500 mt-1">Esta fonte só suporta o peso {fixedWeightValue === '700' ? 'Negrito' : 'Regular'}.</p>}
            </div>
            <div>
                <Label>Alinhamento</Label>
                <div className="grid grid-cols-3 gap-1 rounded-md bg-zinc-900/50 p-1">
                    {(['left', 'center', 'right'] as const).map((align) => (
                        <button key={align} type="button" onClick={() => handleValueChange('textAlign', align)} className={`px-3 py-2 text-sm font-medium rounded-md transition-colors flex justify-center ${style.textAlign === align ? 'bg-violet-600 text-white' : 'text-neutral-300 hover:bg-zinc-700'}`}>
                            {align === 'left' ? <AlignLeftIcon /> : align === 'center' ? <AlignCenterIcon /> : <AlignRightIcon />}
                        </button>
                    ))}
                </div>
            </div>
            <ColorPicker id={`${idPrefix}-text-color`} label="Cor do Texto" value={style.color} onChange={(e) => handleValueChange('color', e.target.value)} />
            <Slider id={`${idPrefix}-stroke-width`} label="Largura da Borda" min={0} max={20} value={style.strokeWidth} onChange={(e) => handleValueChange('strokeWidth', parseInt(e.target.value, 10))} />
            <ColorPicker id={`${idPrefix}-stroke-color`} label="Cor da Borda" value={style.strokeColor} onChange={(e) => handleValueChange('strokeColor', e.target.value)} />
        </div>
    );
};

interface ControlsPanelProps {
    image: string | null; headline: string; setHeadline: (headline: string) => void; textStyle: TextStyle;
    setTextStyle: (style: TextStyle | ((prev: TextStyle) => TextStyle)) => void;
    subheadline: string; setSubheadline: (subheadline: string) => void; subheadlineStyle: TextStyle;
    setSubheadlineStyle: (style: TextStyle | ((prev: TextStyle) => TextStyle)) => void;
    aspectRatio: AspectRatio; setAspectRatio: (ratio: AspectRatio) => void;
    onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void; onDownload: () => void;
    onApplyText: () => void; isLoading: boolean; error: string | null;
}

const ControlsPanel: React.FC<ControlsPanelProps> = ({ image, headline, setHeadline, textStyle, setTextStyle, subheadline, setSubheadline, subheadlineStyle, setSubheadlineStyle, aspectRatio, setAspectRatio, onImageUpload, onDownload, onApplyText, isLoading, error }) => {
    const [activeTab, setActiveTab] = useState<'headline' | 'subheadline'>('headline');
    return (
        <div className="flex flex-col h-full">
            <header className="p-4 flex items-center gap-3 border-b border-zinc-800 flex-shrink-0">
                <div className="w-10 h-10 bg-violet-600 flex items-center justify-center rounded-lg"><LightningIcon className="w-6 h-6 text-white" /></div>
                <h1 className="text-xl font-bold text-neutral-100">Editor de Imagem Pronta</h1>
            </header>
            <div className="flex-grow overflow-y-auto p-4 space-y-5">
                <section>
                    <Label>1. Imagem de Fundo</Label>
                    {image ? (
                        <div className="flex items-center gap-3 mt-1">
                            <img src={image} alt="Pré-visualização da imagem de fundo" className="w-16 h-10 object-cover rounded-md border-2 border-zinc-600" />
                            <label className="text-center text-sm font-semibold bg-zinc-700 hover:bg-zinc-600 text-white py-2 px-4 rounded-lg cursor-pointer transition-colors">Trocar Imagem<input type="file" className="sr-only" accept="image/*" onChange={onImageUpload} /></label>
                        </div>
                    ) : (
                        <label className="mt-1 w-full text-center text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white py-3 px-4 rounded-lg cursor-pointer transition-colors block">Enviar Imagem<input type="file" className="sr-only" accept="image/*" onChange={onImageUpload} /></label>
                    )}
                </section>
                <section>
                    <Label>2. Proporção</Label>
                    <div className="grid grid-cols-3 gap-2 rounded-md">
                        {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                            <button key={ratio} type="button" onClick={() => setAspectRatio(ratio)} className={`py-3 text-sm font-bold rounded-lg transition-all duration-200 border-2 ${aspectRatio === ratio ? 'bg-violet-600 border-violet-500 text-white shadow-lg' : 'bg-zinc-700 border-zinc-600 text-neutral-300 hover:border-zinc-500'}`}>{ratio}</button>
                        ))}
                    </div>
                </section>
                <section>
                    <Label htmlFor="headline">3. Título</Label>
                    <textarea id="headline" value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full bg-zinc-700 border border-zinc-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 sm:text-sm text-white min-h-[60px] resize-y" rows={3}/>
                </section>
                <section>
                    <Label htmlFor="subheadline">4. Subtítulo</Label>
                    <textarea id="subheadline" value={subheadline} onChange={(e) => setSubheadline(e.target.value)} className="w-full bg-zinc-700 border border-zinc-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 sm:text-sm text-white min-h-[60px] resize-y" rows={3}/>
                </section>
                <section>
                    <Label>5. Estilos de Texto</Label>
                    <div className="border-b border-zinc-700 mb-4">
                        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                            <button onClick={() => setActiveTab('headline')} className={`${activeTab === 'headline' ? 'border-violet-500 text-violet-400' : 'border-transparent text-neutral-500 hover:text-neutral-300 hover:border-neutral-500'} whitespace-nowrap py-3 px-2 border-b-2 font-medium text-sm transition-colors`}>Estilo do Título</button>
                            <button onClick={() => setActiveTab('subheadline')} className={`${activeTab === 'subheadline' ? 'border-violet-500 text-violet-400' : 'border-transparent text-neutral-500 hover:text-neutral-300 hover:border-neutral-500'} whitespace-nowrap py-3 px-2 border-b-2 font-medium text-sm transition-colors`}>Estilo do Subtítulo</button>
                        </nav>
                    </div>
                    {activeTab === 'headline' ? <StyleControls style={textStyle} onStyleChange={setTextStyle} idPrefix="headline"/> : <StyleControls style={subheadlineStyle} onStyleChange={setSubheadlineStyle} idPrefix="subheadline"/>}
                </section>
                <section>
                    <button onClick={onApplyText} disabled={isLoading || !image || !headline} className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : 'Aplicar Texto com IA'}
                    </button>
                    {error && <p className="text-red-400 mt-2 text-center text-sm">{error}</p>}
                </section>
            </div>
            <footer className="p-4 border-t border-zinc-800 flex-shrink-0">
                <button onClick={onDownload} disabled={!image} className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50" title="Baixar Thumbnail">
                    <DownloadIcon className="w-5 h-5" />Baixar Imagem (Preview)
                </button>
            </footer>
        </div>
    );
};

// --- Main Image Editor Component ---

interface ImageEditorProps {
    userApiKey: string;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ userApiKey }) => {
    const [image, setImage] = useState<string | null>(null);
    const [headline, setHeadline] = useState<string>('Seu Título Aqui');
    const [textStyle, setTextStyle] = useState<TextStyle>({ fontFamily: 'Jumper', fontSize: 130, fontWeight: '400', color: '#EAEAEA', textAlign: 'center', strokeWidth: 2, strokeColor: '#000000', lineHeight: 1.1, letterSpacing: 0, position: { x: 50, y: 40 } });
    const [subheadline, setSubheadline] = useState<string>('E um subtítulo chamativo');
    const [subheadlineStyle, setSubheadlineStyle] = useState<TextStyle>({ fontFamily: 'Poppins', fontSize: 50, fontWeight: '700', color: '#FFD700', textAlign: 'center', strokeWidth: 1, strokeColor: '#000000', lineHeight: 1.2, letterSpacing: 0, position: { x: 50, y: 65 } });
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [activeElement, setActiveElement] = useState<'headline' | 'subheadline' | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const previewRef = useRef<HTMLDivElement>(null);

    // Default text style prompt for composition mode
    const DEFAULT_TEXT_STYLE_PROMPT = `The main Headline must use large, bold, uppercase 3D metallic letters with a silver gradient (light gray to white), similar to Bebas Neue or Impact font. Apply a soft rim light, a slight bevel, and an outer glow for depth and reflection. The Subheadline must be in smaller, gold metallic text with an inner glow and a slight emboss effect. Both texts must be centrally aligned relative to each other and positioned in front of the main character (never behind). Maintain a clean, cinematic contrast—the text must stand out clearly from the background. Add a soft drop shadow to improve legibility on detailed backgrounds. Ensure perfect alignment and consistent hierarchy between the Headline and Subheadline.`;


    useEffect(() => {
        const embedGoogleFonts = async () => {
            const fontUrl = 'https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Alex+Brush&family=Allura&family=Anton&family=Bangers&family=Bebas+Neue&family=Bungee+Shade&family=Cinzel:wght@400;700&family=Dancing+Script&family=Great+Vibes&family=Lato:wght@400;700&family=Lilita+One&family=Lobster&family=Lora:wght@400;700&family=Luckiest+Guy&family=Montserrat:wght@400;700&family=Open+Sans:wght@400;700&family=Oswald:wght@400;700&family=Playfair+Display:wght@400;700&family=Poetsen+One&family=Poppins:wght@400;700&family=Roboto:wght@400;700&family=Rock+Salt&family=Rubik+Spray+Paint&family=Teko:wght@400;700&family=UnifrakturCook:wght@700&family=Wire+One&display=swap';
            try {
                const cssResponse = await fetch(fontUrl);
                if (!cssResponse.ok) return;
                let cssText = await cssResponse.text();
                const fontUrlRegex = /url\((https?:\/\/[^)]+\.woff2?)\)/g;
                const fontUrls = [...cssText.matchAll(fontUrlRegex)].map(match => match[1]);
                const fontPromises = fontUrls.map(url => fetch(url).then(res => res.blob()).then(blob => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onloadend = () => { cssText = cssText.replace(url, reader.result as string); resolve(true); }; reader.onerror = reject; reader.readAsDataURL(blob); })));
                await Promise.all(fontPromises);
                const style = document.createElement('style');
                style.textContent = cssText;
                document.head.appendChild(style);
            } catch (error) { console.error('Erro ao incorporar fontes:', error); }
        };
        embedGoogleFonts();
    }, []);
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onloadend = () => setImage(reader.result as string);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const cropImageToAspectRatio = (imageSrc: string, targetAspectRatio: AspectRatio): Promise<string> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Não foi possível obter o contexto do canvas'));
                
                const [arW, arH] = targetAspectRatio.split(':').map(Number);
                const targetRatio = arW / arH;
                
                let newWidth = img.width, newHeight = img.height, sx = 0, sy = 0;
                const originalAspectRatio = img.width / img.height;

                if (originalAspectRatio > targetRatio) {
                    newWidth = img.height * targetRatio;
                    sx = (img.width - newWidth) / 2;
                } else if (originalAspectRatio < targetRatio) {
                    newHeight = img.width / targetRatio;
                    sy = (img.height - newHeight) / 2;
                }
                
                canvas.width = newWidth;
                canvas.height = newHeight;
                ctx.drawImage(img, sx, sy, newWidth, newHeight, 0, 0, newWidth, newHeight);
                resolve(canvas.toDataURL('image/jpeg', 0.9));
            };
            img.onerror = () => reject(new Error("Falha ao carregar a imagem para recortar."));
            img.src = imageSrc;
        });
    };

    const handleApplyText = useCallback(async () => {
        if (!userApiKey) {
            setError("Por favor, insira sua Chave API para aplicar o texto.");
            return;
        }
        if (!image) {
            setError("Por favor, envie uma imagem primeiro.");
            return;
        }
        if (!headline) {
            setError("O texto do título é obrigatório.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // 1. Crop the uploaded image to the selected aspect ratio
            const croppedImage = await cropImageToAspectRatio(image, aspectRatio);

            // 2. Use AI to add text (using the default text style prompt for composition)
            // We default to a vision model via OpenRouter for composition
            const COMPOSITION_MODEL = 'google/gemini-2.5-flash-image'; 
            const finalImageWithText = await addTextToImage(croppedImage, headline, subheadline, DEFAULT_TEXT_STYLE_PROMPT, aspectRatio, userApiKey, COMPOSITION_MODEL);
            
            // 3. Update the image state with the new image containing the text
            setImage(finalImageWithText);

        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro ao aplicar o texto com IA.');
        } finally {
            setIsLoading(false);
        }
    }, [userApiKey, image, headline, subheadline, aspectRatio]);


    const handleDownload = useCallback(async () => {
        setActiveElement(null);
        await new Promise(r => setTimeout(r, 100));
        if (!previewRef.current) return;
        try {
            // Use html-to-image to capture the current preview panel (including text overlays)
            const dataUrl = await htmlToImage.toPng(previewRef.current, { quality: 1.0, pixelRatio: 2 });
            const link = document.createElement('a');
            link.download = 'thumbnail_editada.png';
            link.href = dataUrl;
            link.click();
        } catch (error) { console.error('Ocorreu um erro durante a geração da imagem!', error); }
    }, []);

    return (
        <>
            <div className="lg:w-1/2 bg-gray-800 p-6 rounded-lg shadow-2xl flex flex-col gap-6 overflow-y-auto">
                <ControlsPanel 
                    image={image} 
                    headline={headline} 
                    setHeadline={setHeadline} 
                    textStyle={textStyle} 
                    setTextStyle={setTextStyle} 
                    subheadline={subheadline} 
                    setSubheadline={setSubheadline} 
                    subheadlineStyle={subheadlineStyle} 
                    setSubheadlineStyle={setSubheadlineStyle} 
                    aspectRatio={aspectRatio} 
                    setAspectRatio={setAspectRatio} 
                    onImageUpload={handleImageUpload} 
                    onDownload={handleDownload}
                    onApplyText={handleApplyText}
                    isLoading={isLoading}
                    error={error}
                />
            </div>
            <div className="lg:w-1/2 bg-gray-800 p-6 rounded-lg shadow-2xl flex items-center justify-center transition-all duration-300 aspect-video">
                 <PreviewPanel 
                    ref={previewRef} 
                    image={image} 
                    aspectRatio={aspectRatio} 
                    headline={headline} 
                    textStyle={textStyle} 
                    setTextStyle={setTextStyle} 
                    subheadline={subheadline} 
                    subheadlineStyle={subheadlineStyle} 
                    setSubheadlineStyle={setSubheadlineStyle} 
                    activeElement={activeElement} 
                    setActiveElement={setActiveElement}
                />
            </div>
        </>
    );
};

export default ImageEditor;