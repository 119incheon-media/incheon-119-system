/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { RadioReceiver, Eye, Play, Siren, Video, Radio, Sparkles, CheckCircle2 } from 'lucide-react';
import { INCHEON_REGIONS, Incident } from '../types';

interface FieldSupportProps {
  onAddIncident: (incident: Omit<Incident, 'id' | 'time'>) => void;
}

// Play unique synthesised emergency alert
const playSirenSfx = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sine';

    // Standard high-low South Korean siren frequency sweeping
    const now = audioCtx.currentTime;
    osc1.frequency.setValueAtTime(650, now);
    osc1.frequency.linearRampToValueAtTime(900, now + 0.4);
    osc1.frequency.linearRampToValueAtTime(650, now + 0.8);
    osc1.frequency.linearRampToValueAtTime(900, now + 1.2);
    osc1.frequency.linearRampToValueAtTime(650, now + 1.6);

    gainNode.gain.setValueAtTime(0.12, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    osc1.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc1.start(now);
    osc1.stop(now + 1.8);
  } catch (e) {
    console.warn('Siren audio synthesis error', e);
  }
};

export default function FieldSupport({ onAddIncident }: FieldSupportProps) {
  const [reportType, setReportType] = useState<'fire' | 'rescue' | 'ems'>('fire');
  const [selectedRegion, setSelectedRegion] = useState<string>('seo');
  const [locationName, setLocationName] = useState<string>('');
  const [reportDesc, setReportDesc] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [hudFilter, setHudFilter] = useState<'thermal' | 'infra' | 'standard'>('thermal');
  
  // Animation framing
  const [telemetryAlt, setTelemetryAlt] = useState<number>(124);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Slowly fluctuate drone altitude to make CCTV feed feel active
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetryAlt((prev) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        const next = prev + delta;
        return next > 200 ? 200 : next < 80 ? 80 : next;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // CCTV dynamic canvas thermal renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Base background gradient based on selected thermal filter
      if (hudFilter === 'thermal') {
        const bgGrad = ctx.createRadialGradient(w/2, h/2, 10, w/2, h/2, w);
        bgGrad.addColorStop(0, '#100b26');
        bgGrad.addColorStop(1, '#05030f');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // draw background structures
        ctx.strokeStyle = '#221554';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(40, 30, w - 80, h - 60);

        // Render hot spot (fire flame / temperature sensor)
        angle += 0.035;
        const hx = w/2 + Math.cos(angle) * 35;
        const hy = h/2 + Math.sin(angle * 1.5) * 15;

        // thermal heat aura
        const heatGrad = ctx.createRadialGradient(hx, hy, 2, hx, hy, 45);
        heatGrad.addColorStop(0, 'rgba(255, 230, 200, 1)'); // white hot core
        heatGrad.addColorStop(0.2, 'rgba(255, 120, 0, 0.8)'); // hot yellow/orange
        heatGrad.addColorStop(0.6, 'rgba(160, 0, 180, 0.4)'); // violet
        heatGrad.addColorStop(1, 'rgba(0, 0, 200, 0)');
        ctx.fillStyle = heatGrad;
        ctx.beginPath();
        ctx.arc(hx, hy, 45, 0, Math.PI * 2);
        ctx.fill();

        // Crosshair HUD lines
        ctx.strokeStyle = 'rgba(255, 80, 80, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(w/2 - 15, h/2); ctx.lineTo(w/2 + 15, h/2);
        ctx.moveTo(w/2, h/2 - 15); ctx.lineTo(w/2, h/2 + 15);
        ctx.stroke();

        // Telemetry metrics
        ctx.fillStyle = 'rgba(255, 80, 80, 0.8)';
        ctx.font = '9px monospace';
        ctx.fillText(`HOTSPOT TEMP: +188.4°C`, 20, 25);
        ctx.fillText(`LOCK: [ACQUIRING]`, 20, h - 20);

      } else if (hudFilter === 'infra') {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#042205');
        bgGrad.addColorStop(1, '#010f01');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Draw scan lines
        ctx.strokeStyle = 'rgba(0, 255, 0, 0.08)';
        ctx.lineWidth = 1;
        for (let i = 10; i < h; i += 8) {
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(w, i);
          ctx.stroke();
        }

        // Animated overlay scanning circle
        angle += 0.02;
        const scanR = h/3 + Math.sin(angle) * 10;
        ctx.strokeStyle = 'rgba(0, 255, 0, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w/2, h/2, scanR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
        ctx.font = '9px monospace';
        ctx.fillText(`NIGHT VISION GEN.3`, 20, 25);
        ctx.fillText(`SIGNAL STRENGTH: 98%`, 20, h - 20);

      } else {
        // Standard normal street view
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(10, h/2 - 10, w - 20, 20); // road

        // small ambulance sketch
        angle += 0.04;
        const ax = w/2 - 35 + Math.sin(angle) * 20;
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ax, h/2 - 12, 40, 16);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ax + 28, h/2 - 18, 10, 6); // beacon
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ax + 30, h/2 - 10, 8, 8); // driver screen

        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '9.5px sans-serif';
        ctx.fillText(`일반 감시 카메라 04호기`, 20, 25);
      }

      // Drawing corner safety markers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      // top left
      ctx.beginPath(); ctx.moveTo(15, 25); ctx.lineTo(15, 15); ctx.lineTo(25, 15); ctx.stroke();
      // bottom right
      ctx.beginPath(); ctx.moveTo(w - 15, h - 25); ctx.lineTo(w - 15, h - 15); ctx.lineTo(w - 25, h - 15); ctx.stroke();

      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animFrame);
  }, [hudFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName.trim() || !reportDesc.trim()) return;

    const rObj = INCHEON_REGIONS.find(r => r.id === selectedRegion);

    onAddIncident({
      type: reportType,
      status: '출동중',
      title: `${rObj?.name || '부평구'} ${locationName} 신설 신고 접수`,
      regionId: selectedRegion,
      regionName: rObj?.name || '부평구',
      location: `${rObj?.name} ${locationName}`,
      description: reportDesc
    });

    playSirenSfx();
    setIsSuccess(true);
    setLocationName('');
    setReportDesc('');

    // Reset feedback card after 4.5 seconds
    setTimeout(() => {
      setIsSuccess(false);
    }, 4500);
  };

  const getRegionDetail = () => {
    return INCHEON_REGIONS.find(r => r.id === selectedRegion) || INCHEON_REGIONS[1];
  };

  return (
    <div className="flex flex-col space-y-5 px-4 py-5" id="field-support-panel">
      
      {/* CCTV Viewport Simulator */}
      <div className="bg-slate-950 rounded-2xl border-2 border-slate-900 p-3.5 shadow-lg space-y-3 relative">
        <div className="flex justify-between items-center text-white">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
            <span className="text-[10px] font-black tracking-wider uppercase text-slate-300">LIVE DRONE / CCTV FEED</span>
          </div>
          <span className="text-[9px] font-mono font-bold text-[#e41e26] bg-red-950/40 px-2 py-0.5 rounded border border-red-900/40">
            ALT: {telemetryAlt}M
          </span>
        </div>

        {/* Video simulation stage */}
        <div className="relative rounded-xl overflow-hidden aspect-video border border-slate-800 bg-black">
          <canvas 
            ref={canvasRef} 
            width={320} 
            height={180} 
            className="w-full h-full block object-cover" 
          />
          {/* Overlay Grid lines */}
          <div className="absolute inset-0 border border-white/5 pointer-events-none grid grid-cols-3 grid-rows-3">
            {[...Array(9)].map((_, i) => <div key={i} className="border border-white/5"></div>)}
          </div>
        </div>

        {/* HUD Filter controller */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            onClick={() => setHudFilter('thermal')}
            className={`py-1.5 text-[9px] font-black rounded-lg transition-all ${
              hudFilter === 'thermal'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            서멀 열영상
          </button>
          <button
            onClick={() => setHudFilter('infra')}
            className={`py-1.5 text-[9px] font-black rounded-lg transition-all ${
              hudFilter === 'infra'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            야간 IR야선
          </button>
          <button
            onClick={() => setHudFilter('standard')}
            className={`py-1.5 text-[9px] font-black rounded-lg transition-all ${
              hudFilter === 'standard'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            일반 카메라
          </button>
        </div>
      </div>

      {/* Dispatch Emergency Report Form */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
        <div>
          <h3 className="font-extrabold text-[#0a1b3f] text-sm flex items-center">
            <Radio className="w-4 h-4 text-[#e41e26] mr-1 animate-pulse" />
            재난종합상황 긴급 무선 접수
          </h3>
          <p className="text-[10px] text-gray-500 mt-0.5">상황을 기정하고 접수하면 119 통신실과 동일하게 보드에 신규 출동 목록이 동기화됩니다.</p>
        </div>

        {isSuccess ? (
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center space-y-2 animate-fade-in" id="report-success-alert">
            <div className="flex justify-center text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="font-extrabold text-sm text-emerald-800">긴급 신고 무선 등록 완료</h4>
            <p className="text-[10px] text-emerald-600 leading-relaxed max-w-[240px] mx-auto">
              상황실 무선 채널에 긴급 출동 지령이 방출되었습니다. 종합 통계 및 실시간 출동 리스트에서 바로 확인해 보실 수 있습니다.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Type selector */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">상황 유형</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setReportType('fire')}
                  className={`py-2 px-1 text-[10px] font-bold border rounded-lg transition-all flex flex-col items-center justify-center space-y-1 ${
                    reportType === 'fire' ? 'border-[#e41e26] bg-red-50 text-red-700' : 'border-gray-250 text-gray-600 bg-white hover:bg-gray-50'
                  }`}
                  id="btn-report-type-fire"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#e41e26]"></span>
                  <span>화재진압</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReportType('rescue')}
                  className={`py-2 px-1 text-[10px] font-bold border rounded-lg transition-all flex flex-col items-center justify-center space-y-1 ${
                    reportType === 'rescue' ? 'border-amber-600 bg-amber-50 text-amber-800' : 'border-gray-250 text-gray-600 bg-white hover:bg-gray-50'
                  }`}
                  id="btn-report-type-rescue"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  <span>인명구조</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReportType('ems')}
                  className={`py-2 px-1 text-[10px] font-bold border rounded-lg transition-all flex flex-col items-center justify-center space-y-1 ${
                    reportType === 'ems' ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-gray-250 text-gray-600 bg-white hover:bg-gray-50'
                  }`}
                  id="btn-report-type-ems"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                  <span>구급이송</span>
                </button>
              </div>
            </div>

            {/* Region selector */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 mb-1">상 관할 구역</label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-2.5 text-xs text-gray-700 font-semibold focus:outline-none"
                  id="select-report-region"
                >
                  {INCHEON_REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 mb-1">상세동 및 상세지번</label>
                <input
                  type="text"
                  required
                  placeholder="예: 가좌동 2번지 상가"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-semibold focus:outline-none focus:bg-white text-gray-800"
                  id="input-report-location"
                />
              </div>
            </div>

            {/* Situation details */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-1">지령 상황 설명 및 보고 요지</label>
              <textarea
                required
                rows={3}
                placeholder="예: 식당 조리기구 과열에 따른 연기 발생 및 분출 중"
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:bg-white text-gray-800 leading-relaxed resize-none"
                id="textarea-report-description"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#e41e26] hover:bg-[#b5141b] text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center space-x-1"
              id="report-submit-btn"
            >
              <Siren className="w-4 h-4" />
              <span>신고 무선 전송 및 경보 지령 방출</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
