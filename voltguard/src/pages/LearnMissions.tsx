import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { LearningMission } from '../types';
import {
  GraduationCap,
  Award,
  Zap,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronRight,
  Shield,
  RotateCcw,
  Star,
  Lock
} from 'lucide-react';

export const LearnMissions: React.FC = () => {
  const { missions, userProgress, submitMissionAnswer, playSound } = useSimulation();

  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [resultState, setResultState] = useState<{
    score: number;
    passed: boolean;
    xpGained: number;
    submitted: boolean;
  } | null>(null);

  const activeMission = missions.find(m => m.id === selectedMissionId) || missions[0];

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    playSound('click');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = submitMissionAnswer(activeMission.id, selectedAnswers);
    setResultState({ ...result, submitted: true });
  };

  const handleResetMission = () => {
    setSelectedAnswers({});
    setResultState(null);
    playSound('click');
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
            ICS/SCADA DEFENSE ACADEMY • INTERACTIVE LABS
          </div>
          <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center space-x-2">
            <span>Cyber-Physical Defense Missions</span>
          </h2>
        </div>

        {/* User Rank & XP Pill */}
        <div className="flex items-center space-x-3 bg-slate-900/90 border border-cyan-500/30 px-3 py-1.5 rounded-xl font-mono text-xs">
          <Award className="w-4 h-4 text-cyan-400" />
          <div>
            <div className="text-slate-200 font-bold">{userProgress.rankTitle}</div>
            <div className="text-[10px] text-cyan-400">Level {userProgress.level} • {userProgress.xp} XP</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Mission Selector Left, Interactive Quiz Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Mission List */}
        <div className="space-y-2">
          {missions.map(m => {
            const isSelected = activeMission.id === m.id;
            return (
              <div
                key={m.id}
                onClick={() => {
                  setSelectedMissionId(m.id);
                  setSelectedAnswers({});
                  setResultState(null);
                  playSound('tab');
                }}
                className={`p-3.5 rounded-xl border text-left font-mono cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500/20 to-slate-950 border-cyan-400 shadow-[0_0_15px_rgba(0,242,254,0.2)]'
                    : 'bg-slate-950/80 border-slate-800 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="font-bold text-cyan-400">MISSION {m.number}</span>
                  <div className="flex items-center space-x-1">
                    {m.completed && (
                      <span className="flex items-center space-x-1 text-emerald-400 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Completed</span>
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                      +{m.xpReward} XP
                    </span>
                  </div>
                </div>

                <div className="font-bold text-slate-100 text-xs truncate">{m.title}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{m.subtitle}</div>
              </div>
            );
          })}
        </div>

        {/* Mission Workspace & Interactive Challenge */}
        <div className="lg:col-span-2 bg-slate-950/80 border border-cyan-500/20 rounded-xl p-5 backdrop-blur-md shadow-lg space-y-4 font-mono text-xs">
          {/* Mission Briefing */}
          <div className="border-b border-slate-800 pb-3">
            <div className="flex items-center justify-between text-[10px] text-cyan-400 font-bold mb-1">
              <span>MISSION {activeMission.number} • {activeMission.difficulty} TIER</span>
              <span>REWARD: +{activeMission.xpReward} XP</span>
            </div>
            <h3 className="text-lg font-bold text-slate-100">{activeMission.title}</h3>
            <p className="text-slate-300 text-xs mt-1 leading-relaxed">
              {activeMission.scenarioDescription}
            </p>
          </div>

          {/* Form with Questions */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {activeMission.questions.map((q, qIndex) => {
              const selectedOption = selectedAnswers[q.id];
              const isSubmitted = resultState?.submitted;
              const isCorrect = selectedOption === q.correctIndex;

              return (
                <div key={q.id} className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2.5">
                  <div className="font-bold text-slate-100 text-xs">
                    Question {qIndex + 1}: {q.prompt}
                  </div>

                  {/* Options */}
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const isOptionSelected = selectedOption === optIdx;
                      let optionStyle = 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700';

                      if (isSubmitted) {
                        if (optIdx === q.correctIndex) {
                          optionStyle = 'bg-emerald-950/40 border-emerald-500 text-emerald-200 font-bold';
                        } else if (isOptionSelected && !isCorrect) {
                          optionStyle = 'bg-rose-950/40 border-rose-500 text-rose-200';
                        }
                      } else if (isOptionSelected) {
                        optionStyle = 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-[0_0_8px_rgba(0,242,254,0.2)]';
                      }

                      return (
                        <div
                          key={optIdx}
                          onClick={() => !isSubmitted && handleSelectOption(q.id, optIdx)}
                          className={`p-2.5 rounded border text-xs cursor-pointer transition-all flex items-start space-x-2 ${optionStyle}`}
                        >
                          <span className="font-bold text-slate-500 mt-0.5">[{String.fromCharCode(65 + optIdx)}]</span>
                          <span className="flex-1">{opt}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation after submission */}
                  {isSubmitted && (
                    <div
                      className={`p-2.5 rounded border text-[11px] leading-relaxed mt-2 ${
                        isCorrect
                          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                          : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
                      }`}
                    >
                      <div className="font-bold mb-0.5 flex items-center space-x-1">
                        {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{isCorrect ? 'Correct Analysis!' : 'Incorrect Analysis'}</span>
                      </div>
                      <p>{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Submission Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleResetMission}
                className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs flex items-center space-x-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Answers</span>
              </button>

              <button
                type="submit"
                disabled={Object.keys(selectedAnswers).length < activeMission.questions.length}
                className={`px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center space-x-1.5 ${
                  Object.keys(selectedAnswers).length < activeMission.questions.length
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_15px_rgba(0,242,254,0.4)] cursor-pointer'
                }`}
              >
                <span>Submit Mission Evaluation</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Result Card */}
          {resultState && (
            <div
              className={`p-4 rounded-xl border text-center space-y-2 mt-4 ${
                resultState.passed
                  ? 'bg-emerald-950/30 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                  : 'bg-rose-950/30 border-rose-500'
              }`}
            >
              <h4 className="text-base font-bold text-slate-100">
                {resultState.passed ? 'MISSION SUCCESS: EXCELLENT WORK' : 'MISSION FAILED: PROCESS BREACH'}
              </h4>
              <p className="text-xs text-slate-300">
                Final Score: <strong className="text-cyan-400">{resultState.score}%</strong> • Reward:{' '}
                <strong className="text-emerald-400">+{resultState.xpGained} XP Awarded</strong>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
