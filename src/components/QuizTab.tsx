import React from 'react';
import type { QuizConfig, QuizQuestion } from '../types/metadata';

interface Props {
  quiz: QuizConfig;
  disabled: boolean;
  onChange: (next: QuizConfig) => void;
}

export const QuizTab: React.FC<Props> = ({ quiz, disabled, onChange }) => {
  const updateQuestion = (idx: number, patch: Partial<QuizQuestion>) => {
    const nextQuestions = [...quiz.questions];
    nextQuestions[idx] = { ...nextQuestions[idx], ...patch };
    onChange({ ...quiz, questions: nextQuestions });
  };

  const addQuestion = () => {
    onChange({
      ...quiz,
      questions: [
        ...quiz.questions,
        {
          question: 'New love quiz question?',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correct: 0,
          emoji: '💕',
        },
      ],
    });
  };

  const removeQuestion = (idx: number) => {
    onChange({
      ...quiz,
      questions: quiz.questions.filter((_, i) => i !== idx),
    });
  };

  const updateOption = (qIdx: number, optIdx: number, value: string) => {
    const q = quiz.questions[qIdx];
    const nextOptions = [...q.options];
    nextOptions[optIdx] = value;
    updateQuestion(qIdx, { options: nextOptions });
  };

  const addOption = (qIdx: number) => {
    const q = quiz.questions[qIdx];
    updateQuestion(qIdx, { options: [...q.options, `Option ${q.options.length + 1}`] });
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    const q = quiz.questions[qIdx];
    if (q.options.length <= 2) return;
    const nextOptions = q.options.filter((_, i) => i !== optIdx);
    const nextCorrect =
      q.correct === optIdx
        ? 0
        : q.correct > optIdx
        ? q.correct - 1
        : q.correct;
    updateQuestion(qIdx, { options: nextOptions, correct: nextCorrect });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Love Quiz ({quiz.questions.length} questions)</h2>
            <p className="text-xs text-slate-400">
              Edit quiz title, questions, emoji, answer options, and mark the correct answer for each question.
            </p>
          </div>
          <button
            type="button"
            onClick={addQuestion}
            disabled={disabled}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition self-start"
          >
            + Add Question
          </button>
        </div>

        <div className="space-y-1 max-w-md">
          <label className="block text-xs font-medium text-slate-300">Quiz Page Title</label>
          <input
            type="text"
            value={quiz.title}
            onChange={(e) => onChange({ ...quiz, title: e.target.value })}
            disabled={disabled}
            className="w-full rounded-md border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="space-y-4">
          {quiz.questions.map((q, qIdx) => (
            <div
              key={qIdx}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-500 w-6">#{qIdx + 1}</span>
                <input
                  type="text"
                  value={q.emoji}
                  onChange={(e) => updateQuestion(qIdx, { emoji: e.target.value })}
                  disabled={disabled}
                  title="Question emoji"
                  className="w-12 text-center rounded border border-slate-800 bg-slate-900 py-1.5 text-sm"
                />
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => updateQuestion(qIdx, { question: e.target.value })}
                  disabled={disabled}
                  placeholder="Enter question..."
                  className="flex-1 rounded border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => removeQuestion(qIdx)}
                  disabled={disabled || quiz.questions.length <= 1}
                  className="text-xs text-rose-400 hover:text-rose-300 disabled:opacity-40 px-2 py-1"
                >
                  Delete
                </button>
              </div>

              <div className="space-y-2 pl-8">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Options (select radio for the correct answer)</span>
                  <button
                    type="button"
                    onClick={() => addOption(qIdx)}
                    disabled={disabled}
                    className="text-sky-400 hover:text-sky-300"
                  >
                    + Add Option
                  </button>
                </div>

                {q.options.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qIdx}`}
                      checked={q.correct === optIdx}
                      onChange={() => updateQuestion(qIdx, { correct: optIdx })}
                      disabled={disabled}
                      className="accent-emerald-500"
                      title="Mark as correct answer"
                    />
                    <span className="text-xs font-mono text-slate-500 w-4">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                      disabled={disabled}
                      className={`flex-1 rounded border px-2.5 py-1.5 text-xs ${
                        q.correct === optIdx
                          ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-100'
                          : 'border-slate-800 bg-slate-900 text-slate-200'
                      }`}
                    />
                    {q.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qIdx, optIdx)}
                        disabled={disabled}
                        className="text-xs text-slate-500 hover:text-rose-400 px-1"
                        title="Remove option"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
