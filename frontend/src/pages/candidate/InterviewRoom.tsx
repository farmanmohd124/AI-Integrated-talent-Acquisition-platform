'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Mic, MicOff, Video, VideoOff, CheckCircle, Loader2, AlertCircle, ChevronRight } from 'lucide-react'
import { interviewsApi } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

type Phase = 'SETUP' | 'BRIEFING' | 'WARMUP' | 'INTERVIEWING' | 'PROCESSING' | 'COMPLETE' | 'ERROR'

interface Question {
  questionText: string
  questionType: string
  questionNumber: number
  totalQuestions: number
  isFollowUp: boolean
  isComplete: boolean
  acknowledgement: string
}

export default function InterviewRoom() {
  const { applicationId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [phase, setPhase] = useState<Phase>('SETUP')
  const [interviewId, setInterviewId] = useState<number | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [transcript, setTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isAriaSpeak, setIsAriaSpeak] = useState(false)
  const [videoOn, setVideoOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [answers, setAnswers] = useState<any[]>([])
  const [recordingStartTime, setRecordingStartTime] = useState<number>(0)
  const [setupChecks, setSetupChecks] = useState({ camera: false, mic: false, browser: false })

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<BlobPart[]>([])

  // ===== Setup checks =====
  useEffect(() => {
    synthRef.current = window.speechSynthesis
    const browserOk = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
    setSetupChecks(prev => ({ ...prev, browser: browserOk }))
  }, [])

  const initCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setSetupChecks(prev => ({ ...prev, camera: true, mic: true }))
    } catch (err) {
      toast.error('Camera/mic access denied. Please allow access to continue.')
    }
  }

  // ===== Text-to-Speech (Aria's voice) =====
  const ariaSpeak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (!synthRef.current || !text) { resolve(); return }
      synthRef.current.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = 0.95
      utter.pitch = 1.05
      utter.volume = 1.0
      // Pick a female voice if available
      const voices = synthRef.current.getVoices()
      const femaleVoice = voices.find(v =>
        v.name.toLowerCase().includes('female') ||
        v.name.includes('Samantha') ||
        v.name.includes('Karen') ||
        v.name.includes('Google UK English Female')
      )
      if (femaleVoice) utter.voice = femaleVoice
      utter.onstart = () => setIsAriaSpeak(true)
      utter.onend = () => { setIsAriaSpeak(false); resolve() }
      utter.onerror = () => { setIsAriaSpeak(false); resolve() }
      synthRef.current.speak(utter)
    })
  }, [])

  // ===== Speech-to-Text (Candidate's voice) =====
  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) { toast.error('Speech recognition not supported in this browser'); return }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognitionRef.current = recognition

    let finalTranscript = ''
    recognition.onresult = (event: any) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) finalTranscript += t + ' '
        else interim = t
      }
      setTranscript(finalTranscript + interim)
    }
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => { setIsListening(false); toast.error('Mic error. Try again.') }
    recognition.start()
    setIsListening(true)
    setRecordingStartTime(Date.now())
  }, [])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  // ===== Start the interview =====
  const startInterview = async () => {
    if (!user?.profileComplete) {
      toast.error('Complete your profile before starting an interview.')
      navigate('/profile-setup')
      return
    }
    try {
      setPhase('PROCESSING')
      const res = await interviewsApi.start(Number(applicationId))
      const id = res.data.data.id
      setInterviewId(id)

      // Start video recording
      if (streamRef.current) {
        const recorder = new MediaRecorder(streamRef.current)
        mediaRecorderRef.current = recorder
        recorder.ondataavailable = e => {
          if (e.data.size > 0) recordedChunksRef.current.push(e.data)
        }
        recorder.start(1000)
      }

      setPhase('INTERVIEWING')
      await loadNextQuestion(id)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to start interview')
      setPhase('ERROR')
    }
  }

  const loadNextQuestion = async (id: number) => {
    try {
      setPhase('PROCESSING')
      const res = await interviewsApi.getNextQuestion(id)
      const q = res.data.data

      if (q.isComplete) {
        await completeInterview(id)
        return
      }

      setCurrentQuestion(q)
      setTranscript('')
      setPhase('INTERVIEWING')

      // Aria speaks the acknowledgement + question
      const toSpeak = [q.acknowledgement, q.questionText].filter(Boolean).join(' ')
      await ariaSpeak(toSpeak)

      // Auto-start listening after Aria finishes
      setTimeout(() => startListening(), 600)
    } catch (err) {
      toast.error('Failed to load question')
      setPhase('ERROR')
    }
  }

  const submitAnswer = async () => {
    if (!transcript.trim() || !currentQuestion || !interviewId) return
    stopListening()
    setPhase('PROCESSING')

    try {
      const elapsed = Math.round((Date.now() - recordingStartTime) / 1000)
      const res = await interviewsApi.submitAnswer({
        interviewId,
        questionNumber: currentQuestion.questionNumber,
        questionText: currentQuestion.questionText,
        answerText: transcript.trim(),
        questionType: currentQuestion.questionType,
        responseTimeSeconds: elapsed,
        isFollowUp: currentQuestion.isFollowUp,
      })
      setAnswers(prev => [...prev, res.data.data])
      await loadNextQuestion(interviewId)
    } catch (err) {
      toast.error('Failed to submit answer')
      setPhase('INTERVIEWING')
    }
  }

  const completeInterview = async (id: number) => {
    try {
      setPhase('PROCESSING')
      mediaRecorderRef.current?.stop()
      await ariaSpeak("That wraps up our interview. Thank you so much for your time today. You've done really well. The hiring team will review your responses and get back to you shortly. All the very best!")

      await interviewsApi.complete({ interviewId: id, videoUrl: null })
      setPhase('COMPLETE')
    } catch (err) {
      toast.error('Failed to complete interview')
      setPhase('ERROR')
    }
  }

  // ===== Cleanup =====
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
      synthRef.current?.cancel()
      recognitionRef.current?.stop()
    }
  }, [])

  // ===== RENDER =====

  // Setup screen
  if (phase === 'SETUP') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-brand-500 flex items-center justify-center mx-auto mb-4 shadow-glow">
              <Mic size={28} className="text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white mb-2">Device Setup</h1>
            <p className="text-gray-400 text-sm">Let's make sure everything is working before your interview</p>
          </div>

          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 space-y-4 mb-6">
            {[
              { label: 'Browser support', ok: setupChecks.browser, desc: 'Chrome / Edge recommended' },
              { label: 'Camera', ok: setupChecks.camera, desc: 'Required for video recording' },
              { label: 'Microphone', ok: setupChecks.mic, desc: 'Required for voice interview' },
            ].map(({ label, ok, desc }) => (
              <div key={label} className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{label}</p>
                  <p className="text-gray-500 text-xs">{desc}</p>
                </div>
                {ok ? (
                  <CheckCircle size={20} className="text-green-400" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-700" />
                )}
              </div>
            ))}
          </div>

          {/* Camera preview */}
          <div className="bg-gray-900 rounded-xl overflow-hidden mb-6 aspect-video flex items-center justify-center border border-gray-800">
            {setupChecks.camera ? (
              <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-gray-600">
                <Video size={32} className="mx-auto mb-2" />
                <p className="text-xs">Camera preview will appear here</p>
              </div>
            )}
          </div>

          {!setupChecks.camera ? (
            <button onClick={initCamera} className="btn-primary w-full justify-center py-3.5 text-base">
              Allow Camera & Microphone Access
            </button>
          ) : (
            <button onClick={() => setPhase('BRIEFING')} className="btn-primary w-full justify-center py-3.5 text-base">
              Everything Looks Good — Continue <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    )
  }

  // Briefing screen
  if (phase === 'BRIEFING') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <h1 className="font-display text-2xl font-bold text-white mb-2">Before We Begin</h1>
            <p className="text-gray-400 text-sm">A few things to know about your interview</p>
          </div>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 space-y-4 mb-8">
            {[
              '🎤 Aria (AI) will ask you questions via voice',
              '📹 Your camera will be recorded for HR review',
              '⏱ Take your time before answering — there\'s no rush',
              '🎯 Be specific and use real examples from your experience',
              '✅ Click "Done Speaking" when you finish your answer',
              '🔕 Find a quiet, well-lit space and use headphones if possible',
            ].map(point => (
              <p key={point} className="text-gray-300 text-sm flex items-start gap-2.5">
                <span>{point}</span>
              </p>
            ))}
          </div>
          {!user?.profileComplete && (
            <div className="flex items-start gap-2 bg-amber-900/30 border border-amber-700/40 rounded-xl px-4 py-3 mb-4">
              <AlertCircle size={15} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-300 text-sm">You must complete your profile before starting this interview.</p>
            </div>
          )}
          <button onClick={startInterview} className="btn-primary w-full justify-center py-4 text-base text-lg">
            Start AI Interview <ChevronRight size={20} />
          </button>
          <p className="text-center text-gray-600 text-xs mt-3">Your responses are being evaluated by AI</p>
        </div>
      </div>
    )
  }

  // Complete screen
  if (phase === 'COMPLETE') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6 border-2 border-green-500">
            <CheckCircle size={36} className="text-green-400" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-3">Interview Complete!</h1>
          <p className="text-gray-400 mb-2">Your responses have been submitted and scored by AI.</p>
          <p className="text-gray-500 text-sm mb-8">The hiring team will review your scorecard and get back to you within a few business days.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/candidate')} className="btn-secondary">
              Go to Dashboard
            </button>
            <button onClick={() => navigate('/candidate/applications')} className="btn-primary">
              View Applications
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Error screen
  if (phase === 'ERROR') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
          <h2 className="font-display text-xl font-bold text-white mb-2">Something went wrong</h2>
          <p className="text-gray-400 mb-6">Please try refreshing or contact support.</p>
          <button onClick={() => window.location.reload()} className="btn-primary">Retry</button>
        </div>
      </div>
    )
  }

  // Main interview room
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Top bar */}
      <div className="h-14 border-b border-gray-800 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-white text-sm font-medium">AI Interview in Progress</span>
        </div>
        {currentQuestion && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Question</span>
            <span className="text-white font-bold">{currentQuestion.questionNumber}</span>
            <span className="text-gray-600">/</span>
            <span className="text-gray-400">{currentQuestion.totalQuestions}</span>
          </div>
        )}
      </div>

      <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left — Aria + Question */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* Aria voice visualizer */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8 flex flex-col items-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-full bg-brand-500 flex items-center justify-center shadow-glow">
                <Mic size={28} className="text-white" />
              </div>
              {isAriaSpeak && (
                <>
                  <div className="pulse-ring" />
                  <div className="pulse-ring" style={{ animationDelay: '0.5s' }} />
                </>
              )}
            </div>
            <p className="text-brand-400 font-medium text-sm mb-2">
              {isAriaSpeak ? '🔊 Aria is speaking...' : phase === 'PROCESSING' ? '⏳ Processing...' : '✅ Your turn to answer'}
            </p>
            {isAriaSpeak && (
              <div className="flex items-end gap-1 h-8">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={`w-1.5 bg-brand-400 rounded-full wave-bar-${i}`}
                    style={{ height: `${10 + i * 4}px`, animation: 'wave 1.2s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            )}
          </div>

          {/* Question text */}
          {currentQuestion && (
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="badge badge-purple text-xs">{currentQuestion.questionType}</span>
                {currentQuestion.isFollowUp && <span className="badge badge-amber text-xs">Follow-up</span>}
              </div>
              <p className="text-white text-lg leading-relaxed">{currentQuestion.questionText}</p>
            </div>
          )}

          {/* Progress bar */}
          {currentQuestion && (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>Progress</span>
                <span>{currentQuestion.questionNumber}/{currentQuestion.totalQuestions}</span>
              </div>
              <div className="score-bar">
                <div
                  className="score-bar-fill bg-brand-500"
                  style={{ width: `${(currentQuestion.questionNumber / currentQuestion.totalQuestions) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right — Candidate video + transcript */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Video */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden aspect-video relative">
            <video ref={videoRef} autoPlay muted={!videoOn} className="w-full h-full object-cover" />
            {!videoOn && (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <VideoOff size={32} className="text-gray-600" />
              </div>
            )}
            <div className="absolute top-3 left-3 flex gap-2">
              {isListening && (
                <div className="flex items-center gap-1.5 bg-red-500/90 text-white text-xs font-medium px-2.5 py-1 rounded-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Listening
                </div>
              )}
            </div>
          </div>

          {/* Live transcript */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 flex-1 min-h-[120px]">
            <p className="text-gray-500 text-xs mb-2">Your answer (live transcript)</p>
            <p className="text-white text-sm leading-relaxed min-h-[60px]">
              {transcript || (
                <span className="text-gray-600 italic">
                  {isListening ? 'Listening... speak now' : 'Start speaking after Aria finishes'}
                </span>
              )}
            </p>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setMicOn(!micOn)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-colors ${
                micOn ? 'bg-gray-800 border-gray-700 text-white' : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {micOn ? <Mic size={18} /> : <MicOff size={18} />}
              {micOn ? 'Mic on' : 'Muted'}
            </button>
            <button
              onClick={() => setVideoOn(!videoOn)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-colors ${
                videoOn ? 'bg-gray-800 border-gray-700 text-white' : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {videoOn ? <Video size={18} /> : <VideoOff size={18} />}
              {videoOn ? 'Camera on' : 'Camera off'}
            </button>
            <button
              onClick={submitAnswer}
              disabled={!transcript.trim() || phase === 'PROCESSING' || isAriaSpeak}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-brand-500 bg-brand-500/10 text-brand-400 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-500 hover:text-white transition-colors"
            >
              {phase === 'PROCESSING' ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <CheckCircle size={18} />
              )}
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
