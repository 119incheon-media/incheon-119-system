/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../types';
import { Trophy, CheckCircle, XCircle, ArrowRight, RotateCcw, Award, ShieldCheck } from 'lucide-react';

export default function SafetyQuiz() {
  const [userName, setUserName] = useState<string>('');
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [showCertificate, setShowCertificate] = useState<boolean>(false);

  // Restart Quiz
  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowCertificate(false);
    setIsStarted(false);
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim()) {
      setIsStarted(true);
    }
  };

  const handleOptionSelect = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    
    setIsAnswered(true);
    const correctIdx = QUIZ_QUESTIONS[currentIdx].answerIndex;
    if (selectedOption === correctIdx) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setShowCertificate(true);
    }
  };

  const activeQuestion = QUIZ_QUESTIONS[currentIdx];

  // Helper date for certificate
  const currentDateString = () => {
    const today = new Date();
    return `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  };

  return (
    <div className="flex flex-col space-y-4 px-4 py-5" id="safety-quiz-section">
      {/* Quiz Welcome Screen / Name Input */}
      {!isStarted && !showCertificate && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4 animate-fade-in text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500">
              <Award className="w-9 h-9" />
            </div>
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-gray-800">소방 안전 상식 골든벨</h3>
            <p className="text-xs text-gray-500 mt-1">
              시민 행동요령 기반의 문제를 풀고 고득점을 취득하여 인천소방본부 인증 온라인 소방 안전 이수증을 발급받아보세요!
            </p>
          </div>

          <form onSubmit={handleStart} className="space-y-3 pt-2 text-left">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">참가자 이름 입력</label>
              <input
                type="text"
                required
                maxLength={10}
                placeholder="예: 홍길동"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0f285c] focus:bg-white"
                id="input-quiz-username"
              />
            </div>
            <button
              type="submit"
              disabled={!userName.trim()}
              className="w-full bg-[#0f285c] hover:bg-[#0a1b3f] disabled:opacity-50 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors shadow-sm"
              id="quiz-start-submit-btn"
            >
              골든벨 퀴즈 스타트
            </button>
          </form>
        </div>
      )}

      {/* Active Question Panel */}
      {isStarted && !showCertificate && (
        <div className="space-y-4 animate-fade-in">
          {/* Progress bar */}
          <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400">문항 진척률 {currentIdx + 1} / {QUIZ_QUESTIONS.length}</span>
            <div className="w-2/3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#e41e26] transition-all duration-300" 
                style={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-[#0f285c]/10 text-[#0f285c]">Q. {activeQuestion.id}</span>
              <span className="text-[10px] text-gray-400 font-semibold">정답 획득: {score}개</span>
            </div>

            <h4 className="text-sm font-black text-gray-800 leading-snug">{activeQuestion.question}</h4>

            {/* Options list */}
            <div className="space-y-2 pt-2">
              {activeQuestion.options.map((option, idx) => {
                let optionStyle = 'border-gray-200 text-gray-700 bg-gray-50/50 hover:bg-gray-50';
                
                if (selectedOption === idx) {
                  optionStyle = 'border-[#0f285c] bg-blue-50/30 text-[#0f285c] ring-1 ring-[#0f285c]';
                }

                if (isAnswered) {
                  const isCorrect = idx === activeQuestion.answerIndex;
                  const isSelected = idx === selectedOption;

                  if (isCorrect) {
                    optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500 font-bold';
                  } else if (isSelected) {
                    optionStyle = 'border-rose-450 bg-rose-50 text-rose-800 ring-2 ring-rose-350 line-through';
                  } else {
                    optionStyle = 'border-gray-100 bg-gray-50/20 text-gray-400 opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleOptionSelect(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border text-[11px] font-semibold leading-relaxed transition-all duration-150 ${optionStyle}`}
                    id={`quiz-option-${idx}`}
                  >
                    <div className="flex items-start">
                      <span className="font-mono text-xs mr-2 font-black">{idx + 1}.</span>
                      <span>{option}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Explanations Card */}
            {isAnswered && (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 animate-fade-in text-slate-700 mt-2">
                <div className="flex items-center space-x-1 text-slate-800 font-bold text-[11px] mb-1">
                  {selectedOption === activeQuestion.answerIndex ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                  <span>
                    {selectedOption === activeQuestion.answerIndex ? '정답입니다!' : '오답입니다.'}
                  </span>
                </div>
                <p className="text-[10px] leading-relaxed text-slate-500 mt-0.5">{activeQuestion.explanation}</p>
              </div>
            )}

            {/* Actions button */}
            <div className="pt-2">
              {!isAnswered ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedOption === null}
                  className="w-full bg-[#0f285c] hover:bg-black text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors disabled:opacity-50"
                  id="quiz-submit-btn"
                >
                  제출 및 해설 확인
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full bg-slate-800 hover:bg-black text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1"
                  id="quiz-next-btn"
                >
                  <span>
                    {currentIdx + 1 === QUIZ_QUESTIONS.length ? '발급센터 입장' : '다음 문제 진행'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Certificate Output */}
      {showCertificate && (
        <div className="space-y-4 animate-fade-in">
          {/* Frame certificate styled premium */}
          <div className="bg-yellow-50/50 border-4 border-amber-200 rounded-2xl p-5 shadow-inner relative overflow-hidden bg-white">
            {/* Watermark logo decoration */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] select-none pointer-events-none">
              <ShieldCheck className="w-72 h-72 text-red-700" />
            </div>

            <div className="border border-amber-100/60 p-4 space-y-5 text-center">
              <span className="text-[8px] font-extrabold uppercase text-amber-600 tracking-widest block bg-amber-50/60 py-1 border border-amber-120/40 rounded">
                소방 안전 종합 교육 이수
              </span>

              <h2 className="text-[#0f285c] text-xl font-black tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
                안전 지식 이증서
              </h2>

              <div className="space-y-2 text-left text-[11px] text-gray-700 max-w-[240px] mx-auto pt-2 border-t border-b border-dashed border-gray-200 py-3">
                <p><span className="font-bold text-gray-500 w-12 inline-block">성 명:</span> <span className="font-extrabold text-gray-900">{userName}</span></p>
                <p><span className="font-bold text-gray-500 w-12 inline-block">종 합:</span> <span className="font-extrabold text-gray-900">{score} / {QUIZ_QUESTIONS.length} 정답 획득</span></p>
                <p><span className="font-bold text-gray-500 w-12 inline-block">이수일자:</span> <span className="font-bold text-gray-600">{currentDateString()}</span></p>
              </div>

              <div className="space-y-1.5 pt-1">
                <p className="text-[10px] text-gray-500 leading-relaxed font-semibold">
                  위 사람은 인천소방본부 상황판에서 제공하는 최신 재난 대처법과 심폐소생술 및 소방안전 종합 과정을 성공적으로 학습·이수하였으므로 이 증서를 수여합니다.
                </p>
              </div>

              <div className="pt-3 flex flex-col items-center justify-center space-y-1 relative z-10">
                <div className="inline-flex items-center space-x-1">
                  <span className="text-xs font-black text-[#0f285c]">인천소방본부장</span>
                  <div className="w-6 h-6 rounded-full border border-red-500 flex items-center justify-center text-red-500 font-bold text-[8px] rotate-12 select-none">
                    인천
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-2xl p-4 border-gray-100 shadow-sm flex flex-col space-y-2">
            <div className="text-center">
              <p className="text-[11px] font-bold text-gray-600">
                {score === QUIZ_QUESTIONS.length ? (
                  <span className="text-emerald-600">축하합니다! 100점 만점으로 만점 이수증을 획득하셨습니다!</span>
                ) : (
                  <span>성공적으로 이수 완료하였습니다. (득점률: {Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)</span>
                )}
              </p>
            </div>
            
            <button
              onClick={handleRestart}
              className="w-full bg-[#0f285c] hover:bg-[#0a1b3f] text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1"
              id="quiz-certificate-restart-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>처음부터 다시 학습하기</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
