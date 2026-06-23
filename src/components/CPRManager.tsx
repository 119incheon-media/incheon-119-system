/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, AlertTriangle, CheckCircle, Volume2, VolumeX, HeartPulse } from 'lucide-react';

const playBeep = (freq: number, type: 'sine' | 'square' | 'triangle' | 'sawtooth' = 'sine', duration = 0.08) => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = freq;
    
    // Set smooth volume envelope
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.error('Audio synthesis failed', e);
  }
};

export default function CPRManager() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [tapTimestamps, setTapTimestamps] = useState<number[]>([]);
  const [currentBpm, setCurrentBpm] = useState<number>(0);
  const [progressCount, setProgressCount] = useState<number>(0);
  const [timerSeconds, setTimerSeconds] = useState<number>(30);
  const [challengeActive, setChallengeActive] = useState<boolean>(false);
  const [averageBpm, setAverageBpm] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(0); // Percentage of taps in 100-120 range
  const [isMetronomeActive, setIsMetronomeActive] = useState(false);
  
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const metronomeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const successTapsCount = useRef<number>(0);
  const totalTapsCount = useRef<number>(0);
  const [pulseScale, setPulseScale] = useState(1);

  // Metronome effect at 110 BPM (perfect threshold guide)
  useEffect(() => {
    if (isMetronomeActive) {
      const intervalMs = (60 / 110) * 1000;
      metronomeIntervalRef.current = setInterval(() => {
        setPulseScale(1.25);
        setTimeout(() => setPulseScale(1), 120);
        if (soundEnabled) {
          playBeep(440, 'triangle', 0.05); // Metronome guide tick
        }
      }, intervalMs);
    } else {
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
    }

    return () => {
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
    };
  }, [isMetronomeActive, soundEnabled]);

  // Challenge countdown timer
  useEffect(() => {
    if (challengeActive) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            endChallenge();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [challengeActive]);

  const startChallenge = () => {
    setChallengeActive(true);
    setTimerSeconds(30);
    setProgressCount(0);
    setTapTimestamps([]);
    setCurrentBpm(0);
    setAverageBpm(0);
    setAccuracy(0);
    successTapsCount.current = 0;
    totalTapsCount.current = 0;
    if (soundEnabled) {
      playBeep(587.33, 'sine', 0.2); // high beep
    }
  };

  const endChallenge = () => {
    setChallengeActive(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    
    // Final review
    if (totalTapsCount.current > 0) {
      const finalAccuracy = Math.round((successTapsCount.current / totalTapsCount.current) * 100);
      setAccuracy(finalAccuracy);
    } else {
      setAccuracy(0);
    }
    if (soundEnabled) {
      playBeep(523.25, 'sine', 0.4); // victory tone
    }
  };

  const handleReset = () => {
    setChallengeActive(false);
    setTimerSeconds(30);
    setProgressCount(0);
    setTapTimestamps([]);
    setCurrentBpm(0);
    setAverageBpm(0);
    setAccuracy(0);
    successTapsCount.current = 0;
    totalTapsCount.current = 0;
  };

  const registerCompression = () => {
    const now = Date.now();
    setPulseScale(1.3);
    setTimeout(() => setPulseScale(1), 100);

    if (soundEnabled) {
      // Satisfying heavy heart compression thump
      playBeep(85, 'sine', 0.1);
    }

    // Add timestamp
    const newTimestamps = [...tapTimestamps, now];
    // Keep only last 10 for immediate BPM
    if (newTimestamps.length > 10) {
      newTimestamps.shift();
    }
    setTapTimestamps(newTimestamps);

    // Calculate dynamic BPM
    if (newTimestamps.length >= 2) {
      const gspan = newTimestamps[newTimestamps.length - 1] - newTimestamps[0];
      const avgInterval = gspan / (newTimestamps.length - 1);
      const calculatedBpm = Math.round((60000 / avgInterval));
      setCurrentBpm(calculatedBpm);

      // Track challenge criteria
      if (challengeActive) {
        totalTapsCount.current += 1;
        if (calculatedBpm >= 100 && calculatedBpm <= 120) {
          successTapsCount.current += 1;
        }
        
        // Cumulative average bpm
        const startTs = tapTimestamps[0] || (now - 1000);
        const elapsedMin = (now - startTs) / 60000;
        if (elapsedMin > 0) {
          const runAvg = Math.round((progressCount + 1) / elapsedMin);
          setAverageBpm(runAvg > 200 ? 115 : runAvg);
        }
      }
    }

    setProgressCount((prev) => prev + 1);
  };

  // Get current BPM evaluation
  const getBpmEvaluation = (bpm: number) => {
    if (bpm === 0) return { text: '체스트 유도 대기', color: 'text-gray-400', bg: 'bg-gray-100', status: 'idle' };
    if (bpm < 100) return { text: '느림 (분당 100회 미만)', color: 'text-amber-500', bg: 'bg-amber-50', status: 'slow' };
    if (bpm > 120) return { text: '빠름 (분당 120회 초과)', color: 'text-rose-500', bg: 'bg-rose-50', status: 'fast' };
    return { text: '정상 템포 (분당 100~120회)', color: 'text-emerald-600', bg: 'bg-emerald-50', status: 'perfect' };
  };

  const evaluation = getBpmEvaluation(currentBpm);

  return (
    <div className="flex flex-col space-y-5 px-4 py-5" id="cpr-tester-section">
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <h3 className="font-extrabold text-gray-800 text-base mb-1.5 flex items-center">
          <HeartPulse className="w-5 h-5 text-red-600 mr-1.5 animate-pulse" />
          실시간 CPR 스마트 시뮬레이터
        </h3>
        <p className="text-[11px] text-gray-500 leading-relaxed">
          실제 마우스 클릭 및 모바일 터치를 통해 심폐소생술의 가슴 압박 속도와 템포가 분당 100~120회 표준에 최적 도달하는지 기기에서 가상 센싱합니다.
        </p>
      </div>

      {/* BPM Indicator Dashboard */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-[#0f285c] to-[#0a1b3f] text-white rounded-2xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div className="absolute right-[-15px] top-[-10px] opacity-10">
            <HeartPulse className="w-24 h-24 text-white" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-300 block tracking-wider uppercase">현재 가속 압박수</span>
            <div className="flex items-baseline space-x-1 mt-1">
              <span className="text-4xl font-black font-mono leading-none">{currentBpm || '--'}</span>
              <span className="text-xs font-bold text-gray-300">BPM</span>
            </div>
          </div>
          <div className="mt-3">
            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${evaluation.bg} ${evaluation.color}`}>
              {evaluation.text}
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-gray-500 tracking-wider">실습 타이머</span>
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)} 
                className="p-1 rounded-md text-gray-400 hover:bg-gray-50 transition-colors"
                id="btn-sound-toggle"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-[#0f285c]" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
            <div className="mt-1.5 flex items-baseline">
              <span className="text-4xl font-black font-mono leading-none text-[#0f285c]">{timerSeconds}</span>
              <span className="text-[11px] font-bold text-gray-400 ml-1">초</span>
            </div>
          </div>
          <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
            <span className="text-[10px] font-bold text-gray-400">압박 횟수</span>
            <span className="text-xs font-extrabold text-gray-700">{progressCount}회</span>
          </div>
        </div>
      </div>

      {/* Metronome Guide Toggle */}
      <div className="flex justify-between items-center bg-gray-50 rounded-xl p-3 border border-gray-100">
        <div className="flex flex-col">
          <span className="text-xs font-extrabold text-gray-800">110 BPM 메트로놈 가이드</span>
          <span className="text-[9px] text-gray-400">박자가 맞추기 어렵다면 소리 가이드를 켜세요.</span>
        </div>
        <button
          onClick={() => setIsMetronomeActive(!isMetronomeActive)}
          className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
            isMetronomeActive 
              ? 'bg-[#e41e26] text-white shadow-sm'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
          }`}
          id="btn-metronome-toggle"
        >
          {isMetronomeActive ? '가이드 끄기' : '가이드 켜기'}
        </button>
      </div>

      {/* Large Interactive Compression Zone */}
      <div className="flex flex-col items-center justify-center py-4">
        <button
          onClick={registerCompression}
          disabled={!challengeActive && timerSeconds === 0}
          style={{ transform: `scale(${pulseScale})`, transition: 'transform 0.08s ease-out' }}
          className={`w-36 h-36 rounded-full flex flex-col items-center justify-center select-none shadow-lg outline-none active:scale-95 transition-shadow border-8 ${
            challengeActive
              ? 'bg-gradient-to-tr from-red-650 to-red-500 hover:shadow-red-200/50 border-red-100 shadow-red-500/20'
              : 'bg-gradient-to-tr from-[#0f285c] to-blue-500 border-indigo-100 hover:shadow-indigo-150/50 shadow-indigo-600/20'
          }`}
          id="btn-cpr-compress-target"
        >
          <HeartPulse className="w-10 h-10 text-white mb-1.5 animate-pulse" />
          <span className="text-xs font-black text-white tracking-widest uppercase">
            {challengeActive ? '눌러주세요!' : '압박 시작'}
          </span>
          <span className="text-[9px] text-white/80 font-medium">PUSH</span>
        </button>
        <span className="text-[9px] text-gray-400 mt-2.5 font-bold">터치 또는 마우스 클릭하여 흉부 압박 시행</span>
      </div>

      {/* Control Actions & Results Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        {!challengeActive && timerSeconds === 30 && (
          <button
            onClick={startChallenge}
            className="w-full bg-[#0f285c] hover:bg-[#0a1b3f] text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1 shadow-sm"
            id="btn-start-challenge"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>30초 트레이닝 챌린지 시작</span>
          </button>
        )}

        {challengeActive && (
          <button
            onClick={endChallenge}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1"
            id="btn-stop-challenge"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>챌린지 수동 완료</span>
          </button>
        )}

        {timerSeconds === 0 && !challengeActive && (
          <div className="space-y-3.5 animate-fade-in">
            <div className="bg-slate-50 rounded-xl p-3 border border-gray-100 space-y-2">
              <h4 className="text-xs font-black text-gray-800 flex items-center">
                <CheckCircle className="w-4 h-4 text-emerald-500 mr-1" />
                압박 챌린지 평가 기록 일지
              </h4>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5">
                <div className="bg-white p-2 rounded-lg border border-gray-50 flex flex-col">
                  <span className="text-gray-400 font-bold">평균 압박 속도</span>
                  <span className="text-sm font-black text-slate-800 mt-0.5">{averageBpm || '--'} BPM</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-gray-50 flex flex-col">
                  <span className="text-gray-400 font-bold">안정 템포 정확도</span>
                  <span className={`text-sm font-black mt-0.5 ${accuracy >= 70 ? 'text-emerald-600' : 'text-amber-500'}`}>
                    {accuracy}%
                  </span>
                </div>
              </div>
              <div className="pt-2 text-[10px] leading-relaxed text-gray-500 pl-1">
                {accuracy >= 70 ? (
                  <span className="font-semibold text-emerald-600">훌륭합니다! 분당 100~120회의 이상적인 박동 템포를 완벽하게 체득하셨습니다.</span>
                ) : (
                  <span className="font-semibold text-amber-600">안정 템포 정확도를 70% 이상으로 높일 수 있도록 메트로놈 가이드를 켜고 한 번 더 반복 실습해 보세요!</span>
                )}
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1"
              id="btn-reset-challenge"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>실습 초기화 후 대기</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
