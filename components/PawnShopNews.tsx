import React, { useState, useEffect } from 'react';
import { WandMagicSparklesIcon, NewspaperIcon } from './IconComponents';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
interface NewsArticle {
    id: number;
    title: string;
    source: string;
    summary: string;
    category: 'Análisis de Mercado' | 'Consejo Estratégico' | 'Noticia Local';
    date: string;
}

// --- Simulated API Calls ---
const fetchNews = (): Promise<NewsArticle[]> => {
    const newsData: NewsArticle[] = [
         { id: 1, title: 'Análisis Semanal: ¿Conviene el oro como refugio ante la inflación actual?', source: 'Bloomberg Línea', summary: 'El oro muestra volatilidad pero se mantiene como una opción fuerte para inversionistas que buscan proteger su capital a largo plazo frente a la incertidumbre económica global.', category: 'Análisis de Mercado', date: 'hace 1 hora' },
         { id: 2, title: 'Estrategia Clave: Cómo negociar la mejor tasación para tus joyas', source: 'Finanzas Personales Perú', summary: 'No acepte la primera oferta. Expertos recomiendan visitar al menos tres establecimientos verificados, con la joya limpia y con cualquier certificado disponible para maximizar su valor.', category: 'Consejo Estratégico', date: 'hace 5 horas' },
         { id: 3, title: 'SBS alerta sobre prestamistas informales que operan bajo fachada de joyerías', source: 'Gestión', summary: 'La Superintendencia de Banca y Seguros advierte sobre el aumento de estafas en locales no registrados que ofrecen préstamos con condiciones abusivas, usando joyas como garantía.', category: 'Noticia Local', date: 'hace 1 día' },
    ];
    return new Promise(resolve => setTimeout(() => resolve(newsData), 1000));
};

// --- Sub-components ---
const NewsCard: React.FC<{ article: NewsArticle }> = ({ article }) => {
    const [aiSummary, setAiSummary] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const getAiSummary = async () => {
        setIsLoading(true);
        setError('');
        setAiSummary('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Resume la siguiente noticia en un párrafo corto y accionable para un inversionista en joyas: "${article.title}". El tono debe ser profesional pero fácil de entender.`,
            });
            setAiSummary(response.text);
        } catch (err) {
            console.error("Error generating summary:", err);
            setError('No se pudo generar el resumen. Intente de nuevo.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-gray-700/50 p-4 rounded-lg transition-all duration-300">
            <span className="text-xs text-amber-300 font-semibold">{article.category}</span>
            <h4 className="font-bold text-white mt-1">{article.title}</h4>
            <p className="text-xs text-gray-400 mt-2">{article.summary}</p>
            <p className="text-xs text-gray-500 mt-3">{article.source} - {article.date}</p>
            
            <div className="mt-4 pt-3 border-t border-gray-600/50">
                {!aiSummary && !isLoading && !error && (
                    <button onClick={getAiSummary} className="flex items-center text-xs text-blue-400 hover:text-blue-300 font-semibold">
                        <WandMagicSparklesIcon className="w-4 h-4 mr-1.5"/>
                        Resumir con IA
                    </button>
                )}
                {isLoading && <p className="text-xs text-gray-500 animate-pulse">Generando resumen...</p>}
                {error && <p className="text-xs text-red-400">{error}</p>}
                {aiSummary && (
                    <div>
                        <h5 className="text-xs font-bold text-blue-300 mb-1 flex items-center"><WandMagicSparklesIcon className="w-3 h-3 mr-1"/> Resumen IA</h5>
                        <p className="text-xs text-gray-300 bg-gray-800/50 p-2 rounded-md">{aiSummary}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- Main Component ---
const PawnShopNews: React.FC = () => {
    const [news, setNews] = useState<NewsArticle[]>([]);
    const [newsLoading, setNewsLoading] = useState(true);

    useEffect(() => {
        fetchNews().then(data => {
            setNews(data);
            setNewsLoading(false);
        });
    }, []);

    return (
        <div className="bg-gray-900/50 p-5 rounded-lg" data-tour-id="news-feed">
            <h3 className="text-xl font-semibold text-amber-300 mb-4 flex items-center">
                <NewspaperIcon className="w-6 h-6 mr-2" />
                Noticias del Sector
            </h3>
            <div className="space-y-4">
                {newsLoading ? (
                         <p className="text-center text-gray-400">Cargando últimas noticias...</p>
                ) : (
                    news.map(article => <NewsCard key={article.id} article={article} />)
                )}
            </div>
        </div>
    );
};

export default PawnShopNews;
