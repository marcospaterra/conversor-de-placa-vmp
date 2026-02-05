
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PlateType } from './types';
import { 
  NUM_TO_LETTER, 
  LETTER_TO_NUM, 
  OLD_PLATE_REGEX, 
  MERCOSUL_PLATE_REGEX 
} from './constants';
import PlateDisplay from './components/PlateDisplay';
import { detectPlateFromImage } from './services/geminiService';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [inputType, setInputType] = useState<PlateType>(PlateType.OLD);
  const [isValid, setIsValid] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertOldToMercosul = (plate: string) => {
    const clean = plate.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length !== 7) return '';
    const part1 = clean.substring(0, 4); // AAA1
    const secondDigit = clean[4]; // 2
    const part2 = clean.substring(5); // 34
    const letter = NUM_TO_LETTER[secondDigit] || '?';
    return `${part1}${letter}${part2}`;
  };

  const convertMercosulToOld = (plate: string) => {
    const clean = plate.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length !== 7) return '';
    const part1 = clean.substring(0, 4); // AAA1
    const letter = clean[4]; // C
    const part2 = clean.substring(5); // 34
    const digit = LETTER_TO_NUM[letter] || '?';
    return `${part1}${digit}${part2}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    if (val.length > 8) return; // Prevent too long strings
    setInput(val);
  };

  useEffect(() => {
    const cleanInput = input.replace(/[^A-Z0-9]/g, '');
    
    if (OLD_PLATE_REGEX.test(input) || (cleanInput.length === 7 && !isNaN(Number(cleanInput[4])))) {
      setInputType(PlateType.OLD);
      const converted = convertOldToMercosul(cleanInput);
      setOutput(converted);
      setIsValid(cleanInput.length === 7);
    } else if (MERCOSUL_PLATE_REGEX.test(input) || (cleanInput.length === 7 && isNaN(Number(cleanInput[4])))) {
      setInputType(PlateType.MERCOSUL);
      const converted = convertMercosulToOld(cleanInput);
      setOutput(converted);
      setIsValid(cleanInput.length === 7);
    } else {
      setOutput('');
      setIsValid(false);
    }
  }, [input]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const detected = await detectPlateFromImage(base64);
        if (detected) {
          setInput(detected);
        } else {
          setError("Não foi possível identificar uma placa na imagem.");
        }
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Erro ao processar imagem.");
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Simple visual feedback could be added here
  };

  const toggleDirection = () => {
    if (isValid && output) {
      setInput(output);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8">
      <header className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
          Conversor de Placas <span className="text-blue-600">Mercosul</span>
        </h1>
        <p className="text-gray-600">Converta instantaneamente entre o padrão antigo e o novo padrão Mercosul.</p>
      </header>

      <main className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 md:p-10 border border-gray-100">
        <div className="flex flex-col gap-8">
          
          {/* Input Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
               <label className="text-sm font-bold text-gray-500 uppercase tracking-widest">Digite a Placa</label>
               <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-600 hover:text-blue-700 text-sm font-semibold flex items-center gap-2 transition-colors"
                disabled={isProcessing}
               >
                 <i className={`fas ${isProcessing ? 'fa-spinner fa-spin' : 'fa-camera'}`}></i>
                 {isProcessing ? 'Lendo...' : 'Escanear Foto'}
               </button>
               <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                className="hidden" 
               />
            </div>
            
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Ex: ABC-1234 ou ABC1C34"
                className={`w-full text-center text-3xl font-bold plate-font p-5 rounded-2xl border-4 outline-none transition-all ${
                  input ? (isValid ? 'border-green-400 bg-green-50' : 'border-yellow-400 bg-yellow-50') : 'border-gray-200 focus:border-blue-400'
                }`}
              />
              {input && (
                <button 
                  onClick={() => setInput('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <i className="fas fa-times-circle text-xl"></i>
                </button>
              )}
            </div>
            {error && <p className="text-red-500 text-sm mt-2 flex items-center gap-2"><i className="fas fa-exclamation-triangle"></i> {error}</p>}
          </div>

          {/* Conversion Indicator */}
          <div className="flex items-center justify-center gap-4">
            <div className="h-px flex-1 bg-gray-200"></div>
            <button 
              onClick={toggleDirection}
              disabled={!isValid}
              className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all ${
                isValid ? 'bg-blue-600 text-white hover:scale-110' : 'bg-gray-100 text-gray-400'
              }`}
            >
              <i className="fas fa-right-left"></i>
            </button>
            <div className="h-px flex-1 bg-gray-200"></div>
          </div>

          {/* Result Section */}
          <div className={`space-y-6 transition-opacity duration-300 ${isValid ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
             <div className="flex flex-col items-center gap-2">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Resultado do Padrão {inputType === PlateType.OLD ? 'Mercosul' : 'Antigo'}</span>
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-extrabold text-gray-800 plate-font">{output || '-------'}</span>
                  {output && (
                    <button 
                      onClick={() => copyToClipboard(output)}
                      className="text-gray-400 hover:text-blue-600 transition-colors p-2"
                      title="Copiar para área de transferência"
                    >
                      <i className="fas fa-copy text-xl"></i>
                    </button>
                  )}
                </div>
             </div>

             <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Original</span>
                  <PlateDisplay value={input || 'ABC0000'} type={inputType} />
                </div>
                <div className="hidden md:block">
                  <i className="fas fa-arrow-right text-gray-300 text-2xl"></i>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Convertida</span>
                  <PlateDisplay 
                    value={output || 'ABC0A00'} 
                    type={inputType === PlateType.OLD ? PlateType.MERCOSUL : PlateType.OLD} 
                  />
                </div>
             </div>
          </div>
        </div>
      </main>

      <section className="w-full max-w-4xl mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-800">
            <i className="fas fa-info-circle"></i> Regra de Conversão
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            A conversão ocorre substituindo o <strong>segundo algarismo</strong> da placa antiga por uma <strong>letra</strong>, conforme a tabela abaixo:
          </p>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {Object.entries(NUM_TO_LETTER).map(([num, letter]) => (
              <div key={num} className="bg-gray-50 p-2 rounded flex flex-col items-center border border-gray-100">
                <span className="font-bold text-gray-800">{num}</span>
                <i className="fas fa-chevron-down text-[8px] text-gray-400 my-1"></i>
                <span className="font-bold text-blue-600">{letter}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-800">
            <i className="fas fa-question-circle"></i> Por que converter?
          </h3>
          <ul className="text-gray-600 text-sm space-y-3">
            <li className="flex gap-2">
              <i className="fas fa-check-circle text-green-500 mt-0.5"></i>
              <span><strong>Consulta Unificada:</strong> Sistemas de multas e IPVA aceitam ambos os formatos para o mesmo veículo.</span>
            </li>
            <li className="flex gap-2">
              <i className="fas fa-check-circle text-green-500 mt-0.5"></i>
              <span><strong>Identificação:</strong> Útil para preencher cadastros que exigem o novo padrão quando você só tem a placa antiga.</span>
            </li>
            <li className="flex gap-2">
              <i className="fas fa-check-circle text-green-500 mt-0.5"></i>
              <span><strong>Padrão Mercosul:</strong> Obrigatório para veículos novos, transferências ou troca de categoria desde 2020.</span>
            </li>
          </ul>
        </div>
      </section>

      <footer className="mt-16 text-gray-400 text-xs text-center pb-8">
        <p>© {new Date().getFullYear()} Conversor de Placas - Tecnologia Gemini AI</p>
        <p className="mt-2">Esta é uma ferramenta informativa. Consulte sempre os dados oficiais no portal do SENATRAN.</p>
      </footer>
    </div>
  );
};

export default App;
