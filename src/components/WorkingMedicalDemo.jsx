import React, { useState } from 'react';

const WorkingMedicalDemo = () => {
  const [activeDemo, setActiveDemo] = useState('landing');

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1f2937, #1e40af, #7c3aed)',
      color: 'white',
      fontFamily: 'system-ui, sans-serif'
    },
    header: {
      textAlign: 'center',
      padding: '4rem 1rem',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    title: {
      fontSize: '3.5rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
      background: 'linear-gradient(45deg, #60a5fa, #a78bfa)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text'
    },
    subtitle: {
      fontSize: '1.5rem',
      marginBottom: '2rem',
      opacity: 0.9
    },
    cardContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
      gap: '2rem',
      maxWidth: '1000px',
      margin: '0 auto',
      padding: '0 1rem'
    },
    card: {
      background: 'rgba(31, 41, 55, 0.8)',
      border: '1px solid rgba(75, 85, 99, 0.8)',
      borderRadius: '12px',
      padding: '2rem',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    cardHover: {
      transform: 'scale(1.02)',
      borderColor: '#3b82f6'
    },
    cardTitle: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    cardDescription: {
      marginBottom: '1.5rem',
      opacity: 0.8,
      lineHeight: '1.6'
    },
    metrics: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    metric: {
      textAlign: 'center'
    },
    metricValue: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: '#3b82f6'
    },
    metricLabel: {
      fontSize: '0.75rem',
      opacity: 0.7
    },
    button: {
      width: '100%',
      padding: '0.75rem',
      borderRadius: '8px',
      border: 'none',
      fontSize: '1rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    blueButton: {
      background: '#3b82f6',
      color: 'white'
    },
    greenButton: {
      background: '#10b981',
      color: 'white'
    },
    backButton: {
      background: '#6b7280',
      color: 'white',
      marginBottom: '1rem'
    },
    interface: {
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#0f172a'
    },
    interfaceHeader: {
      background: '#1e293b',
      padding: '1rem',
      borderBottom: '1px solid #334155',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    interfaceTitle: {
      fontSize: '1.25rem',
      fontWeight: '600'
    },
    interfaceContent: {
      flex: 1,
      display: 'grid',
      gridTemplateColumns: '300px 1fr 300px',
      gap: '1rem',
      padding: '1rem'
    },
    panel: {
      background: '#1e293b',
      borderRadius: '8px',
      padding: '1rem',
      border: '1px solid #334155'
    },
    panelTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    viewer: {
      background: '#000',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    },
    viewerContent: {
      textAlign: 'center',
      color: '#9ca3af'
    },
    finding: {
      position: 'absolute',
      border: '2px solid #ef4444',
      background: 'rgba(239, 68, 68, 0.2)',
      borderRadius: '4px'
    },
    findingCard: {
      background: 'rgba(239, 68, 68, 0.1)',
      border: '1px solid #ef4444',
      borderRadius: '6px',
      padding: '0.75rem',
      marginBottom: '0.75rem'
    },
    findingTitle: {
      fontSize: '0.875rem',
      fontWeight: '600',
      marginBottom: '0.25rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    findingDescription: {
      fontSize: '0.75rem',
      opacity: 0.8,
      marginBottom: '0.5rem'
    },
    findingButtons: {
      display: 'flex',
      gap: '0.5rem'
    },
    smallButton: {
      padding: '0.25rem 0.5rem',
      fontSize: '0.75rem',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer'
    },
    acceptButton: {
      background: '#10b981',
      color: 'white'
    },
    reviewButton: {
      background: '#6b7280',
      color: 'white'
    }
  };

  const LandingPage = () => (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🏥 Revolutionary Medical AI</h1>
        <p style={styles.subtitle}>
          Transform medical annotation with AI-powered interfaces that reduce 30-minute tasks to 5 minutes
        </p>
      </div>

      <div style={styles.cardContainer}>
        {/* Radiology Card */}
        <div
          style={styles.card}
          onClick={() => setActiveDemo('radiology')}
          onMouseEnter={(e) => Object.assign(e.target.style, styles.cardHover)}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.borderColor = 'rgba(75, 85, 99, 0.8)';
          }}
        >
          <div style={styles.cardTitle}>
            🧠 Medical Imaging (Radiology)
          </div>
          <p style={styles.cardDescription}>
            AI-powered interface for X-rays, CT, MRI scans with voice control and real-time collaboration.
          </p>
          <div style={styles.metrics}>
            <div style={styles.metric}>
              <div style={styles.metricValue}>75%</div>
              <div style={styles.metricLabel}>Faster</div>
            </div>
            <div style={styles.metric}>
              <div style={styles.metricValue}>98.5%</div>
              <div style={styles.metricLabel}>Accuracy</div>
            </div>
            <div style={styles.metric}>
              <div style={styles.metricValue}>3min</div>
              <div style={styles.metricLabel}>Critical Alerts</div>
            </div>
          </div>
          <button style={{...styles.button, ...styles.blueButton}}>
            Try Radiology Interface
          </button>
        </div>

        {/* Pathology Card */}
        <div
          style={styles.card}
          onClick={() => setActiveDemo('pathology')}
          onMouseEnter={(e) => Object.assign(e.target.style, styles.cardHover)}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.borderColor = 'rgba(75, 85, 99, 0.8)';
          }}
        >
          <div style={styles.cardTitle}>
            🔬 Digital Pathology
          </div>
          <p style={styles.cardDescription}>
            Gigapixel image annotation with AI-powered cell counting and quantification workflows.
          </p>
          <div style={styles.metrics}>
            <div style={styles.metric}>
              <div style={styles.metricValue}>2.8M</div>
              <div style={styles.metricLabel}>Cells/Min</div>
            </div>
            <div style={styles.metric}>
              <div style={styles.metricValue}>96.8%</div>
              <div style={styles.metricLabel}>AI Accuracy</div>
            </div>
            <div style={styles.metric}>
              <div style={styles.metricValue}>12GB</div>
              <div style={styles.metricLabel}>File Size</div>
            </div>
          </div>
          <button style={{...styles.button, ...styles.greenButton}}>
            Try Pathology Interface
          </button>
        </div>
      </div>

      {/* Performance Banner */}
      <div style={{textAlign: 'center', padding: '3rem 1rem', maxWidth: '800px', margin: '0 auto'}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem'}}>
          <div>
            <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6'}}>5x</div>
            <div style={{fontSize: '0.875rem', opacity: 0.7}}>Faster Workflow</div>
          </div>
          <div>
            <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#10b981'}}>99%</div>
            <div style={{fontSize: '0.875rem', opacity: 0.7}}>Critical Detection</div>
          </div>
          <div>
            <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b'}}>66%</div>
            <div style={{fontSize: '0.875rem', opacity: 0.7}}>Cost Reduction</div>
          </div>
          <div>
            <div style={{fontSize: '2rem', fontWeight: 'bold', color: '#a78bfa'}}>100%</div>
            <div style={{fontSize: '0.875rem', opacity: 0.7}}>FDA Compliant</div>
          </div>
        </div>
      </div>
    </div>
  );

  const RadiologyInterface = () => (
    <div style={styles.interface}>
      <div style={styles.interfaceHeader}>
        <div>
          <div style={styles.interfaceTitle}>🧠 Medical Imaging Interface</div>
          <div style={{fontSize: '0.875rem', opacity: 0.7}}>RAD-2024-1847 - STAT Pulmonary Embolism</div>
        </div>
        <button
          style={{...styles.button, ...styles.backButton, width: 'auto', padding: '0.5rem 1rem'}}
          onClick={() => setActiveDemo('landing')}
        >
          ← Back to Demo
        </button>
      </div>

      <div style={styles.interfaceContent}>
        {/* AI Assistant Panel */}
        <div style={styles.panel}>
          <div style={styles.panelTitle}>
            🤖 AI Assistant
          </div>

          <div style={styles.findingCard}>
            <div style={styles.findingTitle}>
              <span style={{color: '#ef4444'}}>●</span>
              Critical Finding
              <span style={{fontSize: '0.75rem', color: '#9ca3af'}}>92%</span>
            </div>
            <div style={styles.findingDescription}>
              Filling defect in R main pulmonary artery
            </div>
            <div style={styles.findingButtons}>
              <button style={{...styles.smallButton, ...styles.acceptButton}}>Accept</button>
              <button style={{...styles.smallButton, ...styles.reviewButton}}>Review</button>
            </div>
          </div>

          <div style={{...styles.findingCard, background: 'rgba(245, 158, 11, 0.1)', border: '1px solid #f59e0b'}}>
            <div style={styles.findingTitle}>
              <span style={{color: '#f59e0b'}}>●</span>
              Ground Glass
              <span style={{fontSize: '0.75rem', color: '#9ca3af'}}>78%</span>
            </div>
            <div style={styles.findingDescription}>
              RUL posterior segment
            </div>
            <div style={styles.findingButtons}>
              <button style={{...styles.smallButton, ...styles.acceptButton}}>Accept</button>
              <button style={{...styles.smallButton, ...styles.reviewButton}}>Review</button>
            </div>
          </div>

          <div style={{background: 'rgba(59, 130, 246, 0.1)', border: '1px solid #3b82f6', borderRadius: '6px', padding: '0.75rem', marginTop: '1rem'}}>
            <div style={{color: '#3b82f6', fontSize: '0.875rem', marginBottom: '0.25rem'}}>
              🎯 Suggested Protocol
            </div>
            <div style={{fontSize: '0.875rem'}}>PE Protocol recommended</div>
          </div>
        </div>

        {/* Main Viewer */}
        <div style={styles.viewer}>
          <div style={styles.viewerContent}>
            <div style={{fontSize: '4rem', marginBottom: '1rem'}}>🫁</div>
            <div style={{fontSize: '1.25rem', marginBottom: '0.5rem'}}>CT Pulmonary Angiogram</div>
            <div style={{fontSize: '0.875rem'}}>John Doe, 68M - Axial view</div>
            <div style={{fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.7}}>
              AI findings highlighted in red/yellow
            </div>
          </div>

          {/* Simulated AI Overlays */}
          <div style={{
            ...styles.finding,
            top: '20%',
            left: '25%',
            width: '60px',
            height: '40px'
          }}>
            <div style={{
              position: 'absolute',
              top: '-24px',
              left: '0',
              fontSize: '0.75rem',
              background: '#ef4444',
              color: 'white',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              PE (92%)
            </div>
          </div>

          <div style={{
            position: 'absolute',
            top: '50%',
            right: '20%',
            width: '70px',
            height: '50px',
            border: '2px solid #f59e0b',
            background: 'rgba(245, 158, 11, 0.2)',
            borderRadius: '4px'
          }}>
            <div style={{
              position: 'absolute',
              top: '-24px',
              left: '0',
              fontSize: '0.75rem',
              background: '#f59e0b',
              color: 'white',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              GGO (78%)
            </div>
          </div>

          {/* Voice Control */}
          <div style={{
            position: 'absolute',
            bottom: '1rem',
            right: '1rem',
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'pulse 2s infinite'
          }}>
            🎤
          </div>
        </div>

        {/* Report Panel */}
        <div style={styles.panel}>
          <div style={styles.panelTitle}>📝 Clinical Report</div>

          <textarea
            style={{
              width: '100%',
              height: '200px',
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              padding: '0.75rem',
              color: 'white',
              fontSize: '0.875rem',
              resize: 'none',
              fontFamily: 'monospace'
            }}
            placeholder="Voice dictation active... 🎤"
            defaultValue={`FINDINGS:
Filling defect in right main pulmonary artery extending to segmental branches, consistent with acute pulmonary embolism.

IMPRESSION:
1. Acute pulmonary embolism, right-sided
2. Consider anticoagulation
3. Clinical correlation recommended`}
          />

          <div style={{display: 'flex', gap: '0.5rem', marginTop: '0.75rem'}}>
            <button style={{...styles.smallButton, ...styles.acceptButton, flex: 1}}>
              Sign & Send
            </button>
            <button style={{...styles.smallButton, background: '#3b82f6', color: 'white', flex: 1}}>
              Call Clinician
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const PathologyInterface = () => (
    <div style={styles.interface}>
      <div style={styles.interfaceHeader}>
        <div>
          <div style={styles.interfaceTitle}>🔬 Digital Pathology Interface</div>
          <div style={{fontSize: '0.875rem', opacity: 0.7}}>WSI-2024-0892 - Breast biopsy (12.3 GB)</div>
        </div>
        <button
          style={{...styles.button, ...styles.greenButton, width: 'auto', padding: '0.5rem 1rem'}}
          onClick={() => setActiveDemo('landing')}
        >
          ← Back to Demo
        </button>
      </div>

      <div style={styles.interfaceContent}>
        {/* AI Cell Counting */}
        <div style={styles.panel}>
          <div style={styles.panelTitle}>
            🎯 AI Cell Analysis
          </div>

          <div style={{background: '#0f172a', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem'}}>
            <div style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>Total Cells Counted</div>
            <div style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6'}}>2,847,392</div>
            <div style={{fontSize: '0.75rem', opacity: 0.7}}>Processing complete</div>
          </div>

          <div style={{background: '#0f172a', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem'}}>
            <div style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>Ki-67 Index</div>
            <div style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981'}}>35.2%</div>
            <div style={{fontSize: '0.75rem', opacity: 0.7}}>High proliferation</div>
          </div>

          <div style={{background: '#0f172a', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem'}}>
            <div style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>Mitotic Count</div>
            <div style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b'}}>8.2/10 HPF</div>
            <div style={{fontSize: '0.75rem', opacity: 0.7}}>Grade 2 contribution</div>
          </div>

          <button style={{...styles.button, ...styles.blueButton}}>
            Generate Report
          </button>
        </div>

        {/* Main Slide Viewer */}
        <div style={styles.viewer}>
          <div style={styles.viewerContent}>
            <div style={{fontSize: '4rem', marginBottom: '1rem'}}>🔬</div>
            <div style={{fontSize: '1.25rem', marginBottom: '0.5rem'}}>Whole Slide Image</div>
            <div style={{fontSize: '0.875rem'}}>H&E Stain - 20x magnification</div>
            <div style={{fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.7}}>
              45,000 × 32,000 pixels (12.3 GB)
            </div>
          </div>

          {/* Simulated Tissue Regions */}
          <div style={{
            position: 'absolute',
            top: '15%',
            left: '15%',
            width: '80px',
            height: '60px',
            border: '2px solid #ef4444',
            background: 'rgba(239, 68, 68, 0.2)',
            borderRadius: '4px'
          }}>
            <div style={{
              position: 'absolute',
              top: '-24px',
              left: '0',
              fontSize: '0.75rem',
              background: '#ef4444',
              color: 'white',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              Tumor (94%)
            </div>
          </div>

          <div style={{
            position: 'absolute',
            bottom: '20%',
            right: '15%',
            width: '70px',
            height: '50px',
            border: '2px solid #10b981',
            background: 'rgba(16, 185, 129, 0.2)',
            borderRadius: '4px'
          }}>
            <div style={{
              position: 'absolute',
              top: '-24px',
              left: '0',
              fontSize: '0.75rem',
              background: '#10b981',
              color: 'white',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              Normal
            </div>
          </div>

          {/* Magnification Control */}
          <div style={{
            position: 'absolute',
            bottom: '1rem',
            left: '1rem',
            display: 'flex',
            gap: '0.5rem'
          }}>
            <button style={{...styles.smallButton, background: '#3b82f6', color: 'white'}}>4x</button>
            <button style={{...styles.smallButton, background: '#3b82f6', color: 'white'}}>10x</button>
            <button style={{...styles.smallButton, background: '#1e40af', color: 'white'}}>20x</button>
            <button style={{...styles.smallButton, background: '#6b7280', color: 'white'}}>40x</button>
          </div>
        </div>

        {/* Quantification Panel */}
        <div style={styles.panel}>
          <div style={styles.panelTitle}>📊 Quantification</div>

          <div style={{background: '#0f172a', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem'}}>
            <div style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>Nottingham Grade</div>
            <div style={{fontSize: '1.125rem', fontWeight: 'bold'}}>Grade 2</div>
            <div style={{fontSize: '0.75rem', opacity: 0.7, marginTop: '0.25rem'}}>
              Tubules: 3, Nuclear: 2, Mitotic: 2
            </div>
          </div>

          <div style={{background: '#0f172a', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem'}}>
            <div style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>ER/PR Status</div>
            <div style={{fontSize: '0.875rem'}}>ER: Positive (90%)</div>
            <div style={{fontSize: '0.875rem'}}>PR: Positive (75%)</div>
          </div>

          <div style={{background: '#0f172a', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem'}}>
            <div style={{fontSize: '0.875rem', marginBottom: '0.5rem'}}>HER2 Score</div>
            <div style={{fontSize: '1.125rem', fontWeight: 'bold'}}>2+</div>
            <div style={{fontSize: '0.75rem', opacity: 0.7}}>FISH recommended</div>
          </div>

          <button style={{...styles.button, ...styles.greenButton}}>
            Consensus Review
          </button>
        </div>
      </div>
    </div>
  );

  if (activeDemo === 'radiology') return <RadiologyInterface />;
  if (activeDemo === 'pathology') return <PathologyInterface />;
  return <LandingPage />;
};

export default WorkingMedicalDemo;