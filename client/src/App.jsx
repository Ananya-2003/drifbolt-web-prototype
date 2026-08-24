import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [serverStatus, setServerStatus] = useState('Checking backend...');
  const [leftConnected, setLeftConnected] = useState(false);
  const [rightConnected, setRightConnected] = useState(false);
  
  // Live Metrics State
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [steps, setSteps] = useState(0);
  const [cadence, setCadence] = useState(0);
  const [symmetry, setSymmetry] = useState(0);
  
  // Database Session State
  const [sessionId, setSessionId] = useState(null);
  const DUMMY_USER_ID = "609b1f3c9c1a5b001f5c4d3a"; 

  // Check Backend Status
  useEffect(() => {
    axios.get('http://localhost:5000/api/status')
      .then(response => setServerStatus(response.data.status))
      .catch(() => setServerStatus('Backend disconnected'));
  }, []);

  // Web Bluetooth Connection
  // const connectInsole = async (side) => {
  //   try {
  //     const device = await navigator.bluetooth.requestDevice({
  //       acceptAllDevices: true, 
  //       optionalServices: ['battery_service'] 
  //     });
  //     console.log(`Successfully paired with: ${device.name}`);
  //     const server = await device.gatt.connect();
      
  //     if (side === 'LEFT') setLeftConnected(true);
  //     if (side === 'RIGHT') setRightConnected(true);
  //   } catch (error) {
  //     console.error(`Failed to connect to ${side} insole:`, error);
  //   }
  // };

  const connectInsole = async (side) => {
    try {
      // 1. Device scan karein aur Heart Rate service allow karein
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true, 
        optionalServices: ['heart_rate'] // Updated to Heart Rate
      });
      console.log(`Successfully paired with: ${device.name}`);
      
      const server = await device.gatt.connect();
      
      // 2. Heart Rate ki service aur characteristic fetch karein
      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');
      
      // 3. Data aana shuru...
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        // Heart rate data usually 2nd byte (index 1) pe hota hai
        const rawData = event.target.value.getUint8(1); 
        console.log(`${side} Insole (Phone) se data aaya: `, rawData);
        
        // Is number ko hum apne Dashboard par "Steps" ki tarah dikhayenge
        setSteps(rawData); 
      });

      if (side === 'LEFT') setLeftConnected(true);
      if (side === 'RIGHT') setRightConnected(true);
      
    } catch (error) {
      console.error(`Failed to connect to ${side} insole:`, error);
    }
  };

  // Mock Data Generator
  useEffect(() => {
    let interval;
    if (isSessionActive) {
      interval = setInterval(() => {
        setSteps(prev => prev + Math.floor(Math.random() * 3));
        setCadence(Math.floor(Math.random() * 21) + 100); 
        setSymmetry(Math.floor(Math.random() * 11) + 90); 
      }, 1000);
    } else if (!isSessionActive && steps !== 0) {
      setCadence(0);
      setSymmetry(0);
    }
    return () => clearInterval(interval);
  }, [isSessionActive, steps]);

  // Database API Calls
  const handleStartSession = async () => {
    setIsSessionActive(true);
    setSteps(0); 
    try {
      const response = await axios.post('http://localhost:5000/api/sessions/start', {
        userId: DUMMY_USER_ID,
        startTime: new Date()
      });
      setSessionId(response.data._id);
    } catch (error) {
      console.error("Error creating session:", error);
    }
  };

  const handleStopSession = async () => {
    setIsSessionActive(false);
    if (sessionId) {
      try {
        await axios.put(`http://localhost:5000/api/sessions/stop/${sessionId}`, {
          endTime: new Date(),
          activity: 'Walking', 
          summaryMetrics: { totalSteps: steps, cadence: cadence, distanceEstimate: 0 },
          gaitMetrics: { symmetry: symmetry, stanceTime: 0, swingTime: 0 },
          sensorData: [] 
        });
        setSessionId(null); 
        alert(`Session saved! Total steps: ${steps}`);
      } catch (error) {
        console.error("Error saving session:", error);
      }
    }
  };

  return (
    <div style={{ 
      margin: '0 auto', 
      width: '100%',             // Adapts to exactly 100% of the phone's screen
      maxWidth: '480px',         // Caps the width on desktop so it still looks like a phone
      minHeight: '100dvh',       // Uses 'dynamic viewport height' to account for mobile browser address bars
      display: 'flex', 
      flexDirection: 'column',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      backgroundColor: '#f4f6f9', 
      boxShadow: '0 0 20px rgba(0,0,0,0.1)',
      boxSizing: 'border-box'    // Ensures padding doesn't break the 100% width
    }}>
      
      {/* App Header */}
      <header style={{ 
        backgroundColor: '#fff', 
        padding: '20px', 
        borderBottom: '1px solid #eaeaea',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <h1 style={{ margin: '0 0 5px 0', fontSize: '22px', textAlign: 'center', color: '#111' }}>DRIFBOLT</h1>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
          <div style={{ 
            width: '8px', height: '8px', borderRadius: '50%', 
            backgroundColor: serverStatus.includes('disconnected') ? '#ff3b30' : '#34c759' 
          }} />
          <p style={{ margin: 0, fontSize: '12px', color: '#666', fontWeight: '500' }}>
            {serverStatus.includes('disconnected') ? 'Offline' : 'System Online'}
          </p>
        </div>
      </header>

      {/* Scrollable Content - Vertical Grid Stack */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'grid', gap: '16px', alignContent: 'start' }}>
        
        {/* Device Management Card */}
        <div style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Devices</h2>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>{leftConnected ? '👟' : '⚠️'}</span>
              <div>
                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '15px' }}>Left Insole</p>
                <p style={{ margin: 0, fontSize: '12px', color: leftConnected ? '#34c759' : '#ff3b30' }}>{leftConnected ? 'Connected' : 'Disconnected'}</p>
              </div>
            </div>
            {!leftConnected && (
              <button onClick={() => connectInsole('LEFT')} style={{ padding: '8px 12px', backgroundColor: '#007aff', color: '#fff', border: 'none', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer' }}>Pair</button>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>{rightConnected ? '👟' : '⚠️'}</span>
              <div>
                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '15px' }}>Right Insole</p>
                <p style={{ margin: 0, fontSize: '12px', color: rightConnected ? '#34c759' : '#ff3b30' }}>{rightConnected ? 'Connected' : 'Disconnected'}</p>
              </div>
            </div>
            {!rightConnected && (
              <button onClick={() => connectInsole('RIGHT')} style={{ padding: '8px 12px', backgroundColor: '#007aff', color: '#fff', border: 'none', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer' }}>Pair</button>
            )}
          </div>
        </div>

        {/* Live Motion Data Card */}
        <div style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Live Metrics</h2>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', textAlign: 'center' }}>
            <div style={{ flex: 1 }}>
              <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#666' }}>Steps</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#111' }}>{steps}</p>
            </div>
            
            <div style={{ flex: 1, borderLeft: '1px solid #eee', borderRight: '1px solid #eee' }}>
              <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#666' }}>Cadence</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#111' }}>
                {isSessionActive ? cadence : 0} <span style={{ fontSize: '12px', fontWeight: '500', color: '#888' }}>spm</span>
              </p>
            </div>
            
            <div style={{ flex: 1 }}>
              <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#666' }}>Symmetry</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#111' }}>
                {isSessionActive ? `${symmetry}%` : '--'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Session Controls */}
      <div style={{ 
        backgroundColor: '#fff', 
        padding: '20px', 
        borderTop: '1px solid #eaeaea',
        paddingBottom: 'max(20px, env(safe-area-inset-bottom))' 
      }}>
        <p style={{ margin: '0 0 12px 0', textAlign: 'center', fontSize: '14px', color: '#555', fontWeight: '500' }}>
          Status: {isSessionActive ? '🟢 Recording Session...' : '⚪ Ready to Start'}
        </p>
        
        {isSessionActive ? (
          <button 
            onClick={handleStopSession} 
            style={{ width: '100%', padding: '16px', backgroundColor: '#ff3b30', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(255, 59, 48, 0.3)' }}>
            Stop & Save Session
          </button>
        ) : (
          <button 
            onClick={handleStartSession} 
            style={{ width: '100%', padding: '16px', backgroundColor: '#34c759', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(52, 199, 89, 0.3)' }}>
            Start New Session
          </button>
        )}
      </div>

    </div>
  );
}

export default App;