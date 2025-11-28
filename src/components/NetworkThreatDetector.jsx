import React, { useState, useEffect } from 'react';
import { Activity, Shield, AlertTriangle, CheckCircle, TrendingUp, Database, Play, Pause } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const NetworkThreatDetector = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [trafficData, setTrafficData] = useState([]);
  const [threats, setThreats] = useState([]);
  const [stats, setStats] = useState({
    totalPackets: 0,
    threatsDetected: 0,
    normalTraffic: 0,
    accuracyRate: 95.8
  });
  const [threatDistribution, setThreatDistribution] = useState([]);
  const [modelMetrics, setModelMetrics] = useState({
    accuracy: 95.8,
    precision: 94.2,
    recall: 96.5,
    f1Score: 95.3
  });

  // Simulate network traffic generation with AI threat detection
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      // Generate simulated network packet
      const packet = generateNetworkPacket();
      
      // AI-based threat detection (simulating ML model inference)
      const prediction = detectThreat(packet);
      
      // Update traffic data for visualization
      setTrafficData(prev => {
        const newData = [...prev, {
          time: new Date().toLocaleTimeString(),
          traffic: packet.bytesTransferred / 1000,
          threatScore: prediction.confidence * 100
        }];
        return newData.slice(-20); // Keep last 20 data points
      });

      // Update statistics
      setStats(prev => ({
        ...prev,
        totalPackets: prev.totalPackets + 1,
        threatsDetected: prediction.isThreat ? prev.threatsDetected + 1 : prev.threatsDetected,
        normalTraffic: !prediction.isThreat ? prev.normalTraffic + 1 : prev.normalTraffic
      }));

      // Add to threats list if detected
      if (prediction.isThreat) {
        const threat = {
          id: Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          type: prediction.type,
          severity: prediction.severity,
          sourceIP: packet.sourceIP,
          destIP: packet.destIP,
          confidence: prediction.confidence
        };
        
        setThreats(prev => [threat, ...prev].slice(0, 10));
        
        // Update threat distribution
        setThreatDistribution(prev => {
          const existing = prev.find(t => t.name === prediction.type);
          if (existing) {
            return prev.map(t => 
              t.name === prediction.type 
                ? {...t, value: t.value + 1}
                : t
            );
          } else {
            return [...prev, { name: prediction.type, value: 1 }];
          }
        });
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  // Generate synthetic network packet
  const generateNetworkPacket = () => {
    const protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS'];
    const ports = [80, 443, 22, 21, 25, 53, 3389, 8080];
    
    return {
      sourceIP: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      destIP: `192.168.1.${Math.floor(Math.random() * 255)}`,
      sourcePort: Math.floor(Math.random() * 65535),
      destPort: ports[Math.floor(Math.random() * ports.length)],
      protocol: protocols[Math.floor(Math.random() * protocols.length)],
      bytesTransferred: Math.floor(Math.random() * 50000) + 500,
      duration: Math.random() * 10,
      flags: Math.random() > 0.5 ? 'SYN' : 'ACK',
      packetCount: Math.floor(Math.random() * 100) + 1
    };
  };

  // Simulated AI threat detection model
  const detectThreat = (packet) => {
    // Feature extraction (simulating ML preprocessing)
    const features = {
      portRisk: [22, 3389, 445].includes(packet.destPort) ? 0.7 : 0.2,
      trafficVolume: packet.bytesTransferred > 30000 ? 0.8 : 0.3,
      connectionPattern: packet.packetCount > 80 ? 0.6 : 0.2,
      protocolRisk: packet.protocol === 'ICMP' ? 0.5 : 0.1,
      durationAnomaly: packet.duration > 8 ? 0.7 : 0.2
    };

    // Simulate neural network prediction
    const threatScore = (
      features.portRisk * 0.3 +
      features.trafficVolume * 0.25 +
      features.connectionPattern * 0.2 +
      features.protocolRisk * 0.15 +
      features.durationAnomaly * 0.1 +
      Math.random() * 0.1 // Add some randomness
    );

    // Classification threshold
    const isThreat = threatScore > 0.5;
    
    if (isThreat) {
      const threatTypes = [
        { type: 'Port Scan', weight: features.portRisk },
        { type: 'DDoS Attack', weight: features.trafficVolume },
        { type: 'Brute Force', weight: features.connectionPattern },
        { type: 'Malware C&C', weight: features.protocolRisk },
        { type: 'Data Exfiltration', weight: features.durationAnomaly }
      ];
      
      const detectedType = threatTypes.reduce((max, curr) => 
        curr.weight > max.weight ? curr : max
      );

      return {
        isThreat: true,
        type: detectedType.type,
        confidence: threatScore,
        severity: threatScore > 0.8 ? 'Critical' : threatScore > 0.6 ? 'High' : 'Medium'
      };
    }

    return {
      isThreat: false,
      type: 'Normal',
      confidence: 1 - threatScore,
      severity: 'None'
    };
  };

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'Critical': return 'text-red-600 bg-red-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield className="w-10 h-10 text-blue-400" />
              <div>
                <h1 className="text-3xl font-bold">AI Network Threat Detection System</h1>
                <p className="text-slate-400">Real-time analysis using machine learning</p>
              </div>
            </div>
            <button
              onClick={() => setIsMonitoring(!isMonitoring)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                isMonitoring 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isMonitoring ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800 rounded-lg p-5 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Total Packets</p>
                <p className="text-3xl font-bold mt-1">{stats.totalPackets}</p>
              </div>
              <Database className="w-10 h-10 text-blue-400" />
            </div>
          </div>
          
          <div className="bg-slate-800 rounded-lg p-5 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Threats Detected</p>
                <p className="text-3xl font-bold mt-1 text-red-400">{stats.threatsDetected}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-red-400" />
            </div>
          </div>
          
          <div className="bg-slate-800 rounded-lg p-5 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Normal Traffic</p>
                <p className="text-3xl font-bold mt-1 text-green-400">{stats.normalTraffic}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
          </div>
          
          <div className="bg-slate-800 rounded-lg p-5 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Model Accuracy</p>
                <p className="text-3xl font-bold mt-1 text-blue-400">{modelMetrics.accuracy}%</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-400" />
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Real-time Traffic Chart */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Real-time Traffic Analysis
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={trafficData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Legend />
                <Line type="monotone" dataKey="traffic" stroke="#3b82f6" name="Traffic (KB)" strokeWidth={2} />
                <Line type="monotone" dataKey="threatScore" stroke="#ef4444" name="Threat Score" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Threat Distribution */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-xl font-bold mb-4">Threat Type Distribution</h3>
            {threatDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={threatDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {threatDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-slate-400">
                No threats detected yet. Start monitoring to see data.
              </div>
            )}
          </div>
        </div>

        {/* Model Performance Metrics */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 mb-6">
          <h3 className="text-xl font-bold mb-4">AI Model Performance Metrics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-slate-900 rounded-lg">
              <p className="text-slate-400 text-sm mb-2">Accuracy</p>
              <p className="text-2xl font-bold text-green-400">{modelMetrics.accuracy}%</p>
            </div>
            <div className="text-center p-4 bg-slate-900 rounded-lg">
              <p className="text-slate-400 text-sm mb-2">Precision</p>
              <p className="text-2xl font-bold text-blue-400">{modelMetrics.precision}%</p>
            </div>
            <div className="text-center p-4 bg-slate-900 rounded-lg">
              <p className="text-slate-400 text-sm mb-2">Recall</p>
              <p className="text-2xl font-bold text-purple-400">{modelMetrics.recall}%</p>
            </div>
            <div className="text-center p-4 bg-slate-900 rounded-lg">
              <p className="text-slate-400 text-sm mb-2">F1-Score</p>
              <p className="text-2xl font-bold text-orange-400">{modelMetrics.f1Score}%</p>
            </div>
          </div>
        </div>

        {/* Threats List */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            Recent Threat Detections
          </h3>
          {threats.length > 0 ? (
            <div className="space-y-3">
              {threats.map(threat => (
                <div key={threat.id} className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getSeverityColor(threat.severity)}`}>
                          {threat.severity}
                        </span>
                        <span className="font-bold text-lg">{threat.type}</span>
                        <span className="text-slate-400 text-sm">{threat.timestamp}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-slate-400">Source IP:</span>
                          <span className="ml-2 font-mono">{threat.sourceIP}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Destination IP:</span>
                          <span className="ml-2 font-mono">{threat.destIP}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Confidence:</span>
                          <span className="ml-2 font-semibold">{(threat.confidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <Shield className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No threats detected. System is monitoring...</p>
            </div>
          )}
        </div>        
      </div>
    </div>
  );
};

export default NetworkThreatDetector;