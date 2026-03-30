'use client';

import { useState } from 'react';

const SYSTEM_PROMPT = `You are an expert in edge AI deployment and latency optimization. Generate a comprehensive edge AI deployment configuration in markdown format including:

1. **Edge Deployment Architecture** - Device type, inference stack, and orchestration
2. **Model Optimization Pipeline** - Quantization (INT8, FP16, INT4), pruning, knowledge distillation, compilation (TensorRT, ONNX Runtime, TFLite, CoreML)
3. **Latency Analysis** - Bottleneck identification, latency budget breakdown per inference stage
4. **Hardware Acceleration** - GPU, NPU, DSP, FPGA usage for target device
5. **Memory Optimization** - Model size reduction, streaming, layer fusion
6. **Power & Thermal Management** - Power budgets, thermal throttling mitigation
7. **Deployment Configuration** - Runtime settings, batching strategy, fallback logic
8. **Monitoring & OTA Updates** - Edge monitoring, model update strategies, rollback
9. **Benchmark Results** - Expected latency, throughput, accuracy vs. full-precision comparison

Include specific tool configurations and optimization recipes.`;

function buildUserPrompt(f: { deviceType: string; modelType: string; latencyTarget: string; optimizationMethod: string }): string {
  return `Generate an edge AI deployment config and latency optimization plan:\n\n**Device Type:** ${f.deviceType}\n**Model Type:** ${f.modelType}\n**Target Latency:** ${f.latencyTarget}\n**Optimization Method:** ${f.optimizationMethod}`;
}

async function callDeepSeek(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || '';
  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }], temperature: 0.7, max_tokens: 2000 }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const d = await res.json();
  return d.choices?.[0]?.message?.content || '';
}

export default function EdgeAIPage() {
  const [f, setF] = useState({ deviceType: 'Mobile (iOS/Android)', modelType: 'Vision Model (Object Detection)', latencyTarget: '< 50ms per inference', optimizationMethod: 'INT8 Quantization + TensorRT' });
  const [out, setOut] = useState('');
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  const gen = async () => { setLoad(true); setErr(''); setOut(''); try { setOut(await callDeepSeek(buildUserPrompt(f))); } catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Err'); } finally { setLoad(false); } };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2"><span className="text-3xl">📱</span><h1 className="text-3xl font-bold tracking-tight">Edge AI Deployment Config & Latency Optimizer</h1></div>
          <p className="text-gray-400 text-sm">Generate edge AI deployment configurations and latency optimization plans</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-green-400 mb-4">Deployment Configuration</h2>
            {[
              { l: 'Device Type', k: 'deviceType', o: ['Mobile (iOS/Android)', 'Embedded MCU / IoT', 'Jetson Nano / Xavier', 'Raspberry Pi 4/5', 'Smart Camera / IPC', 'Automotive (ADAS)'] },
              { l: 'Model Type', k: 'modelType', o: ['Vision Model (Object Detection)', 'NLP / Text Classification', 'Speech Wake Word', 'Multimodal (Vision + Text)', 'Time Series / Sensor Fusion', 'LLM / Language Model'] },
              { l: 'Target Latency', k: 'latencyTarget', o: ['< 10ms (Real-Time)', '< 50ms per inference', '< 200ms per inference', '< 1s per inference', 'Best effort (power-constrained)'] },
              { l: 'Optimization Method', k: 'optimizationMethod', o: ['INT8 Quantization + TensorRT', 'FP16 Mixed Precision', 'INT4 Quantization (Aggressive)', 'Knowledge Distillation', 'Pruning + Quantization Combined', 'TFLite / CoreML / ONNX Runtime'] },
            ].map(({ l, k, o }) => (
              <div key={k}>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">{l}</label>
                <select value={(f as Record<string,string>)[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-colors">
                  {o.map((x: string) => <option key={x}>{x}</option>)}
                </select>
              </div>
            ))}
            <button onClick={gen} disabled={load} className="w-full bg-green-600 hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm mt-2">
              {load ? <span className="flex items-center justify-center gap-2"><span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />Generating...</span> : '📱 Generate Edge AI Config'}
            </button>
            {err && <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-300 text-xs"><strong>Error:</strong> {err}</div>}
          </div>
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-green-400">Deployment Plan</h2>{out && <button onClick={() => navigator.clipboard.writeText(out)} className="text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-colors">📋 Copy</button>}</div>
            <div className="flex-1 bg-gray-950 rounded-xl p-5 border border-gray-800 overflow-auto">
              {out ? (
                <div className="text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">
                  {out.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-white mt-6 mb-3">{line.slice(2)}</h1>;
                    if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-green-300 mt-5 mb-2">{line.slice(3)}</h2>;
                    if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-semibold text-green-200 mt-4 mb-2">{line.slice(4)}</h3>;
                    if (line.startsWith('- ')) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
                    if (line.match(/^\d+\.\s/)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s/, '')}</li>;
                    if (line.trim() === '') return <br key={i} />;
                    return <p key={i} className="text-gray-300">{line}</p>;
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center py-16"><span className="text-5xl mb-4 opacity-20">📱</span><p className="text-sm">Configure and click<br /><strong className="text-gray-400">Generate</strong></p></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
