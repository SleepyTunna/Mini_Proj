import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import '../styles/modern-theme.css';

const CareerPath = () => {
  const navigate = useNavigate();
  const { currentSkills } = useAppContext();

  // All career path categories
  const categories = [
    { id: 'engineering', name: 'Engineering', icon: '⚙️', description: 'Build amazing things and solve complex problems' },
    { id: 'medical', name: 'Medical', icon: '⚕️', description: 'Heal and help people with your medical expertise' },
    { id: 'commerce', name: 'Commerce, Business & Management', icon: '💼', description: 'Master the world of business and finance' },
    { id: 'design', name: 'Design, Creative & Applied Arts', icon: '🎨', description: 'Create beautiful and functional designs' },
    { id: 'law', name: 'Law & Public Service', icon: '⚖️', description: 'Serve justice and public service' },
    { id: 'science', name: 'Core Sciences & Research', icon: '🔬', description: 'Explore the wonders of science and research' },
    { id: 'emerging', name: 'Emerging & Interdisciplinary Fields', icon: '🚀', description: 'Dive into cutting-edge interdisciplinary fields' }
  ];

  return (
    <div className="min-h-screen pt-20" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="heading-large mb-4">Career Paths</h1>
          <p className="max-w-2xl mx-auto text-xl" style={{ color: 'var(--text-secondary)' }}>
            Explore structured learning paths across all career domains. 
            Start by selecting your field of interest.
          </p>
        </div>

        {currentSkills ? (
          <div className="card-modern mb-8 text-center max-w-2xl mx-auto">
            <div className="text-5xl mb-4">🎓</div>
            <h2 className="heading-medium mb-4">Personalized Career Roadmap</h2>
            <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
              You have selected <span className="font-semibold" style={{ color: 'var(--accent-color)' }}>{currentSkills}</span> as your domain.
            </p>
            <button
              onClick={() => navigate('/roadmap')}
              className="btn-modern"
            >
              View Your Roadmap
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {categories.map((category, index) => (
                <div
                  key={category.id}
                  onClick={() => navigate(`/category/${category.id}`)}
                  className="card-modern cursor-pointer hover:scale-105 transition-transform duration-300"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  <div className="text-6xl mb-4">{category.icon}</div>
                  <h3 className="heading-medium mb-3">{category.name}</h3>
                  <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                    {category.description}
                  </p>
                  <div className="font-semibold" style={{ color: 'var(--accent-color)' }}>
                    Explore → 
                  </div>
                </div>
              ))}
            </div>
            
            <div className="card-modern text-center max-w-2xl mx-auto">
              <div className="text-5xl mb-4">🎯</div>
              <h2 className="heading-medium mb-4">Get Started</h2>
              <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
                Select a career category above to explore all available career paths and get a personalized learning roadmap.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CareerPath;
