// Extracted logic to make App.jsx cleaner.
// This handles the camera feed and Face API calculations.

const LiveDetection = ({ contacts, onDetectionChange }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  // State variables for monitoring metrics
  const [currentEmotion, setCurrentEmotion] = useState('Neutral');
  const [blinkCount, setBlinkCount] = useState(0);
  const [behaviorState, setBehaviorState] = useState('Normal');
  const [riskScore, setRiskScore] = useState(10); // 0 to 100
  const [riskLevel, setRiskLevel] = useState('Low'); // Low, Moderate, High

  // Refs for tracking values safely inside setInterval
  const stillnessCounterRef = useRef(0);
  const prevPositionsRef = useRef(null);
  const prevBlinkStateRef = useRef(false);
  const localBlinkCountRef = useRef(0);
  const currentRiskRef = useRef(10);
  const movementScoreRef = useRef(0);
  const noBlinkCounterRef = useRef(0); // For 10s no-blink detection
  const locationRef = useRef({ lat: null, lon: null });
  const lastAlertLevelRef = useRef('Normal');

  const [logs, setLogs] = useState([]);
  const [alarmActive, setAlarmActive] = useState(false);
  const [isHighRiskAlertOpen, setIsHighRiskAlertOpen] = useState(false);

  // Audio Context for alarms
  const alarmAudio = useRef(new Audio('https://actions.google.com/sounds/v1/alarms/bugle_tune.ogg'));
  const moderateAlarmAudio = useRef(new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg'));

  useEffect(() => {
    alarmAudio.current.loop = true;
    const loadModels = async () => {
      try {
        // Load tiny face detector and facial expression models
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights'),
          faceapi.nets.faceLandmark68Net.loadFromUri('https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights'),
          faceapi.nets.faceExpressionNet.loadFromUri('https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights')
        ]);
        setIsModelLoaded(true);
      } catch (e) {
        console.error("Failed to load models:", e);
        addLog("Error: Could not load facial analysis models.");
      }
    };
    loadModels();

    // Request notification permissions
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }

    // Fetch Geolocation (Keep updated using watchPosition)
    let geoWatchId;
    if (navigator.geolocation) {
      geoWatchId = navigator.geolocation.watchPosition(
        (position) => {
          locationRef.current = {
            lat: position.coords.latitude,
            lon: position.coords.longitude
          };
          console.log("Location updated:", locationRef.current);
        },
        (err) => {
          console.error("Location error:", err);
          addLog("Warning: Geolocation could not be retrieved.");
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    return () => {
      turnOffCamera();
      if (geoWatchId) navigator.geolocation.clearWatch(geoWatchId);
      if (alarmActive) { alarmAudio.current.pause(); }
      if (isHighRiskAlertOpen) { moderateAlarmAudio.current.pause(); }
    };
  }, []);

  const addLog = (message) => {
    setLogs(prev => [{ time: new Date().toLocaleTimeString(), message }, ...prev].slice(0, 10));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsDetecting(true);
        if (onDetectionChange) onDetectionChange(true);
        addLog("Camera started successfully.");
      }
    } catch (err) {
      console.error(err);
      addLog("Failed to access webcam.");
    }
  };

  const turnOffCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setIsDetecting(false);
      if (onDetectionChange) onDetectionChange(false);
    }
  };

  const stopAlarm = () => {
    setAlarmActive(false);
    setIsHighRiskAlertOpen(false);
    alarmAudio.current.pause();
    alarmAudio.current.currentTime = 0;

    moderateAlarmAudio.current.pause();
    moderateAlarmAudio.current.currentTime = 0;

    // Stop speech synthesis
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    addLog("Alarm manually stopped by user.");
  };

  // Process Video Frames
  useEffect(() => {
    let intervalId;

    // Function to calculate Eye Aspect Ratio (EAR) for blink detection
    const getEAR = (landmarks, indices) => {
      // face-api.js landmark indices:
      // Left eye: 36, 37, 38, 39, 40, 41
      // Right eye: 42, 43, 44, 45, 46, 47
      const p1 = landmarks[indices[0]];
      const p2 = landmarks[indices[1]];
      const p3 = landmarks[indices[2]];
      const p4 = landmarks[indices[3]];
      const p5 = landmarks[indices[4]];
      const p6 = landmarks[indices[5]];

      const dist = (pt1, pt2) => Math.sqrt(Math.pow(pt1.x - pt2.x, 2) + Math.pow(pt1.y - pt2.y, 2));

      const width = dist(p1, p4);
      const height1 = dist(p2, p6);
      const height2 = dist(p3, p5);

      return (height1 + height2) / (2.0 * width);
    };

    if (isDetecting && isModelLoaded) {
      // Reset tracking when camera starts/restarts
      stillnessCounterRef.current = 0;
      prevPositionsRef.current = null;
      prevBlinkStateRef.current = false;
      currentRiskRef.current = 10;

      intervalId = setInterval(async () => {
        if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          faceapi.matchDimensions(canvas, { width: video.videoWidth, height: video.videoHeight });
        }

        const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceExpressions();

        if (detections) {
          const resizedDetections = faceapi.resizeResults(detections, { width: video.videoWidth, height: video.videoHeight });
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          ctx.save();
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          faceapi.draw.drawDetections(canvas, resizedDetections);
          faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
          ctx.restore();

          // 1. Emotion analysis
          const expressions = detections.expressions;
          const dominantEmotion = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
          setCurrentEmotion(dominantEmotion.charAt(0).toUpperCase() + dominantEmotion.slice(1));

          // 2. Blink Detection
          const landmarks = detections.landmarks.positions;
          const leftEAR = getEAR(landmarks, [36, 37, 38, 39, 40, 41]);
          const rightEAR = getEAR(landmarks, [42, 43, 44, 45, 46, 47]);
          const ear = (leftEAR + rightEAR) / 2.0;

          const BLINK_THRESHOLD = 0.25;
          let isBlinking = ear < BLINK_THRESHOLD;

          if (isBlinking && !prevBlinkStateRef.current) {
            localBlinkCountRef.current += 1;
            setBlinkCount(localBlinkCountRef.current);
            noBlinkCounterRef.current = 0; // Reset counter on blink
          }
          if (!isBlinking) {
            noBlinkCounterRef.current += 1; // Increment if not blinking
          } else {
            noBlinkCounterRef.current = 0;
          }
          prevBlinkStateRef.current = isBlinking;

          // 3. Movement Analysis
          const box = detections.detection.box;
          let moveScore = 0;
          if (prevPositionsRef.current) {
            const dx = Math.abs(box.x - prevPositionsRef.current.x);
            const dy = Math.abs(box.y - prevPositionsRef.current.y);
            moveScore = dx + dy;
          }
          prevPositionsRef.current = { x: box.x, y: box.y };
          movementScoreRef.current = moveScore;

          // 4. Lip Smacking Detection
          const mouthTop = landmarks[62];
          const mouthBottom = landmarks[66];
          const mouthDistance = Math.sqrt(Math.pow(mouthTop.x - mouthBottom.x, 2) + Math.pow(mouthTop.y - mouthBottom.y, 2));

          if (!window.mouthHistory) window.mouthHistory = [];
          window.mouthHistory.push(mouthDistance);
          if (window.mouthHistory.length > 10) window.mouthHistory.shift();

          let isLipSmacking = false;
          if (window.mouthHistory.length === 10) {
            const avgMouth = window.mouthHistory.reduce((a, b) => a + b) / 10;
            const variance = window.mouthHistory.reduce((a, b) => a + Math.pow(b - avgMouth, 2), 0) / 10;
            if (variance > 1.5 && variance < 8.0) isLipSmacking = true;
          }
          setLipSmacking(isLipSmacking);

          // 5. Precise Risk Logic
          // Requirement: Base 10%, gradual increase over 10s stillness to 100%, reduction on move.
          let currentBehavior = 'Normal';

          if (moveScore < 15.0 && !isBlinking) {
            stillnessCounterRef.current += 1;
          } else if (moveScore > 20 || isBlinking) {
            stillnessCounterRef.current = Math.max(0, stillnessCounterRef.current - 2); // Faster reduction
          }

          // Linear Ramp: 10% base + up to 90% stillness delta
          // 13 seconds = 26 intervals (500ms each)
          let stillnessDelta = (Math.min(26, stillnessCounterRef.current) / 26) * 90;

          if (stillnessCounterRef.current >= 26) {
            currentBehavior = 'Unresponsive / Prolonged Staring (13s+)';
          } else if (stillnessCounterRef.current > 13) {
            currentBehavior = 'Staring / Freezing';
          } else if (moveScore > 25) {
            currentBehavior = 'Restless / Fidgeting';
          }
          setBehaviorState(currentBehavior);

          // Emotion and Mouth Deltas
          let emotionDelta = 0;
          if (dominantEmotion === 'fearful') emotionDelta = 30;
          if (dominantEmotion === 'sad') emotionDelta = 20;
          if (dominantEmotion === 'happy') emotionDelta = -10; // Reduce risk by 10% if smiling
          if (isLipSmacking) emotionDelta += 30;

          let totalRisk = 10 + stillnessDelta + emotionDelta;
          totalRisk = Math.min(100, Math.max(0, totalRisk));

          setRiskScore(totalRisk);
          currentRiskRef.current = totalRisk;

          // High Risk Alarm and Backend Call
          let newLevel = 'Normal';
          const isNoBlinkSeizure = noBlinkCounterRef.current >= 20; // 10 seconds (20 * 500ms)

          if (totalRisk >= 75 || isNoBlinkSeizure) {
            newLevel = 'High';
            setRiskLevel('High');
            if (isNoBlinkSeizure) {
                currentBehavior = 'Seizure Indicator: No Blinking (10s+)';
                setBehaviorState(currentBehavior);
            }
            
            if (!alarmActive) {
              setAlarmActive(true);
              setIsHighRiskAlertOpen(true);
              alarmAudio.current.play().catch(e => console.log('Audio error', e));

              // Debug log before sending
              console.log("Sending Seizure Log with Location:", locationRef.current);

              // Log to Backend (Main Project Integration + Telegram Alert)
              fetch('http://localhost:5000/api/log-seizure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  risk_score: isNoBlinkSeizure ? 100 : Math.max(90, totalRisk),
                  behavior: currentBehavior,
                  dominant_emotion: dominantEmotion,
                  blink_count: localBlinkCountRef.current,
                  lip_smacking: isLipSmacking,
                  stillness_duration: stillnessCounterRef.current * 0.5,
                  lat: locationRef.current.lat,
                  lon: locationRef.current.lon
                })
              }).then(res => res.json()).then(data => console.log("Backend Response:", data))
                .catch(err => console.error("Backend offline", err));

              addLog("CRITICAL: " + currentBehavior);
              const msg = new SpeechSynthesisUtterance(isNoBlinkSeizure ? "Emergency detected. No blinking for 10 seconds. Are you okay?" : "High seizure risk detected.");
              window.speechSynthesis.speak(msg);
            }
          } else if (totalRisk >= 40) {
            newLevel = 'Moderate';
            setRiskLevel('Moderate');
          } else {
            newLevel = 'Normal';
            setRiskLevel('Normal');
          }

          // Trigger alerts on state change
          if (newLevel !== lastAlertLevelRef.current) {
            if (newLevel === 'Moderate') {
               fetch('http://localhost:5000/api/log-seizure', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    risk_score: totalRisk,
                    behavior: currentBehavior,
                    dominant_emotion: dominantEmotion,
                    blink_count: localBlinkCountRef.current,
                    lip_smacking: isLipSmacking
                  })
                }).catch(err => console.error("Backend offline"));
            } else if (newLevel === 'Normal') {
                fetch('http://localhost:5000/api/log-seizure', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    risk_score: totalRisk,
                    behavior: 'Normal',
                    force_status: true // Tell backend to send NORMAL message
                  })
                }).catch(err => console.error("Backend offline"));
            }
            lastAlertLevelRef.current = newLevel;
          }

        } else {
          // Face lost - hold risk for a few frames then fade
          stillnessCounterRef.current = Math.max(0, stillnessCounterRef.current - 0.5);
          setRiskScore(prev => Math.max(10, prev - 2));
        }
      }, 500);
    }

    return () => clearInterval(intervalId);
  }, [isDetecting, isModelLoaded]);


  const [lipSmacking, setLipSmacking] = useState(false);

  const handleHighRiskDismiss = () => {
    setIsHighRiskAlertOpen(false);
    setAlarmActive(false);
    alarmAudio.current.pause();
    alarmAudio.current.currentTime = 0;

    // Stop speech synthesis
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    addLog("User verified they are okay.");
    setRiskScore(10);
    stillnessCounterRef.current = 0;
  };


  return (
    <div>
      {/* High Risk Modal Prompt */}
      {isHighRiskAlertOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(255,0,0,0.85)', zIndex: 9999,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          flexDirection: 'column'
        }}>
          <div className="card" style={{ textAlign: 'center', maxWidth: '400px', padding: '2rem', animation: 'pulse 1.5s infinite' }}>
            <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '4rem', color: '#e74c3c', marginBottom: '1rem' }}></i>
            <h2 style={{ color: 'red', marginBottom: '1rem', fontWeight: 'bold' }}>HIGH RISK DETECTED</h2>
            <h3 style={{ color: '#333', marginBottom: '1rem' }}>Are you okay?</h3>
            <p style={{ color: '#666', marginBottom: '2rem' }}>Emergency contacts will be notified if you do not respond.</p>

            <button className="btn btn-primary" onClick={handleHighRiskDismiss} style={{ width: '100%', fontSize: '1.2rem', padding: '1rem', backgroundColor: '#2ecc71', borderColor: '#27ae60' }}>
              <i className="fa-solid fa-check"></i> YES, I AM OKAY
            </button>
          </div>
        </div>
      )}

      {alarmActive && !isHighRiskAlertOpen && (
        <div className="alert-banner">
          <div><i className="fa-solid fa-triangle-exclamation"></i> CRITICAL WARNING: High Seizure Risk Detected!</div>
          <button className="btn btn-outline" style={{ borderColor: 'white', color: 'white' }} onClick={stopAlarm}>
            Stop Alarm
          </button>
        </div>
      )}

      <div className="dashboard-grid">
        {/* Left Column: Camera Feed */}
        <div className="card">
          <div className="card-title">
            <i className="fa-solid fa-video"></i> Live Monitor
          </div>

          <div className="video-container">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="video-element"
              onPlay={() => {
                if (canvasRef.current && videoRef.current) {
                  canvasRef.current.width = videoRef.current.videoWidth;
                  canvasRef.current.height = videoRef.current.videoHeight;
                }
              }}
            />
            <canvas ref={canvasRef} className="canvas-overlay" />

            <div className={`status-badge ${isDetecting ? 'active' : ''}`}>
              {isDetecting ? '● LIVE' : 'OFFLINE'}
            </div>
            {!isModelLoaded && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white', background: 'rgba(0,0,0,0.7)', padding: '1rem', borderRadius: '8px' }}>
                Loading AI Models... <i className="fa-solid fa-spinner fa-spin"></i>
              </div>
            )}
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
            {!isDetecting ? (
              <button className="btn btn-primary" onClick={startCamera} disabled={!isModelLoaded}>
                <i className="fa-solid fa-play"></i> Start Camera
              </button>
            ) : (
              <button className="btn btn-outline" onClick={turnOffCamera}>
                <i className="fa-solid fa-stop"></i> Stop Stream
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Analysis Panel */}
        <div>
          <div className="card risk-panel">
            <div className="card-title" style={{ justifyContent: 'center' }}><i className="fa-solid fa-gauge-high"></i> Seizure Risk Score</div>

            <div className={`risk-circle risk-${riskLevel.toLowerCase()}`}>
              <div className="score">{Math.round(riskScore)}<span className="percent">%</span></div>
              <div style={{ marginTop: '0.25rem', fontWeight: 600 }}>{riskLevel} Risk</div>
            </div>

            <p className="text-light" style={{ fontSize: '0.9rem', marginBottom: 0 }}>
              Combines facial, behavioral, and emotional features to predict early onset.
            </p>
          </div>

          <div className="card">
            <div className="card-title"><i className="fa-solid fa-chart-simple"></i> Real-time Features</div>
            <div className="metrics-grid">
              <div className="metric-box">
                <span className="metric-value">{currentEmotion}</span>
                <span className="metric-label">Dominant Emotion</span>
              </div>
              <div className="metric-box">
                <span className="metric-value">{blinkCount}</span>
                <span className="metric-label">Blinks Detected</span>
              </div>
              <div className="metric-box">
                <span className="metric-value">{lipSmacking ? 'DETECTED' : 'None'}</span>
                <span className="metric-label">Lip Smacking</span>
              </div>
              <div className="metric-box" style={{ gridColumn: ' span 2' }}>
                <span className="metric-value" style={{ fontSize: '1.25rem' }}>{behaviorState}</span>
                <span className="metric-label">Behavioral State</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '1rem' }}>
            <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}><i className="fa-solid fa-list-ul"></i> Event Logs</h4>
            <ul className="log-list">
              {logs.length === 0 ? <li className="text-light">No events logged yet.</li> : null}
              {logs.map((L, i) => (
                <li key={i} className="log-item">
                  <span>{L.message}</span>
                  <span className="log-time">{L.time}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

    </div>
  );
};

window.LiveDetection = LiveDetection;
