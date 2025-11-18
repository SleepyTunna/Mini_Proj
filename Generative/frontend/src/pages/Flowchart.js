import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { careerAPI } from '../services/api';
import '../styles/modern-theme.css';

const Flowchart = () => {
  const [flowchartData, setFlowchartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mermaidCode, setMermaidCode] = useState('');
  const mermaidRef = useRef(null);
  
  const navigate = useNavigate();
  const { currentSkills, currentExpertise } = useAppContext();

  // Load Mermaid.js dynamically
  useEffect(() => {
    const loadMermaid = async () => {
      if (typeof window !== 'undefined' && !window.mermaid) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
        script.onload = () => {
          window.mermaid.initialize({ 
            startOnLoad: true,
            theme: 'default',
            themeVariables: {
              primaryColor: '#FFFFFF',
              primaryBorderColor: '#000000',
              primaryTextColor: '#000000',
              lineColor: '#000000',
              secondaryColor: '#F5F5F5',
              tertiaryColor: '#FFFFFF'
            },
            securityLevel: 'loose'
          });
        };
        document.head.appendChild(script);
      }
    };
    loadMermaid();
  }, []);

  // Fetch flowchart data from Gemini API
  useEffect(() => {
    const fetchFlowchartData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!currentSkills || !currentExpertise) {
          throw new Error('Skills and expertise are required to generate a flowchart');
        }
        
        // Call backend API which uses Gemini
        const data = await careerAPI.analyzeCareer(currentSkills, currentExpertise);
        console.log('Received flowchart data:', data);
        
        if (!data || !data.roadmap) {
          throw new Error('Invalid response from server. Please try again.');
        }
        
        setFlowchartData(data);
        
        // Generate Mermaid flowchart code from roadmap data
        const mermaid = generateMermaidFlowchart(data.roadmap, currentSkills);
        setMermaidCode(mermaid);
        
      } catch (err) {
        console.error('Error fetching flowchart data:', err);
        if (err.message.includes('Network Error')) {
          setError('Unable to connect to the server. Please check your internet connection and try again.');
        } else if (err.message.includes('Server Error')) {
          setError('Server is currently unavailable. Please try again in a few minutes.');
        } else {
          setError(err.message || 'Failed to fetch flowchart data. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (currentSkills && currentExpertise) {
      fetchFlowchartData();
    } else {
      setError('Please provide your skills and expertise level on the home page to generate a personalized flowchart.');
      setLoading(false);
    }
  }, [currentSkills, currentExpertise]);

  // Render Mermaid diagram when code is ready
  useEffect(() => {
    if (mermaidCode && window.mermaid && mermaidRef.current) {
      const id = 'mermaid-' + Date.now();
      mermaidRef.current.id = id;
      
      window.mermaid.render(id, mermaidCode, (svgCode) => {
        mermaidRef.current.innerHTML = svgCode;
      });
    }
  }, [mermaidCode]);

  // Generate Mermaid class diagram code from roadmap
  const generateMermaidFlowchart = (roadmap, skills) => {
    if (!roadmap || roadmap.length === 0) {
      return 'classDiagram\n    class Start {\n        Start Your Journey\n    }\n    class End {\n        Career Success!\n    }\n    Start <|-- End';
    }

    let mermaid = 'classDiagram\n';
    mermaid += `    class Start {\n        🎯 Start: ${skills}\n    }\n`;
    
    roadmap.forEach((step, index) => {
      const stepId = `Step${index + 1}`;
      const stepTitle = step.title?.replace(/"/g, "'") || `Step ${index + 1}`;
      const stepDescription = step.description?.replace(/"/g, "'") || "";
      mermaid += `    class ${stepId} {
        ${stepTitle}
        ${stepDescription}
    }
`;
      
      if (index === 0) {
        mermaid += `    Start <|-- ${stepId}\n`;
      } else {
        mermaid += `    Step${index} <|-- ${stepId}\n`;
      }
    });
    
    mermaid += `    Step${roadmap.length} <|-- End\n`;
    
    return mermaid;
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="text-center">
          <div className="loader mx-auto mb-4"></div>
          <h1 className="heading-large mb-2">Generating Your Flowchart</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Creating a personalized learning path for {currentSkills || 'your selected domain'}...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-20" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="heading-large mb-4">Error Loading Flowchart</h1>
            <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>{error}</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="btn-modern"
              >
                <i className="fas fa-sync mr-2"></i>
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="heading-large mb-2">Your Learning Journey</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Career path for <span className="font-semibold" style={{ color: 'var(--accent-color)' }}>{currentSkills || 'your selected domain'}</span>
          </p>
        </div>

        {flowchartData && (
          <div className="mb-8">
            {/* Mermaid Flowchart */}
            <div className="card-modern mb-8">
              <h2 className="heading-medium mb-6 text-center">Learning Path Flowchart</h2>
              <div 
                ref={mermaidRef}
                className="mermaid-container"
                style={{ 
                  minHeight: '400px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: '12px',
                  padding: '2rem'
                }}
              >
                {!mermaidCode && (
                  <p style={{ color: 'var(--text-secondary)' }}>Generating flowchart...</p>
                )}
              </div>
            </div>
            
            {/* Detailed Steps */}
            <div className="card-modern mb-8">
              <h2 className="heading-medium mb-6 text-center">Detailed Learning Steps</h2>
              <div className="space-y-4">
                {(flowchartData.roadmap || []).map((step, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border-l-4"
                    style={{
                      backgroundColor: 'var(--bg-tertiary)',
                      borderColor: 'var(--accent-color)',
                      borderLeftWidth: '4px'
                    }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="heading-medium" style={{ color: 'var(--text-primary)' }}>
                        {index + 1}. {step.title}
                      </h3>
                      {step.duration && (
                        <span 
                          className="text-xs px-2 py-1 rounded"
                          style={{ 
                            backgroundColor: 'var(--bg-secondary)',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {step.duration}
                        </span>
                      )}
                    </div>
                    <p className="mb-3" style={{ color: 'var(--text-secondary)' }}>
                      {step.description}
                    </p>
                    
                    {step.resources && step.resources.length > 0 && (
                      <div className="mt-3">
                        <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                          Resources:
                        </h4>
                        <ul className="space-y-1">
                          {step.resources.map((resource, resIndex) => (
                            <li key={resIndex} className="flex items-start text-sm" style={{ color: 'var(--text-secondary)' }}>
                              <i className="fas fa-circle text-xs mt-1 mr-2" style={{ color: 'var(--accent-color)' }}></i>
                              <span>{resource}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Certifications */}
            {flowchartData.certifications && flowchartData.certifications.length > 0 && (
              <div className="card-modern">
                <h2 className="heading-medium mb-4">Recommended Certifications</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {flowchartData.certifications.map((cert, index) => (
                    <div 
                      key={index} 
                      className="p-4 rounded-lg border"
                      style={{
                        borderColor: 'var(--border-color)',
                        backgroundColor: 'var(--bg-card)'
                      }}
                    >
                      <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{cert.name}</h3>
                      <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>{cert.provider}</p>
                      <p className="text-xs mb-3" style={{ color: 'var(--text-tertiary)' }}>{cert.description}</p>
                      <div className="flex justify-between items-center mb-3">
                        <span 
                          className="text-xs px-2 py-1 rounded"
                          style={{ 
                            backgroundColor: 'var(--bg-secondary)',
                            color: 'var(--accent-color)'
                          }}
                        >
                          {cert.difficulty}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{cert.duration}</span>
                      </div>
                      <button 
                        onClick={() => window.open(cert.url, '_blank')}
                        className="btn-modern w-full text-center"
                      >
                        View Certification
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Flowchart;
