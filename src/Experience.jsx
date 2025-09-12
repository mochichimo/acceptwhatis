

import axios from 'axios';
import { jsPDF } from "jspdf";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";


export default function Experience() {
  const navigate = useNavigate();
  // Removed gear icon logic for Experience page
  // Intro texts and continue button
  const introTexts = [
    "Welcome.",
    "Take a deep breath.",
    "Let go of expectations for a moment.",
    "There is no right or wrong.",
    "You are safe to be honest with yourself here.",
    "__continue__" // special marker for continue button
  ];
  const breakdownTexts = [
    "1. Take a moment. What is the thought that keeps appearing?",
    "2. When you believe this thought, how does it feel inside?",
    "3. Can you be absolutely sure this thought is 100% true?",
    "4. When you hold on to this thought, how does it affect you?",
    "5. Imagine, just for a moment, that you could not believe this thought. Who would you be without it?",
    "6. Say it once again! Who would you be without it?",
    "7. Look back at your original thought. How does it feel to you now, compared to when you started?"
  ];

  // State for intro, main input, and 7-step Q&A
  const [showIntro, setShowIntro] = useState(true);
  const [introStep, setIntroStep] = useState(1); // how many intro texts to show
  const [showMainInput, setShowMainInput] = useState(false);
  const [mainInput, setMainInput] = useState("");
  const [mainBotResponse, setMainBotResponse] = useState("");
  const [mainLoading, setMainLoading] = useState(false);
  const [mainSent, setMainSent] = useState(false);
  const [mainGuidanceStep, setMainGuidanceStep] = useState(0); // 0: none, 1: first, 2: second, 3: third
  const [mainInputVisible, setMainInputVisible] = useState(false);
  const mainGuidance = [
    "When you ask this question, trust the first thought that appears.",
    "You don’t need to solve it. Simply let the answer surface.",
    "Whatever comes up is welcome."
  ];
  const [step, setStep] = useState(0); // 0-6 for each breakdown step
  const [phase, setPhase] = useState('text'); // 'text' | 'input' | 'bot' | 'done'
  const [inputs, setInputs] = useState(Array(7).fill(""));
  const [botResponses, setBotResponses] = useState(Array(7).fill(""));
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const introTimeout = useRef();
  const mainGuidanceTimeout = useRef();

  // Sequentially show intro texts
  useEffect(() => {
    if (!showIntro) return;
    if (introStep < introTexts.length) {
      introTimeout.current = setTimeout(() => setIntroStep(introStep + 1), introStep === 2 ? 5000 : 2000);
    }
    return () => clearTimeout(introTimeout.current);
  }, [introStep, showIntro]);

  // Sequentially show main input guidance with custom timing
  useEffect(() => {
    if (!showMainInput || mainSent) return;
    setMainGuidanceStep(0);
    setMainInputVisible(false);
    // 1st text after 1s
    const t1 = setTimeout(() => setMainGuidanceStep(1), 1000);
    // 2nd text after 6s (5s after 1st)
    const t2 = setTimeout(() => setMainGuidanceStep(2), 6000);
    // 3rd text after 4s (4s after 2nd)
    const t3 = setTimeout(() => setMainGuidanceStep(3), 10000);
    // input after 3rd text is visible
    const t4 = setTimeout(() => setMainInputVisible(true), 10000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [showMainInput, mainSent]);

  // Show text, then input, then bot, then next step
  const handleNext = () => {
    if (phase === 'text') {
      setPhase('input');
    } else if (phase === 'input') {
      handleSend();
    } else if (phase === 'bot') {
      if (step < 6) {
        setStep(step + 1);
        setPhase('text');
        setInputValue("");
      } else {
        setPhase('done');
      }
    }
  };

  // Prompts for each breakdown step
  const breakdownPrompts = [
    // 1
    `You are a supportive acceptance coach. The user is reflecting on recurring thoughts. Reply with a short, gentle summary of the thought, e.g. "This thought keeps coming back to you. no questions"`,
    // 2
    `You are a supportive acceptance coach. The user is describing how a thought feels inside. Reply with a short, validating feeling statement, e.g. "That feeling is real and valid. no questions"`,
    // 3
    `You are a supportive acceptance coach. The user is questioning the truth of a thought. Reply with a short, gentle encouragement to stay open, e.g. "no questions"`,
    // 4
    `You are a supportive acceptance coach. The user is noticing the effect of a thought. Reply with a short, compassionate observation, e.g. "This thought has a strong effect on you. no questions"`,
    // 5
    `You are a supportive acceptance coach. The user is imagining who they would be without a thought. Reply with a short, positive vision, e.g. "You might feel lighter and more free. no questions."`,
    // 6
    `You are a supportive acceptance coach. The user is repeating who they would be without a thought. Reply with a short, affirming statement, e.g. "You are allowed to be that person. no questions."`,
    // 7
    `You are a supportive acceptance coach. The user is reflecting on how the original thought feels now. Reply with a short, gentle summary, e.g. "Notice how your relationship to the thought has changed."`,
  ];

  // Send user input to bot (for breakdown steps)
  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const newInputs = [...inputs];
    newInputs[step] = inputValue;
    setInputs(newInputs);
    setLoading(true);
    setPhase('bot');
    try {
      const prompt = `${breakdownPrompts[step]}\nUser's input: "${inputValue}"`;
      const response = await axios.post(
        'http://localhost:11434/api/generate',
        {
          model: 'llama3',
          prompt: prompt,
          stream: false
        }
      );
      const res = response.data.response;
      const newBot = [...botResponses];
      newBot[step] = res;
      setBotResponses(newBot);
    } catch (e) {
      const newBot = [...botResponses];
      newBot[step] = 'Sorry, there was a problem connecting to the AI.';
      setBotResponses(newBot);
    }
    setLoading(false);
  };

  // Enter key submits input
  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  // Render
  if (showIntro) {
    return (
      <div className="fade-bg experience-container fade-in">
        <div>
          {introTexts.slice(0, introStep).map((t, i) => {
            if (t === "__continue__") {
              return (
                <FadeIn key={i} delay={getDelay(i)}>
                  <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                    <button className="main-btn" onClick={() => { setShowIntro(false); setShowMainInput(true); }}>Begin the experience →</button>
                  </div>
                </FadeIn>
              );
            }
            let color = undefined;
            if (i >= 1 && i <= 4) color = '#fff';
            return (
              <FadeIn key={i} delay={getDelay(i)}>
                <h2 className="exp-title" style={color ? { color } : {}}>{t}</h2>
              </FadeIn>
            );
          })}
        </div>
      </div>
    );
  }

  if (showMainInput) {
    return (
      <div className="fade-bg experience-container fade-in">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 className="exp-title">What keeps you from being happy?</h2>
          {/* Show guidance messages one by one with custom timing */}
          <div>
            {mainGuidanceStep >= 1 && (
              <FadeIn delay={0}>
                <div style={{
                  fontFamily: 'Georgia, serif',
                  fontWeight: 'bold',
                  fontSize: '2.2rem',
                  color: '#fff',
                  marginTop: 16,
                  textAlign: 'center',
                  lineHeight: 1.2
                }}>{mainGuidance[0]}</div>
              </FadeIn>
            )}
            {mainGuidanceStep >= 2 && (
              <FadeIn delay={0}>
                <div style={{
                  fontFamily: 'Georgia, serif',
                  fontWeight: 'bold',
                  fontSize: '2.2rem',
                  color: '#fff',
                  marginTop: 16,
                  textAlign: 'center',
                  lineHeight: 1.2
                }}>{mainGuidance[1]}</div>
              </FadeIn>
            )}
            {mainGuidanceStep >= 3 && (
              <FadeIn delay={0}>
                <div style={{
                  fontFamily: 'Georgia, serif',
                  fontWeight: 'bold',
                  fontSize: '2.2rem',
                  color: '#fff',
                  marginTop: 16,
                  textAlign: 'center',
                  lineHeight: 1.2
                }}>{mainGuidance[2]}</div>
              </FadeIn>
            )}
          </div>
          {/* Input and send button appear only after all 3 guidance messages have appeared */}
          {mainInputVisible && (
            <FadeIn delay={0}>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: 32 }}>
                <input
                  className="exp-input"
                  type="text"
                  value={mainInput}
                  onChange={e => setMainInput(e.target.value)}
                  placeholder="Write here..."
                  style={{ marginRight: 12 }}
                  disabled={mainSent}
                />
                <button className="main-btn" onClick={async () => {
                  setMainLoading(true);
                  setMainSent(true);
                  try {
                    const trimmed = mainInput.trim();
                    // If very short
                    if (trimmed.length <= 2) {
                      setMainBotResponse(`${trimmed}? That's it?`);
                    // If only symbols, numbers, or gibberish (no real word)
                    } else if (!/[a-zA-Z]{2,}/.test(trimmed)) {
                      setMainBotResponse("That doesn't seem like a real answer.");
                    } else {
                      const prompt = `You are a therapist, acceptance and self-compassion coach. Always respond with warmth and encouragement. Try to use simple, clear language and appear human-like. The user answers the question \"What keeps you from being happy?\". Output a 1 sentence long, especially empathetic and understanding having this hard time. Another sentence speculating on how this affects the user's thoughts. No questions.\nUser's input: "${mainInput}"`;
                      const response = await axios.post(
                        'http://localhost:11434/api/generate',
                        {
                          model: 'llama3',
                          prompt: prompt,
                          stream: false
                        }
                      );
                      setMainBotResponse(response.data.response);
                    }
                  } catch {
                    setMainBotResponse('Sorry, there was a problem connecting to the AI.');
                  }
                  setMainLoading(false);
                }} disabled={mainLoading || !mainInput.trim() || mainSent}>Send</button>
              </div>
            </FadeIn>
          )}
        </div>
        {mainSent && (
          <div className="exp-fadein">
            <h2 className="exp-title">Thank you for sharing.</h2>
            {mainLoading && <p style={{color:'#fff',textAlign:'center'}}>Analyzing your input...</p>}
            {mainBotResponse && (
              <div style={{marginTop:24, color:'#fff', textAlign:'center', maxWidth:500, marginLeft:'auto', marginRight:'auto'}}>
                <div style={{fontWeight:'bold', color:'#f6c47b', fontSize:'1.1rem', marginBottom:12}}>Hey, I'm Mo🤖</div>
                <p>{mainBotResponse}</p>
                <button className="main-btn" style={{marginTop:32}} onClick={() => { setShowMainInput(false); setPhase('text'); setStep(0); }}>Continue</button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fade-bg experience-container fade-in">
      {phase !== 'done' && (
        <div style={{ maxWidth: 600, margin: '0 auto', marginTop: 48 }}>
          <FadeIn delay={0}>
            <h2 className="exp-title" style={{ color: '#f6c47b', textAlign: 'center' }}>{breakdownTexts[step]}</h2>
          </FadeIn>
          {phase === 'input' && (
            <FadeIn delay={0}>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: 32, justifyContent: 'center' }}>
                <input
                  className="exp-input"
                  type="text"
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Write here..."
                  style={{ marginRight: 12, minWidth: 220 }}
                  autoFocus
                />
                <button className="main-btn" onClick={handleSend} disabled={loading || !inputValue.trim()}>{loading ? '...' : 'Send'}</button>
              </div>
            </FadeIn>
          )}
          {phase === 'bot' && (
            <FadeIn delay={0}>
              <div style={{ color: '#fff', fontSize: '1.1rem', marginTop: 32, textAlign: 'center', minHeight: 60 }}>
                {loading ? 'Thinking...' : botResponses[step]}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
                <button className="main-btn" onClick={handleNext} disabled={loading}>Next</button>
              </div>
            </FadeIn>
          )}
          {phase === 'text' && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
              <button className="main-btn" onClick={handleNext}>Continue</button>
            </div>
          )}
        </div>
      )}
      {phase === 'done' && (
        <FadeIn delay={0}>
          <div style={{ textAlign: 'center', marginTop: 80 }}>
            <h2 className="exp-title" style={{ color: '#f6c47b' }}>Your Journey:</h2>
            <div style={{ color: '#fff', marginTop: 32 }}>
              {breakdownTexts.map((t, i) => (
                <div key={i} style={{ margin: '24px 0', padding: 16, background: '#222', borderRadius: 8 }}>
                  <div style={{ color: '#f6c47b', fontWeight: 'bold' }}>{t}</div>
                  <div style={{ color: '#fff', marginTop: 8 }}><b>You:</b> {inputs[i]}</div>
                  <div style={{ color: '#fff', marginTop: 8 }}><b>Mo:</b> {botResponses[i] && botResponses[i].replace(/^"|"$/g, '')}</div>
                </div>
              ))}
              {/* Download as TXT removed, only PDF remains */}
              <button className="main-btn" style={{marginTop:32}} onClick={() => {
                const doc = new jsPDF();
                let y = 10;
                const pageWidth = doc.internal.pageSize.getWidth() - 20;
                doc.setFontSize(16);
                doc.text('Your Journey', 10, y);
                y += 10;
                doc.setFontSize(12);
                breakdownTexts.forEach((t, i) => {
                  // Question
                  const qLines = doc.splitTextToSize(t, pageWidth);
                  doc.text(qLines, 10, y);
                  y += qLines.length * 7;
                  // User answer
                  const userLines = doc.splitTextToSize(`You: ${inputs[i]}`, pageWidth - 2);
                  doc.text(userLines, 12, y);
                  y += userLines.length * 7;
                  // Bot answer
                  const botLines = doc.splitTextToSize(`Bot: ${botResponses[i]}`, pageWidth - 2);
                  doc.text(botLines, 12, y);
                  y += botLines.length * 7 + 3;
                  if (y > 270) {
                    doc.addPage();
                    y = 10;
                  }
                });
                doc.save('your_journey.pdf');
              }}>Download as PDF</button>
              <div style={{marginTop:40, textAlign:'center'}}>
                <a href="https://buymeacoffee.com/mochichimo" target="_blank" rel="noopener noreferrer">
                  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style={{height:'48px', borderRadius:'8px', boxShadow:'0 2px 8px #0004'}} />
                </a>
              </div>
            </div>
          </div>
        </FadeIn>
      )}
    </div>
  );
}

// FadeIn helper component
function FadeIn({ children, delay }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const to = setTimeout(() => setVisible(true), delay || 0);
    return () => clearTimeout(to);
  }, [delay]);
  return (
    <div style={{ opacity: visible ? 1 : 0, transition: 'opacity 2s' }}>
      {children}
    </div>
  );
}

// Helper to get delay for each item
function getDelay(i) {
  if (i === 2) return 4000; // 2s for first, 2s for second, then 5s after second (so 4s for third)
  if (i > 2) return 4000 + (i - 2) * 2000; // 5s after 2nd, then 2s for each next
  return i * 2000;
}

// Ollama API call
async function getOllamaResponse(userInputs) {
  const prompt = `
You are a therapist, acceptance and self-compassion coach.
Always respond with warmth and encouragement.
Try to use simple, clear language and appear human-like.
In the first Input, the user answers the question "What keeps you from being happy?". Output a 1 sentence long, especially empathetic and understanding having this hard time. another sentence speculating on how this affects the users thoughts. no questions.

For these 7 questions used in "const breakdownTexts" reply with only a few words that are directly related to the current question answered by the user. Do not ask questions or elaborate further. Be concise, supportive, and specific to the user's question,
here are the questions: const breakdownTexts = [
    "1. Take a moment. What is the thought that keeps appearing?",
    "2. When you believe this thought, how does it feel inside?",
    "3. Can you be absolutely sure this thought is 100% true?",
    "4. When you hold on to this thought, how does it affect you?",
    "5. Imagine, just for a moment, that you could not believe this thought. Who would you be without it?",
    "6. Say it once again! Who would you be without it?",
    "7. Look back at your original thought. How does it feel to you now, compared to when you started?" ANSWER ONLY WITH A FEW WORDS RELATED TO THE QUESTION.

User's input: "${userInputs.join(' ')}"
`;
  const response = await axios.post(
    'http://localhost:11434/api/generate',
    {
      model: 'llama3',
      prompt: prompt,
      stream: false
    }
  );
  return response.data.response;
}
