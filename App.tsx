
import React, { useState, useCallback, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultsDisplay } from './components/ResultsDisplay';
import { ArcFlowLogo, ProcessingSpinner, ErrorIcon } from './components/icons';
import { TechLoader } from './components/TechLoader';
import { ThemeToggle } from './components/ThemeToggle';
import { DocumentTypeSelector } from './components/DocumentTypeSelector';
import type { ExtractedField } from './types';
import { extractKeyFields } from './services/geminiService';

// Forward declaration for mammoth and pdfjsLib from CDN
declare const mammoth: any;
declare const pdfjsLib: any;

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>('invoice');
  const [structuredData, setStructuredData] = useState<ExtractedField[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'input' | 'results'>('input');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleFileChange = useCallback((selectedFile: File | null) => {
    setFile(selectedFile);
    setStructuredData(null);
    setError(null);
  }, []);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            // Remove the Data-URL declaration (e.g., "data:application/pdf;base64,")
            const base64 = result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
  };

  const extractTextFromFile = async (fileToProcess: File): Promise<string> => {
    try {
      const arrayBuffer = await fileToProcess.arrayBuffer();

      if (fileToProcess.type === "application/pdf") {
        if (typeof pdfjsLib === 'undefined') {
            throw new Error("PDF parser libraries are not loaded.");
        }
        
        const typedarray = new Uint8Array(arrayBuffer);
        const loadingTask = pdfjsLib.getDocument({ data: typedarray });
        const pdf = await loadingTask.promise;
        
        // Extract text as fallback/context
        const maxPages = Math.min(pdf.numPages, 10);
        const pageTexts: string[] = [];

        for (let i = 1; i <= maxPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item: any) => item.str).join(' ');
          pageTexts.push(pageText);
        }
        
        return pageTexts.join('\n');
      } 
      
      if (fileToProcess.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        if (typeof mammoth === 'undefined') {
            throw new Error("DOCX parser libraries are not loaded.");
        }
        // Use convertToHtml to preserve structure (headers, bold) for better AI analysis
        const result = await mammoth.convertToHtml({ arrayBuffer });
        return result.value;
      }

      throw new Error('Unsupported file type.');

    } catch (error: any) {
      console.error("File processing error:", error);
      throw error;
    }
  };

  const handleProcessDocument = useCallback(async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setStructuredData(null);

    const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Request timed out. The document may be too complex.")), 90000)
    );

    try {
        const processingPromise = (async () => {
            // Get text (or HTML for DOCX)
            const documentText = await extractTextFromFile(file);
            
            // Get Base64 for PDF visual analysis
            let base64File: string | undefined = undefined;
            if (file.type === "application/pdf") {
                base64File = await fileToBase64(file);
            }

            if(!documentText && !base64File) {
                throw new Error("Could not read document content.");
            }

            return await extractKeyFields({
                base64File,
                fileText: documentText,
                mimeType: file.type,
                documentType
            });
        })();

        const result = await Promise.race([processingPromise, timeoutPromise]) as ExtractedField[];
        setStructuredData(result);
        setView('results');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [file, documentType]);

  const handleReset = () => {
      setFile(null);
      setStructuredData(null);
      setView('input');
      setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center relative z-0">
       {/* Tech Background Layer */}
      <div className="tech-bg-container">
        <div className="tech-grid"></div>
        <div className="vignette"></div>
      </div>

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-10 relative">
        <header className="flex justify-between items-center py-5">
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={handleReset}>
                <ArcFlowLogo />
                <span className="text-xl font-semibold text-gray-800 dark:text-white group-hover:text-brand-primary transition-colors">ArcFlow</span>
            </div>
            <ThemeToggle theme={theme} onToggle={handleThemeToggle} />
        </header>

        {view === 'input' ? (
            <>
                <div className="text-center my-8 sm:my-12">
                    <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">AI Document Extractor</h1>
                    <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Automate key information extraction from your business documents.</p>
                </div>

                <main className="max-w-2xl mx-auto bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 transition-all duration-300">
                    <div className="flex flex-col space-y-6">
                        {isLoading ? (
                            <TechLoader />
                        ) : (
                            <>
                                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-slate-600 pb-3">1. Select Type &amp; Upload</h2>
                                <DocumentTypeSelector value={documentType} onChange={setDocumentType} />
                                <FileUpload onFileChange={handleFileChange} />
                                
                                {error && (
                                    <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center animate-pulse">
                                        <ErrorIcon />
                                        <span className="ml-3 text-red-800 dark:text-red-200">{error}</span>
                                    </div>
                                )}

                                <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-slate-600 pb-3 pt-4">2. Process &amp; Extract</h2>
                                <button
                                    onClick={handleProcessDocument}
                                    disabled={!file}
                                    className="w-full flex justify-center items-center px-6 py-4 border border-transparent text-lg font-bold rounded-lg text-white bg-gradient-to-r from-brand-primary to-brand-dark hover:from-blue-600 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary dark:focus:ring-offset-slate-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-brand-primary/40"
                                >
                                    Process Document
                                </button>
                            </>
                        )}
                    </div>
                </main>
            </>
        ) : (
            <main className="mt-6 mb-12">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Extraction Results</h2>
                    <button 
                        onClick={handleReset}
                        className="text-brand-primary hover:text-brand-dark dark:text-brand-secondary dark:hover:text-blue-400 font-medium flex items-center transition-colors bg-white/80 dark:bg-slate-800/80 px-4 py-2 rounded-lg backdrop-blur-sm border border-transparent hover:border-brand-primary/30"
                    >
                        ← Upload New Document
                    </button>
                </div>
                
                <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 sm:p-8">
                        {structuredData && <ResultsDisplay data={structuredData} />}
                    </div>
                </div>
            </main>
        )}
        
        <footer className="text-center mt-12 mb-6 text-gray-500 dark:text-gray-400 text-sm font-mono">
          <p>&copy; {new Date().getFullYear()} ArcFlow. System Operational.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
