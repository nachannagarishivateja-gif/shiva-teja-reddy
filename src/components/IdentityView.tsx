import { useState } from 'react';
import { Sparkles, Copy, Check, MessageSquare } from 'lucide-react';
import {
  evaluateInterviewAnswer,
  optimizeResumeBullets,
  requestInterviewQuestion,
} from '../lib/api';
import type { CareerWorkspaceState } from '../types/career';

interface IdentityViewProps {
  state: CareerWorkspaceState;
}

export function IdentityView({ state }: IdentityViewProps) {
  const [rawExperience, setRawExperience] = useState(
    'Built a Python + Wokwi simulator that detects empty classrooms using ultrasonic sensors so school fans and lights turn off automatically.'
  );
  const [targetOpportunity, setTargetOpportunity] = useState(
    state.targetGoal
  );
  const [resumeResult, setResumeResult] = useState<{
    resumeBullets: string[];
    linkedinPostDraft: string;
    improvementTip: string;
  } | null>(null);
  const [loadingResume, setLoadingResume] = useState(false);
  const [copied, setCopied] = useState(false);

  const [interviewTopic, setInterviewTopic] = useState(
    'Problem Solving & Project Walkthrough'
  );
  const [questionData, setQuestionData] = useState<{
    question: string;
    whatInterviewerLooksFor: string;
    suggestedFramework: string;
  } | null>(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [feedbackData, setFeedbackData] = useState<{
    strengths: string[];
    gapsToAddress: string[];
    polishedSampleAnswer: string;
    nextPracticePrompt: string;
  } | null>(null);
  const [loadingInterview, setLoadingInterview] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOptimizeResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawExperience.trim()) return;
    setLoadingResume(true);
    setErrorMsg(null);
    try {
      const data = await optimizeResumeBullets(
        state,
        rawExperience.trim(),
        targetOpportunity.trim()
      );
      setResumeResult(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to optimize resume content.'
      );
    } finally {
      setLoadingResume(false);
    }
  };

  const handleCopyLinkedin = async () => {
    if (!resumeResult) return;
    try {
      await navigator.clipboard.writeText(resumeResult.linkedinPostDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleAskQuestion = async () => {
    setLoadingInterview(true);
    setErrorMsg(null);
    setFeedbackData(null);
    try {
      const data = await requestInterviewQuestion(state, interviewTopic);
      setQuestionData(data);
      setStudentAnswer('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to generate mock interview question.'
      );
    } finally {
      setLoadingInterview(false);
    }
  };

  const handleEvaluateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionData || !studentAnswer.trim()) return;
    setLoadingInterview(true);
    setErrorMsg(null);
    try {
      const data = await evaluateInterviewAnswer(
        state,
        questionData.question,
        studentAnswer.trim()
      );
      setFeedbackData(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to evaluate your interview answer.'
      );
    } finally {
      setLoadingInterview(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Resume & LinkedIn Optimizer */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 6 · Professional Identity
            </p>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
              Resume & LinkedIn Bullet Optimizer
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Turn any school club activity, mini-project, or hackathon into crisp, outcome-focused bullets.
            </p>
          </div>

          <form onSubmit={handleOptimizeResume} className="space-y-4">
            <div>
              <label
                htmlFor="id-target"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Target Role, Scholarship, or Hackathon
              </label>
              <input
                id="id-target"
                type="text"
                maxLength={180}
                value={targetOpportunity}
                onChange={(e) => setTargetOpportunity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="id-raw"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Describe What You Built or Did (Plain Language)
              </label>
              <textarea
                id="id-raw"
                rows={4}
                required
                maxLength={2000}
                value={rawExperience}
                onChange={(e) => setRawExperience(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={loadingResume}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {loadingResume
                  ? 'Refining Bullets...'
                  : 'Optimize for Resume & LinkedIn'}
              </span>
            </button>
          </form>

          {resumeResult && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-700 mb-2">
                  Impact-Focused Resume Bullets
                </h3>
                <ul className="space-y-2 text-sm text-slate-800 list-disc pl-5">
                  {resumeResult.resumeBullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    LinkedIn Spotlight Post Draft
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLinkedin}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Draft</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {resumeResult.linkedinPostDraft}
                </p>
              </div>

              <p className="text-xs text-slate-500">
                Coach note: {resumeResult.improvementTip}
              </p>
            </div>
          )}
        </section>

        {/* Right: AI Mock Interview Coach */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 6 · Mock Interview & Pitch Coach
            </p>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
              Practice Explaining Your Journey
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Get a question matched to your current academic stage, type your response, and receive structured feedback.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={interviewTopic}
              onChange={(e) => setInterviewTopic(e.target.value)}
              aria-label="Mock interview topic"
              className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="Problem Solving & Project Walkthrough">
                Problem Solving & Project Walkthrough
              </option>
              <option value="Why This Stream or Career Path">
                Why This Stream or Career Path
              </option>
              <option value="Teamwork & Hackathon Pitch">
                Teamwork & Hackathon Pitch
              </option>
              <option value="Technical Fundamentals & Tradeoffs">
                Technical Fundamentals & Tradeoffs
              </option>
            </select>
            <button
              type="button"
              onClick={handleAskQuestion}
              disabled={loadingInterview}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>
                {loadingInterview && !questionData
                  ? 'Preparing...'
                  : 'New Mock Question'}
              </span>
            </button>
          </div>

          {questionData && (
            <form
              onSubmit={handleEvaluateAnswer}
              className="space-y-4 pt-4 border-t border-slate-200"
            >
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <p className="text-xs font-semibold text-blue-700">
                  Interviewer Question
                </p>
                <p className="text-sm font-medium text-slate-900">
                  {questionData.question}
                </p>
                <p className="text-xs text-slate-500 pt-1">
                  Framework hint: {questionData.suggestedFramework}
                </p>
              </div>

              <div>
                <label
                  htmlFor="mock-answer"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Your Answer
                </label>
                <textarea
                  id="mock-answer"
                  rows={4}
                  required
                  maxLength={2000}
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Write how you would explain this out loud..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={loadingInterview}
                className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors disabled:opacity-50"
              >
                {loadingInterview
                  ? 'Evaluating Answer...'
                  : 'Get Structured Feedback'}
              </button>
            </form>
          )}

          {feedbackData && (
            <div className="pt-4 border-t border-slate-200 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-emerald-800 mb-1.5">
                    What Worked Well
                  </h4>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4">
                    {feedbackData.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-amber-800 mb-1.5">
                    Gaps to Tighten
                  </h4>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4">
                    {feedbackData.gapsToAddress.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <h4 className="font-semibold text-slate-800">
                  Polished Sample Phrasing
                </h4>
                <p className="text-slate-700 leading-relaxed">
                  {feedbackData.polishedSampleAnswer}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
