"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Download, Copy, Check, Trash2, Zap } from "lucide-react";
import { parseSRT, generateAlightXML, Subtitle } from "./lib/srt-to-xml";
import { cn } from "./lib/utils";

export default function Home() {
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const [fps, setFps] = useState(30);
  const [fillGaps, setFillGaps] = useState(true);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = parseSRT(content);
      setSubtitles(parsed);
    };
    reader.readAsText(file);
  };

  const downloadXML = () => {
    const xml = generateAlightXML(subtitles, { fps, fillGaps });
    const blob = new Blob([xml], { type: "text/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Sublight_Project.xml";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    const xml = generateAlightXML(subtitles, { fps, fillGaps });
    navigator.clipboard.writeText(xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen p-8 md:p-16 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <Zap className="w-8 h-8 text-white fill-white" />
          </div>
          <h1 className="text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Sublight
          </h1>
        </div>
        <p className="text-slate-400 text-lg max-w-lg mx-auto">
          Generador automático de subtítulos para <span className="text-white font-medium">Alight Motion</span>. 
          Convierte tus .srt a XML en segundos.
        </p>
      </motion.div>

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lado Izquierdo: Config y Carga */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400" />
              Configuración
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1.5 block">Project Frame Rate (FPS)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[24, 30, 60].map((v) => (
                    <button
                      key={v}
                      onClick={() => setFps(v)}
                      className={cn(
                        "py-2 rounded-xl text-sm font-medium transition-all border",
                        fps === v 
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800"
                      )}
                    >
                      {v} FPS
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-1.5 block font-medium">Capas Inteligentes</label>
                <button
                  onClick={() => setFillGaps(!fillGaps)}
                  className={cn(
                    "w-full py-2.5 rounded-xl text-sm font-semibold transition-all border flex items-center justify-center gap-2",
                    fillGaps 
                      ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                      : "bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 rounded-full border-2",
                    fillGaps ? "bg-white border-white" : "border-slate-600"
                  )} />
                  {fillGaps ? "Continuidad Activada" : "Gaps Originales"}
                </button>
                <p className="text-[10px] text-slate-500 mt-2 px-1">
                  {fillGaps 
                    ? "Las capas se extienden hasta el inicio del siguiente subtítulo." 
                    : "Las capas respetan exactamente los tiempos del SRT."}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Botón de Carga */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "relative p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer group flex flex-col items-center justify-center gap-4 min-h-[200px]",
              isHovered ? "border-indigo-500 bg-indigo-500/5" : "border-slate-800 bg-slate-900/20"
            )}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept=".srt" 
              className="hidden" 
            />
            <div className={cn(
              "p-4 rounded-full transition-transform duration-500",
              isHovered ? "bg-indigo-600 scale-110 shadow-lg shadow-indigo-500/30" : "bg-slate-800"
            )}>
              <Upload className="w-8 h-8 text-white" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-lg">Sube tu archivo .srt</p>
              <p className="text-slate-400 text-sm">o arrastra y suelta aquí</p>
            </div>
          </motion.div>
        </div>

        {/* Lado Derecho: Lista y Acciones */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-xl flex flex-col h-[500px]"
          >
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-xl font-semibold">Subtítulos ({subtitles.length})</h2>
              </div>
              {subtitles.length > 0 && (
                <button 
                  onClick={() => setSubtitles([])}
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              <AnimatePresence initial={false}>
                {subtitles.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4 opacity-50">
                    <FileText className="w-12 h-12" />
                    <p>No hay subtítulos para mostrar</p>
                  </div>
                ) : (
                  subtitles.map((sub, i) => (
                    <motion.div
                      key={sub.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="p-4 rounded-2xl bg-slate-800/30 border border-slate-700/50 hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-indigo-400 font-mono text-sm">#{sub.id}</span>
                        <div className="flex-1">
                          <p className="text-slate-200 line-clamp-1">{sub.text}</p>
                          <p className="text-slate-500 text-xs mt-1">{sub.startTime} → {sub.endTime}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            <div className="p-6 border-t border-slate-800 bg-slate-900/80 rounded-b-3xl grid grid-cols-2 gap-4">
              <button
                disabled={subtitles.length === 0}
                onClick={copyToClipboard}
                className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5 text-green-400" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5 text-slate-400" />
                    Copiar XML
                  </>
                )}
              </button>
              <button
                disabled={subtitles.length === 0}
                onClick={downloadXML}
                className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium text-white shadow-lg shadow-indigo-600/20"
              >
                <Download className="w-5 h-5" />
                Descargar XML
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}</style>
    </main>
  );
}
