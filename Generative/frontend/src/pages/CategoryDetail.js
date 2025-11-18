import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import '../styles/modern-theme.css';

const CategoryDetail = () => {
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const { setCurrentSkills, setCurrentExpertise } = useAppContext();

  // Career path categories with their fields
  const categoryData = {
    engineering: {
      name: 'Engineering',
      icon: '⚙️',
      description: 'Build amazing things and solve complex problems',
      fields: [
        'Software Engineering', 'Mechanical Engineering', 'Electrical Engineering',
        'Civil Engineering', 'Chemical Engineering', 'Aerospace Engineering',
        'Biomedical Engineering', 'Environmental Engineering', 'Industrial Engineering',
        'Materials Engineering', 'Nuclear Engineering', 'Petroleum Engineering'
      ]
    },
    medical: {
      name: 'Medical',
      icon: '⚕️',
      description: 'Heal and help people with your medical expertise',
      fields: [
        'General Medicine', 'Surgery', 'Pediatrics', 'Psychiatry', 'Dermatology',
        'Cardiology', 'Neurology', 'Orthopedics', 'Ophthalmology', 'Gynecology',
        'Radiology', 'Anesthesiology'
      ]
    },
    commerce: {
      name: 'Commerce, Business & Management',
      icon: '💼',
      description: 'Master the world of business and finance',
      fields: [
        'Business Administration', 'Finance', 'Marketing', 'Human Resources',
        'Operations Management', 'Entrepreneurship', 'Economics', 'Accounting',
        'Supply Chain Management', 'International Business', 'Business Analytics',
        'Strategic Management'
      ]
    },
    design: {
      name: 'Design, Creative & Applied Arts',
      icon: '🎨',
      description: 'Create beautiful and functional designs',
      fields: [
        'Graphic Design', 'Industrial Design', 'Fashion Design', 'Interior Design',
        'Animation', 'Photography', 'Film & Video Production', 'Architecture',
        'Digital Media Arts', 'Game Design', 'UI/UX Design', 'Creative Writing'
      ]
    },
    law: {
      name: 'Law & Public Service',
      icon: '⚖️',
      description: 'Serve justice and public service',
      fields: [
        'Law', 'Public Administration', 'Political Science', 'International Relations',
        'Criminal Justice', 'Social Work', 'Public Policy', 'Diplomacy',
        'Non-Profit Management', 'Urban Planning', 'Public Health', 'Emergency Management'
      ]
    },
    science: {
      name: 'Core Sciences & Research',
      icon: '🔬',
      description: 'Explore the wonders of science and research',
      fields: [
        'Physics', 'Chemistry', 'Biology', 'Mathematics', 'Statistics', 'Geology',
        'Astronomy', 'Environmental Science', 'Biotechnology', 'Materials Science',
        'Nanotechnology', 'Marine Science'
      ]
    },
    emerging: {
      name: 'Emerging & Interdisciplinary Fields',
      icon: '🚀',
      description: 'Dive into cutting-edge interdisciplinary fields',
      fields: [
        'Artificial Intelligence', 'Data Science', 'Cybersecurity', 'Renewable Energy',
        'Biotechnology', 'Neuroscience', 'Robotics', 'Blockchain Technology',
        'Quantum Computing', 'Bioinformatics', 'Computational Biology', 'Digital Humanities'
      ]
    }
  };

  const category = categoryData[categoryId];

  const handleFieldSelect = (field) => {
    // Set the selected field as the current skill
    setCurrentSkills(field);
    setCurrentExpertise('Beginner');
    
    // Navigate to roadmap
    setTimeout(() => {
      navigate('/roadmap');
    }, 100);
  };

  if (!category) {
    return (
      <div className="min-h-screen pt-20" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="heading-large mb-4">Category Not Found</h1>
            <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
              The requested career category could not be found.
            </p>
            <button
              onClick={() => navigate('/career-path')}
              className="btn-modern"
            >
              Browse All Career Paths
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/career-path')}
            className="btn-modern-secondary mb-4"
          >
            ← Back to Career Paths
          </button>
          <div className="text-center">
            <div className="text-6xl mb-4">{category.icon}</div>
            <h1 className="heading-large mb-4">{category.name}</h1>
            <p className="max-w-2xl mx-auto text-xl" style={{ color: 'var(--text-secondary)' }}>
              {category.description}
            </p>
          </div>
        </div>

        <div className="card-modern mb-8">
          <h2 className="heading-medium mb-6 text-center">Select a Specialization</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.fields.map((field, index) => (
              <div
                key={index}
                onClick={() => handleFieldSelect(field)}
                className="card-modern cursor-pointer hover:scale-105 transition-transform duration-300"
                style={{ transitionDelay: `${index * 0.1}s` }}
              >
                <h3 className="heading-medium mb-3">{field}</h3>
                <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                  Explore career opportunities in {field}
                </p>
                <div className="font-semibold" style={{ color: 'var(--accent-color)' }}>
                  Select → 
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/career-path')}
            className="btn-modern-secondary"
          >
            Browse Other Career Paths
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryDetail;