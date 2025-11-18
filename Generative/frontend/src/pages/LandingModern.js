// Modern Landing Page with Scroll Animations and Interactive Effects
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import AnimatedBackground from '../components/AnimatedBackground';
import '../styles/modern-theme.css';

const LandingModern = () => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedField, setSelectedField] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [domains, setDomains] = useState([]);
  const [loadingDomains, setLoadingDomains] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const { setAnalysisResult, setCurrentSkills, setCurrentExpertise } = useAppContext();

  // Track mouse for parallax effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Initialize scroll animations
  useEffect(() => {
    import('../utils/scrollAnimations').then(module => {
      module.initAllScrollAnimations();
    });
    import('../utils/interactiveEffects').then(module => {
      module.initAllInteractiveEffects();
    });
  }, []);

  // Categories with enhanced data
  const categories = [
    { id: 'engineering', name: 'Engineering', icon: '⚙️', color: 'from-blue-500 to-cyan-500', description: 'Build amazing things and solve complex problems' },
    { id: 'medical', name: 'Medical', icon: '⚕️', color: 'from-red-500 to-pink-500', description: 'Heal and help people with your medical expertise' },
    { id: 'commerce', name: 'Commerce, Business & Management', icon: '💼', color: 'from-green-500 to-emerald-500', description: 'Master the world of business and finance' },
    { id: 'design', name: 'Design, Creative & Applied Arts', icon: '🎨', color: 'from-purple-500 to-pink-500', description: 'Create beautiful and functional designs' },
    { id: 'law', name: 'Law & Public Service', icon: '⚖️', color: 'from-indigo-500 to-blue-500', description: 'Serve justice and public service' },
    { id: 'science', name: 'Core Sciences & Research', icon: '🔬', color: 'from-yellow-500 to-orange-500', description: 'Explore the wonders of science and research' },
    { id: 'emerging', name: 'Emerging & Interdisciplinary Fields', icon: '🚀', color: 'from-violet-500 to-purple-500', description: 'Dive into cutting-edge interdisciplinary fields' }
  ];

  // Engineering fields
  const engineeringFields = [
    'Software Engineering', 'Mechanical Engineering', 'Electrical Engineering',
    'Civil Engineering', 'Chemical Engineering', 'Aerospace Engineering',
    'Biomedical Engineering', 'Environmental Engineering', 'Industrial Engineering',
    'Materials Engineering', 'Nuclear Engineering', 'Petroleum Engineering'
  ];

  // Medical fields
  const medicalFields = [
    'General Medicine', 'Surgery', 'Pediatrics', 'Psychiatry', 'Dermatology',
    'Cardiology', 'Neurology', 'Orthopedics', 'Ophthalmology', 'Gynecology',
    'Radiology', 'Anesthesiology'
  ];

  // Commerce fields
  const commerceFields = [
    'Business Administration', 'Finance', 'Marketing', 'Human Resources',
    'Operations Management', 'Entrepreneurship', 'Economics', 'Accounting',
    'Supply Chain Management', 'International Business', 'Business Analytics',
    'Strategic Management'
  ];

  // Design fields
  const designFields = [
    'Graphic Design', 'Industrial Design', 'Fashion Design', 'Interior Design',
    'Animation', 'Photography', 'Film & Video Production', 'Architecture',
    'Digital Media Arts', 'Game Design', 'UI/UX Design', 'Creative Writing'
  ];

  // Law fields
  const lawFields = [
    'Law', 'Public Administration', 'Political Science', 'International Relations',
    'Criminal Justice', 'Social Work', 'Public Policy', 'Diplomacy',
    'Non-Profit Management', 'Urban Planning', 'Public Health', 'Emergency Management'
  ];

  // Science fields
  const scienceFields = [
    'Physics', 'Chemistry', 'Biology', 'Mathematics', 'Statistics', 'Geology',
    'Astronomy', 'Environmental Science', 'Biotechnology', 'Materials Science',
    'Nanotechnology', 'Marine Science'
  ];

  // Emerging fields
  const emergingFields = [
    'Artificial Intelligence', 'Data Science', 'Cybersecurity', 'Renewable Energy',
    'Biotechnology', 'Neuroscience', 'Robotics', 'Blockchain Technology',
    'Quantum Computing', 'Bioinformatics', 'Computational Biology', 'Digital Humanities'
  ];

  // Domain mappings - comprehensive domain lists for each field
  const engineeringDomains = {
    'Software Engineering': ['Web Development', 'Mobile Development', 'Data Science', 'Artificial Intelligence', 'Cybersecurity', 'DevOps', 'Game Development', 'Cloud Computing', 'Blockchain', 'IoT Development'],
    'Mechanical Engineering': ['Thermodynamics', 'Fluid Mechanics', 'Robotics', 'Automotive', 'Aerospace', 'Manufacturing', 'HVAC', 'CAD Design', 'Automation', 'Energy Systems'],
    'Electrical Engineering': ['Power Systems', 'Electronics', 'Control Systems', 'Signal Processing', 'Telecommunications', 'Embedded Systems', 'Renewable Energy', 'VLSI Design', 'Instrumentation', 'Smart Grids'],
    'Civil Engineering': ['Structural Engineering', 'Geotechnical Engineering', 'Transportation', 'Water Resources', 'Construction Management', 'Environmental Engineering', 'Urban Planning', 'Coastal Engineering', 'Earthquake Engineering', 'Surveying'],
    'Chemical Engineering': ['Process Design', 'Reaction Engineering', 'Separation Processes', 'Process Control', 'Biochemical Engineering', 'Petroleum Engineering', 'Materials Science', 'Pharmaceutical Engineering', 'Food Processing', 'Environmental Chemistry'],
    'Aerospace Engineering': ['Aerodynamics', 'Propulsion', 'Structural Analysis', 'Flight Mechanics', 'Avionics', 'Space Systems', 'Composite Materials', 'Aircraft Design', 'Missile Technology', 'Satellite Systems'],
    'Biomedical Engineering': ['Medical Devices', 'Biomaterials', 'Biomechanics', 'Medical Imaging', 'Rehabilitation Engineering', 'Tissue Engineering', 'Biomedical Signal Processing', 'Prosthetics', 'Biomedical Instrumentation', 'Clinical Engineering'],
    'Environmental Engineering': ['Water Treatment', 'Air Pollution Control', 'Waste Management', 'Environmental Impact Assessment', 'Sustainable Design', 'Climate Change', 'Renewable Energy Systems', 'Soil Remediation', 'Environmental Monitoring', 'Green Building'],
    'Industrial Engineering': ['Operations Research', 'Supply Chain Management', 'Quality Control', 'Lean Manufacturing', 'Human Factors', 'Production Planning', 'Facilities Design', 'Work Systems', 'Simulation', 'Decision Analysis'],
    'Materials Engineering': ['Metallurgy', 'Ceramics', 'Polymers', 'Nanomaterials', 'Composite Materials', 'Electronic Materials', 'Biomaterials', 'Corrosion', 'Materials Characterization', 'Sustainable Materials'],
    'Nuclear Engineering': ['Nuclear Reactor Design', 'Radiation Protection', 'Nuclear Fuel Cycle', 'Nuclear Safety', 'Medical Physics', 'Nuclear Waste Management', 'Plasma Physics', 'Nuclear Instrumentation', 'Isotope Applications', 'Fusion Technology'],
    'Petroleum Engineering': ['Reservoir Engineering', 'Drilling Engineering', 'Production Engineering', 'Petrophysics', 'Enhanced Oil Recovery', 'Natural Gas Engineering', 'Offshore Engineering', 'Well Logging', 'Hydraulic Fracturing', 'Petroleum Geology']
  };

  const medicalDomains = {
    'General Medicine': ['Internal Medicine', 'Family Medicine', 'Preventive Medicine', 'Emergency Medicine', 'Geriatrics', 'Sports Medicine', 'Occupational Medicine', 'Travel Medicine', 'Palliative Care', 'Integrative Medicine'],
    'Surgery': ['General Surgery', 'Cardiothoracic Surgery', 'Neurosurgery', 'Orthopedic Surgery', 'Plastic Surgery', 'Vascular Surgery', 'Pediatric Surgery', 'Transplant Surgery', 'Minimally Invasive Surgery', 'Robotic Surgery'],
    'Pediatrics': ['Neonatology', 'Pediatric Cardiology', 'Pediatric Neurology', 'Pediatric Endocrinology', 'Pediatric Gastroenterology', 'Pediatric Hematology', 'Pediatric Oncology', 'Pediatric Pulmonology', 'Pediatric Nephrology', 'Developmental Pediatrics'],
    'Psychiatry': ['General Psychiatry', 'Child Psychiatry', 'Addiction Psychiatry', 'Forensic Psychiatry', 'Geriatric Psychiatry', 'Consultation Psychiatry', 'Psychosomatic Medicine', 'Emergency Psychiatry', 'Community Psychiatry', 'Military Psychiatry'],
    'Dermatology': ['Medical Dermatology', 'Surgical Dermatology', 'Cosmetic Dermatology', 'Dermatopathology', 'Pediatric Dermatology', 'Dermatologic Surgery', 'Mohs Surgery', 'Teledermatology', 'Dermatoepidemiology', 'Immunodermatology'],
    'Cardiology': ['Interventional Cardiology', 'Electrophysiology', 'Heart Failure', 'Preventive Cardiology', 'Pediatric Cardiology', 'Nuclear Cardiology', 'Echocardiography', 'Cardiac MRI', 'Congenital Heart Disease', 'Cardiac Rehabilitation'],
    'Neurology': ['Stroke Medicine', 'Epilepsy', 'Movement Disorders', 'Neuromuscular Disorders', 'Multiple Sclerosis', 'Headache Medicine', 'Sleep Medicine', 'Neurocritical Care', 'Behavioral Neurology', 'Autonomic Disorders'],
    'Orthopedics': ['Joint Replacement', 'Sports Medicine', 'Spine Surgery', 'Trauma Surgery', 'Pediatric Orthopedics', 'Hand Surgery', 'Foot and Ankle', 'Oncology Orthopedics', 'Reconstructive Surgery', 'Musculoskeletal Oncology'],
    'Ophthalmology': ['Cataract Surgery', 'Glaucoma', 'Retina', 'Cornea', 'Pediatric Ophthalmology', 'Oculoplastics', 'Neuro-Ophthalmology', 'Uveitis', 'Refractive Surgery', 'Ocular Oncology'],
    'Gynecology': ['Gynecologic Oncology', 'Reproductive Endocrinology', 'Urogynecology', 'Maternal-Fetal Medicine', 'Family Planning', 'Minimally Invasive Surgery', 'Adolescent Gynecology', 'Menopause', 'Gynecologic Pathology', 'Reproductive Genetics'],
    'Radiology': ['Diagnostic Radiology', 'Interventional Radiology', 'Nuclear Medicine', 'Neuroradiology', 'Musculoskeletal Radiology', 'Cardiothoracic Radiology', 'Pediatric Radiology', 'Breast Imaging', 'Emergency Radiology', 'Abdominal Radiology'],
    'Anesthesiology': ['General Anesthesia', 'Regional Anesthesia', 'Pain Management', 'Critical Care Medicine', 'Obstetric Anesthesia', 'Pediatric Anesthesia', 'Cardiac Anesthesia', 'Neurosurgical Anesthesia', 'Ambulatory Anesthesia', 'Transplant Anesthesia']
  };

  const commerceDomains = {
    'Business Administration': ['Strategic Planning', 'Organizational Behavior', 'Business Ethics', 'Project Management', 'Leadership Development', 'Change Management', 'Business Process Improvement', 'Corporate Governance', 'Risk Management', 'Business Innovation'],
    'Finance': ['Corporate Finance', 'Investment Banking', 'Financial Planning', 'Risk Management', 'Financial Analysis', 'Portfolio Management', 'Derivatives', 'Financial Modeling', 'International Finance', 'Behavioral Finance'],
    'Marketing': ['Digital Marketing', 'Brand Management', 'Market Research', 'Consumer Behavior', 'Social Media Marketing', 'Content Marketing', 'Product Marketing', 'Marketing Analytics', 'Customer Relationship Management', 'Global Marketing'],
    'Human Resources': ['Talent Acquisition', 'Employee Relations', 'Performance Management', 'Compensation & Benefits', 'Training & Development', 'HR Analytics', 'Organizational Development', 'Labor Relations', 'Diversity & Inclusion', 'HR Technology'],
    'Operations Management': ['Supply Chain Optimization', 'Quality Management', 'Process Improvement', 'Inventory Management', 'Logistics Management', 'Lean Manufacturing', 'Six Sigma', 'Production Planning', 'Facility Management', 'Operations Analytics'],
    'Entrepreneurship': ['Startup Development', 'Venture Capital', 'Business Model Innovation', 'Product Development', 'Market Validation', 'Pitch Development', 'Business Incubation', 'Franchise Development', 'Social Entrepreneurship', 'Innovation Management'],
    'Economics': ['Microeconomics', 'Macroeconomics', 'Econometrics', 'Development Economics', 'Behavioral Economics', 'International Economics', 'Labor Economics', 'Environmental Economics', 'Health Economics', 'Financial Economics'],
    'Accounting': ['Financial Accounting', 'Managerial Accounting', 'Taxation', 'Auditing', 'Cost Accounting', 'Forensic Accounting', 'Government Accounting', 'International Accounting', 'Accounting Information Systems', 'Ethics in Accounting'],
    'Supply Chain Management': ['Procurement Management', 'Distribution Management', 'Warehouse Management', 'Transportation Management', 'Demand Planning', 'Supplier Relationship Management', 'Supply Chain Analytics', 'Global Supply Chain', 'Supply Chain Risk Management', 'Sustainable Supply Chain'],
    'International Business': ['Global Strategy', 'Cross-Cultural Management', 'International Trade', 'Foreign Exchange Management', 'Global Marketing', 'International Finance', 'Export-Import Management', 'Global Operations', 'International Business Law', 'Multinational Corporation Management'],
    'Business Analytics': ['Data Visualization', 'Predictive Analytics', 'Statistical Analysis', 'Business Intelligence', 'Data Mining', 'Machine Learning for Business', 'Customer Analytics', 'Financial Analytics', 'Operations Analytics', 'Marketing Analytics'],
    'Strategic Management': ['Corporate Strategy', 'Competitive Analysis', 'Strategic Planning', 'Business Model Innovation', 'Mergers & Acquisitions', 'Strategic Alliances', 'Innovation Strategy', 'Digital Transformation Strategy', 'Sustainability Strategy', 'Global Strategy']
  };

  const designDomains = {
    'Graphic Design': ['Typography', 'Branding & Identity', 'Print Design', 'Digital Design', 'Illustration', 'Packaging Design', 'Editorial Design', 'Motion Graphics', 'Infographic Design', 'Visual Communication'],
    'Industrial Design': ['Product Design', 'User Experience Design', 'Ergonomics', 'Materials & Manufacturing', 'Prototyping', 'Design Research', 'Sustainable Design', 'Furniture Design', 'Automotive Design', 'Consumer Electronics Design'],
    'Fashion Design': ['Textile Design', 'Garment Construction', 'Fashion Illustration', 'Pattern Making', 'Fashion Marketing', 'Sustainable Fashion', 'Haute Couture', 'Ready-to-Wear', 'Fashion Merchandising', 'Fashion Technology'],
    'Interior Design': ['Space Planning', 'Color Theory', 'Lighting Design', 'Furniture Design', 'Sustainable Interior Design', 'Commercial Interior Design', 'Residential Interior Design', 'Kitchen & Bath Design', 'Hospitality Design', 'Healthcare Interior Design'],
    'Animation': ['2D Animation', '3D Animation', 'Character Design', 'Storyboarding', 'Visual Effects', 'Motion Graphics', 'Stop Motion', 'Game Animation', 'CGI Animation', 'Animation Production Pipeline'],
    'Photography': ['Portrait Photography', 'Landscape Photography', 'Fashion Photography', 'Photojournalism', 'Commercial Photography', 'Fine Art Photography', 'Digital Photography', 'Studio Photography', 'Wedding Photography', 'Architectural Photography'],
    'Film & Video Production': ['Cinematography', 'Screenwriting', 'Directing', 'Editing', 'Sound Design', 'Documentary Production', 'Commercial Production', 'Post-Production', 'Visual Effects', 'Film Distribution'],
    'Architecture': ['Architectural Design', 'Urban Planning', 'Sustainable Architecture', 'Building Information Modeling', 'Construction Documentation', 'Historic Preservation', 'Landscape Architecture', 'Interior Architecture', 'Parametric Design', 'Smart Building Design'],
    'Digital Media Arts': ['Interactive Media', 'Web Design', 'Digital Illustration', 'Multimedia Production', 'Virtual Reality', 'Augmented Reality', 'Game Design', 'Digital Storytelling', 'Social Media Content', 'Mobile Media Design'],
    'Game Design': ['Game Mechanics', 'Level Design', 'Character Design', 'Narrative Design', 'Game Programming', 'User Experience in Games', 'Mobile Game Design', 'Serious Games', 'Game Testing', 'Game Production Management'],
    'UI/UX Design': ['User Research', 'Information Architecture', 'Wireframing', 'Prototyping', 'User Testing', 'Interaction Design', 'Visual Design', 'Accessibility Design', 'Service Design', 'Design Systems'],
    'Creative Writing': ['Fiction Writing', 'Poetry', 'Screenwriting', 'Technical Writing', 'Copywriting', 'Content Writing', 'Journalism', 'Scriptwriting', 'Playwriting', 'Narrative Design']
  };

  const lawDomains = {
    'Law': ['Constitutional Law', 'Corporate Law', 'Criminal Law', 'Civil Law', 'Contract Law', 'Property Law', 'Family Law', 'International Law', 'Environmental Law', 'Intellectual Property Law'],
    'Public Administration': ['Public Policy Analysis', 'Administrative Law', 'Budgeting & Finance', 'Human Resource Management', 'Public Sector Ethics', 'Local Government Management', 'Public Program Evaluation', 'Intergovernmental Relations', 'Public Financial Management', 'Strategic Planning in Public Sector'],
    'Political Science': ['Comparative Politics', 'International Relations', 'Political Theory', 'American Politics', 'Public Policy', 'Political Economy', 'Electoral Systems', 'Political Behavior', 'Legislative Processes', 'Judicial Politics'],
    'International Relations': ['Diplomacy', 'International Security', 'Global Governance', 'International Political Economy', 'Conflict Resolution', 'International Organizations', 'Foreign Policy Analysis', 'Global Environmental Politics', 'Human Rights', 'International Development'],
    'Criminal Justice': ['Criminology', 'Law Enforcement', 'Corrections', 'Juvenile Justice', 'Criminal Investigation', 'Forensic Science', 'Victim Services', 'Crime Prevention', 'Criminal Law & Procedure', 'Cyber Crime'],
    'Social Work': ['Clinical Social Work', 'Child Welfare', 'Mental Health', 'Substance Abuse', 'Gerontology', 'Medical Social Work', 'School Social Work', 'Community Organizing', 'Policy Practice', 'Trauma-Informed Care'],
    'Public Policy': ['Policy Analysis', 'Program Evaluation', 'Policy Implementation', 'Regulatory Policy', 'Social Policy', 'Economic Policy', 'Health Policy', 'Education Policy', 'Environmental Policy', 'Urban Policy'],
    'Diplomacy': ['International Negotiation', 'Cultural Diplomacy', 'Economic Diplomacy', 'Public Diplomacy', 'Diplomatic History', 'Consular Affairs', 'Trade Diplomacy', 'Multilateral Diplomacy', 'Diplomatic Protocol', 'Conflict Diplomacy'],
    'Non-Profit Management': ['Fundraising & Development', 'Grant Writing', 'Board Governance', 'Volunteer Management', 'Program Management', 'Non-Profit Marketing', 'Financial Management', 'Strategic Planning', 'Advocacy & Lobbying', 'Social Entrepreneurship'],
    'Urban Planning': ['Land Use Planning', 'Transportation Planning', 'Housing Policy', 'Environmental Planning', 'Urban Design', 'Regional Planning', 'Community Development', 'Planning Law', 'GIS & Spatial Analysis', 'Sustainable Urban Development'],
    'Public Health': ['Epidemiology', 'Biostatistics', 'Health Policy', 'Environmental Health', 'Global Health', 'Health Promotion', 'Health Informatics', 'Occupational Health', 'Maternal & Child Health', 'Health Services Management'],
    'Emergency Management': ['Disaster Preparedness', 'Emergency Response', 'Disaster Recovery', 'Risk Assessment', 'Business Continuity', 'Crisis Management', 'Emergency Communications', 'Hazard Mitigation', 'Floodplain Management', 'Terrorism & Security']
  };

  const scienceDomains = {
    'Physics': ['Classical Mechanics', 'Electromagnetism', 'Quantum Mechanics', 'Thermodynamics', 'Optics', 'Nuclear Physics', 'Particle Physics', 'Astrophysics', 'Condensed Matter Physics', 'Biophysics'],
    'Chemistry': ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Analytical Chemistry', 'Biochemistry', 'Environmental Chemistry', 'Medicinal Chemistry', 'Materials Chemistry', 'Computational Chemistry', 'Green Chemistry'],
    'Biology': ['Molecular Biology', 'Cell Biology', 'Genetics', 'Evolution', 'Ecology', 'Microbiology', 'Immunology', 'Neuroscience', 'Developmental Biology', 'Bioinformatics'],
    'Mathematics': ['Calculus', 'Linear Algebra', 'Abstract Algebra', 'Real Analysis', 'Complex Analysis', 'Differential Equations', 'Topology', 'Number Theory', 'Probability Theory', 'Mathematical Logic'],
    'Statistics': ['Descriptive Statistics', 'Inferential Statistics', 'Regression Analysis', 'Time Series Analysis', 'Bayesian Statistics', 'Multivariate Analysis', 'Statistical Computing', 'Experimental Design', 'Survey Sampling', 'Statistical Learning'],
    'Geology': ['Mineralogy', 'Petrology', 'Structural Geology', 'Sedimentology', 'Paleontology', 'Geochemistry', 'Geophysics', 'Hydrogeology', 'Environmental Geology', 'Planetary Geology'],
    'Astronomy': ['Stellar Astronomy', 'Galactic Astronomy', 'Cosmology', 'Planetary Science', 'Astrophysics', 'Observational Astronomy', 'Radio Astronomy', 'Solar Physics', 'Exoplanet Science', 'Astrobiology'],
    'Environmental Science': ['Ecology', 'Environmental Chemistry', 'Climate Science', 'Conservation Biology', 'Environmental Policy', 'Sustainability Science', 'Remote Sensing', 'Environmental Monitoring', 'Pollution Control', 'Renewable Energy'],
    'Biotechnology': ['Genetic Engineering', 'Bioprocessing', 'Pharmaceutical Biotechnology', 'Agricultural Biotechnology', 'Industrial Biotechnology', 'Bioinformatics', 'Proteomics', 'Genomics', 'Tissue Engineering', 'Synthetic Biology'],
    'Materials Science': ['Metallurgy', 'Ceramics', 'Polymers', 'Nanomaterials', 'Composite Materials', 'Electronic Materials', 'Biomaterials', 'Corrosion', 'Materials Characterization', 'Sustainable Materials'],
    'Nanotechnology': ['Nanomaterials', 'Nanoelectronics', 'Nanomedicine', 'Molecular Nanotechnology', 'Nanosensors', 'Nanochemistry', 'Nanophysics', 'Nanofabrication', 'Nanorobotics', 'Environmental Nanotechnology'],
    'Marine Science': ['Oceanography', 'Marine Biology', 'Marine Chemistry', 'Marine Geology', 'Marine Ecology', 'Fisheries Science', 'Marine Conservation', 'Coastal Management', 'Marine Policy', 'Underwater Technology']
  };

  const emergingDomains = {
    'Artificial Intelligence': ['Machine Learning', 'Deep Learning', 'Natural Language Processing', 'Computer Vision', 'Reinforcement Learning', 'AI Ethics', 'Robotics & AI', 'Expert Systems', 'Neural Networks', 'AI in Healthcare'],
    'Data Science': ['Big Data Analytics', 'Data Mining', 'Predictive Analytics', 'Data Visualization', 'Statistical Modeling', 'Data Engineering', 'Business Intelligence', 'Data Warehousing', 'Cloud Computing for Data', 'Real-time Data Processing'],
    'Cybersecurity': ['Network Security', 'Information Security', 'Ethical Hacking', 'Digital Forensics', 'Cryptography', 'Cloud Security', 'Mobile Security', 'IoT Security', 'Risk Management', 'Security Architecture'],
    'Renewable Energy': ['Solar Energy', 'Wind Energy', 'Hydroelectric Power', 'Geothermal Energy', 'Bioenergy', 'Energy Storage', 'Smart Grids', 'Energy Efficiency', 'Green Building Technologies', 'Sustainable Energy Policy'],
    'Biotechnology': ['Genetic Engineering', 'Biopharmaceuticals', 'Agricultural Biotech', 'Industrial Biotech', 'Synthetic Biology', 'CRISPR Technology', 'Stem Cell Technology', 'Bioprocessing', 'Bioinformatics', 'Personalized Medicine'],
    'Neuroscience': ['Cognitive Neuroscience', 'Computational Neuroscience', 'Molecular Neuroscience', 'Behavioral Neuroscience', 'Clinical Neuroscience', 'Developmental Neuroscience', 'Social Neuroscience', 'Neuroimaging', 'Neuroengineering', 'Neuroethics'],
    'Robotics': ['Industrial Robotics', 'Service Robotics', 'Autonomous Vehicles', 'Human-Robot Interaction', 'Robot Control Systems', 'Robot Perception', 'Swarm Robotics', 'Medical Robotics', 'Soft Robotics', 'Robotics in Manufacturing'],
    'Blockchain Technology': ['Cryptocurrencies', 'Smart Contracts', 'Decentralized Finance', 'Supply Chain Blockchain', 'Blockchain Security', 'Distributed Ledger Technology', 'Tokenomics', 'Blockchain in Healthcare', 'NFT Technology', 'Enterprise Blockchain'],
    'Quantum Computing': ['Quantum Algorithms', 'Quantum Cryptography', 'Quantum Information Theory', 'Quantum Hardware', 'Quantum Software Development', 'Quantum Machine Learning', 'Quantum Error Correction', 'Topological Quantum Computing', 'Quantum Simulation', 'Quantum Communication'],
    'Bioinformatics': ['Genomic Data Analysis', 'Proteomics', 'Computational Biology', 'Sequence Analysis', 'Phylogenetics', 'Structural Bioinformatics', 'Systems Biology', 'Metabolomics', 'Biostatistics', 'Personalized Medicine Informatics'],
    'Computational Biology': ['Systems Biology', 'Molecular Modeling', 'Population Genetics', 'Evolutionary Computation', 'Biological Network Analysis', 'Drug Discovery Informatics', 'Biomedical Image Analysis', 'Ecological Modeling', 'Biomechanics Simulation', 'Synthetic Biology Design'],
    'Digital Humanities': ['Digital Archiving', 'Text Mining', 'Cultural Analytics', 'Digital Storytelling', 'Virtual Museums', 'Digital Preservation', 'Human-Computer Interaction', 'Digital Art History', 'Computational Linguistics', 'Digital Archaeology']
  };

  // Categorize domains by popularity and effectiveness
  const categorizeDomains = (domains) => {
    if (!domains || domains.length === 0) return { popular: [], effective: [], emerging: [] };
    
    // Popular domains (first 4-5)
    const popular = domains.slice(0, Math.min(5, Math.ceil(domains.length * 0.4)));
    
    // Effective domains (middle 3-4)
    const effective = domains.slice(popular.length, popular.length + Math.min(4, Math.ceil(domains.length * 0.3)));
    
    // Emerging domains (remaining)
    const emerging = domains.slice(popular.length + effective.length);
    
    return { popular, effective, emerging };
  };

  const getDomainsForField = () => {
    // If we have AI-fetched domains, use those
    if (domains.length > 0) {
      return domains;
    }
    
    // Otherwise, fallback to static domains
    let staticDomains = [];
    if (selectedCategory === 'engineering') {
      staticDomains = engineeringDomains[selectedField] || [];
    } else if (selectedCategory === 'medical') {
      staticDomains = medicalDomains[selectedField] || [];
    } else if (selectedCategory === 'commerce') {
      staticDomains = commerceDomains[selectedField] || [];
    } else if (selectedCategory === 'design') {
      staticDomains = designDomains[selectedField] || [];
    } else if (selectedCategory === 'law') {
      staticDomains = lawDomains[selectedField] || [];
    } else if (selectedCategory === 'science') {
      staticDomains = scienceDomains[selectedField] || [];
    } else if (selectedCategory === 'emerging') {
      staticDomains = emergingDomains[selectedField] || [];
    }
    return staticDomains;
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSelectedField('');
    setSelectedDomain('');
  };

  const handleFieldSelect = async (field) => {
    setSelectedField(field);
    setSelectedDomain('');
    setDomains([]);
    
    // Fetch subdomains from Gemini AI
    setLoadingDomains(true);
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:8003';
      const response = await fetch(`${apiUrl}/api/subdomains/fetch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category: selectedCategory,
          field: field
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.subdomains && data.subdomains.length > 0) {
          setDomains(data.subdomains);
          console.log(`✅ Fetched ${data.subdomains.length} subdomains from ${data.source}`);
        } else {
          // If AI returned empty, use static fallback
          console.log('AI returned empty, using static domains');
          const staticDomains = getStaticDomainsForField(selectedCategory, field);
          setDomains(staticDomains);
        }
      } else {
        console.error('Failed to fetch subdomains:', response.statusText);
        // Fallback to static domains
        const staticDomains = getStaticDomainsForField(selectedCategory, field);
        setDomains(staticDomains);
      }
    } catch (error) {
      console.error('Error fetching subdomains:', error);
      // Fallback to static domains
      const staticDomains = getStaticDomainsForField(selectedCategory, field);
      setDomains(staticDomains);
    } finally {
      setLoadingDomains(false);
    }
  };
  
  // Helper function to get static domains (used as fallback)
  const getStaticDomainsForField = (category, field) => {
    if (category === 'engineering') {
      return engineeringDomains[field] || [];
    } else if (category === 'medical') {
      return medicalDomains[field] || [];
    } else if (category === 'commerce') {
      return commerceDomains[field] || [];
    } else if (category === 'design') {
      return designDomains[field] || [];
    } else if (category === 'law') {
      return lawDomains[field] || [];
    } else if (category === 'science') {
      return scienceDomains[field] || [];
    } else if (category === 'emerging') {
      return emergingDomains[field] || [];
    }
    return [];
  };

  const handleDomainSelect = (domain) => {
    setSelectedDomain(domain);
    setCurrentSkills(selectedField + ' - ' + domain);
    setCurrentExpertise('Beginner');
    setTimeout(() => {
      navigate('/roadmap');
    }, 100);
  };

  const getFieldsForCategory = () => {
    const fieldMap = {
      'engineering': engineeringFields,
      'medical': medicalFields,
      'commerce': commerceFields,
      'design': designFields,
      'law': lawFields,
      'science': scienceFields,
      'emerging': emergingFields
    };
    return fieldMap[selectedCategory] || [];
  };

  const getCategoryTitle = () => {
    const category = categories.find(c => c.id === selectedCategory);
    return category?.name || '';
  };

  // Button handlers
  const handleBackToCategories = () => {
    console.log('Back to Categories clicked');
    setSelectedCategory('');
    setSelectedField('');
    setSelectedDomain('');
  };

  const handleBackToFields = () => {
    console.log('Back to Fields clicked');
    setSelectedField('');
    setSelectedDomain('');
  };

  const handleCategoryClick = (categoryId) => {
    console.log('Category selected:', categoryId);
    handleCategorySelect(categoryId);
  };

  const handleFieldClick = (field) => {
    console.log('Field selected:', field);
    handleFieldSelect(field);
  };

  const handleDomainClick = (domain) => {
    console.log('Domain selected:', domain);
    handleDomainSelect(domain);
  };

  // Auto-fetch domains when field is selected
  useEffect(() => {
    if (selectedField && selectedCategory && domains.length === 0 && !loadingDomains) {
      handleFieldSelect(selectedField);
    }
  }, [selectedField, selectedCategory]);

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* New Animated Background - Hope & Inspiration Theme */}
      <AnimatedBackground />

      {/* Hero Section */}
      {!selectedCategory && (
        <section className="relative z-10 pt-32 pb-20 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <div
              className="fade-in slide-up"
              data-animate="fade-in"
              style={{
                transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)`
              }}
            >
              <h1 className="heading-hero mb-6">
                Discover Your
                <span className="block text-gradient">Perfect Career Path</span>
              </h1>
              <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
                AI-powered career guidance to help you navigate your professional journey
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Category Selection */}
      {!selectedCategory ? (
        <section className="relative z-10 py-20 px-4" data-section="categories">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="heading-large mb-4 fade-in" data-animate="fade-in">
                Select Your Career Category
              </h2>
              <p className="text-xl fade-in stagger-1" data-animate="fade-in" style={{ color: 'var(--text-secondary)' }}>
                Choose a category to explore personalized career paths
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category, index) => (
                <div
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCategoryClick(category.id)}
                  role="button"
                  tabIndex={0}
                  className="card-modern cursor-pointer group fade-in slide-up"
                  data-animate="slide-up"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                  aria-label={`Select ${category.name} category`}
                >
                  <div className="text-6xl mb-4 transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-5">
                    {category.icon}
                  </div>
                  <h3 className="heading-medium mb-3 text-gradient">
                    {category.name}
                  </h3>
                  <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                    {category.description}
                  </p>
                  <div className="flex items-center font-semibold group-hover:translate-x-2 transition-transform duration-300" style={{ color: 'var(--accent-color)' }}>
                    Explore <span className="ml-2">→</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : !selectedField ? (
        /* Field Selection */
        <section className="relative z-10 py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <button
                onClick={handleBackToCategories}
                onKeyDown={(e) => e.key === 'Enter' && handleBackToCategories()}
                className="btn-modern-secondary mb-6"
                aria-label="Go back to categories"
              >
                ← Back to Categories
              </button>
              <h2 className="heading-large mb-4 fade-in" data-animate="fade-in">
                Select Your {getCategoryTitle()} Field
              </h2>
              <p className="text-xl fade-in" data-animate="fade-in" style={{ color: 'var(--text-secondary)' }}>
                Choose your area of specialization
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getFieldsForCategory().map((field, index) => (
                <div
                  key={index}
                  onClick={() => handleFieldClick(field)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFieldClick(field)}
                  role="button"
                  tabIndex={0}
                  className="card-modern cursor-pointer fade-in slide-up"
                  data-animate="slide-up"
                  style={{ transitionDelay: `${index * 0.05}s` }}
                  aria-label={`Select ${field} field`}
                >
                  <h3 className="heading-medium mb-3">{field}</h3>
                  <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
                    Explore specializations in {field}
                  </p>
                  <div className="font-semibold" style={{ color: 'var(--accent-color)' }}>
                    View Details →
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : !selectedDomain ? (
        /* Domain Selection */
        <section className="relative z-10 py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="heading-large mb-4 fade-in" data-animate="fade-in">
                Select Specialization in {selectedField}
              </h2>
              <p className="text-xl fade-in" data-animate="fade-in" style={{ color: 'var(--text-secondary)' }}>
                Choose your focus area to get a personalized roadmap
              </p>
            </div>

            {(() => {
              if (loadingDomains) {
                return (
                  <div className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 mb-4" style={{ borderTopColor: 'var(--accent-color)' }}></div>
                    <p className="text-lg">Fetching subdomains from AI...</p>
                    <p className="text-sm mt-2">This may take a few seconds</p>
                  </div>
                );
              }
              
              const domainList = getDomainsForField();
              const categorized = categorizeDomains(domainList);
              
              if (domainList.length === 0) {
                return (
                  <div className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>
                    <p className="text-lg">No subdomains available for this field.</p>
                    <p className="text-sm mt-2">Please select a different field.</p>
                    <button
                      onClick={() => {
                        setCurrentSkills(selectedField);
                        setCurrentExpertise('Beginner');
                        navigate('/roadmap');
                      }}
                      className="btn-modern mt-4"
                    >
                      Continue with {selectedField} only
                    </button>
                  </div>
                );
              }
              
              return (
                <div className="space-y-12">
                  {/* Popular Subdomains */}
                  {categorized.popular.length > 0 && (
                    <div>
                      <h3 className="heading-medium mb-4" style={{ color: 'var(--accent-color)' }}>
                        ⭐ Popular & High-Demand Subdomains
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categorized.popular.map((domain, index) => (
                          <div
                            key={`popular-${index}`}
                            onClick={() => handleDomainClick(domain)}
                            onKeyDown={(e) => e.key === 'Enter' && handleDomainClick(domain)}
                            role="button"
                            tabIndex={0}
                            className="card-modern cursor-pointer fade-in scale-in hover:scale-105 transition-transform"
                            data-animate="scale-in"
                            style={{ 
                              transitionDelay: `${index * 0.1}s`,
                              borderColor: 'var(--accent-color)',
                              borderWidth: '2px'
                            }}
                            aria-label={`Select ${domain} specialization`}
                          >
                            <div className="text-4xl mb-4">⭐</div>
                            <h3 className="heading-medium mb-3" style={{ color: 'var(--text-primary)' }}>{domain}</h3>
                            <p className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                              High demand • Great opportunities
                            </p>
                            <div className="btn-modern text-center w-full">
                              Get Started →
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Effective Subdomains */}
                  {categorized.effective.length > 0 && (
                    <div>
                      <h3 className="heading-medium mb-4" style={{ color: 'var(--accent-color)' }}>
                        💼 Effective & Growing Subdomains
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categorized.effective.map((domain, index) => (
                          <div
                            key={`effective-${index}`}
                            onClick={() => handleDomainClick(domain)}
                            onKeyDown={(e) => e.key === 'Enter' && handleDomainClick(domain)}
                            role="button"
                            tabIndex={0}
                            className="card-modern cursor-pointer fade-in scale-in hover:scale-105 transition-transform"
                            data-animate="scale-in"
                            style={{ 
                              transitionDelay: `${(categorized.popular.length + index) * 0.1}s`,
                              borderColor: 'var(--border-color)'
                            }}
                            aria-label={`Select ${domain} specialization`}
                          >
                            <div className="text-4xl mb-4">💼</div>
                            <h3 className="heading-medium mb-3" style={{ color: 'var(--text-primary)' }}>{domain}</h3>
                            <p className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                              Growing field • Strong prospects
                            </p>
                            <div className="btn-modern text-center w-full">
                              Get Started →
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Emerging Subdomains */}
                  {categorized.emerging.length > 0 && (
                    <div>
                      <h3 className="heading-medium mb-4" style={{ color: 'var(--accent-color)' }}>
                        🚀 Emerging & Specialized Subdomains
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categorized.emerging.map((domain, index) => (
                          <div
                            key={`emerging-${index}`}
                            onClick={() => handleDomainClick(domain)}
                            onKeyDown={(e) => e.key === 'Enter' && handleDomainClick(domain)}
                            role="button"
                            tabIndex={0}
                            className="card-modern cursor-pointer fade-in scale-in hover:scale-105 transition-transform"
                            data-animate="scale-in"
                            style={{ 
                              transitionDelay: `${(categorized.popular.length + categorized.effective.length + index) * 0.1}s`,
                              borderColor: 'var(--border-color)'
                            }}
                            aria-label={`Select ${domain} specialization`}
                          >
                            <div className="text-4xl mb-4">🚀</div>
                            <h3 className="heading-medium mb-3" style={{ color: 'var(--text-primary)' }}>{domain}</h3>
                            <p className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                              Specialized • Future-focused
                            </p>
                            <div className="btn-modern text-center w-full">
                              Get Started →
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default LandingModern;

