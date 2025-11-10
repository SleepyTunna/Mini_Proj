// Simple test to verify API connection
import { careerAPI } from './services/api';

export const testApiConnection = async () => {
  try {
    console.log('Testing API connection...');
    
    // Test health check
    const healthResponse = await careerAPI.healthCheck();
    console.log('Health check response:', healthResponse);
    
    // Test analyze endpoint
    const analyzeResponse = await careerAPI.analyzeCareer('Python', 'Beginner');
    console.log('Analyze response:', analyzeResponse);
    
    return { success: true, data: { healthResponse, analyzeResponse } };
  } catch (error) {
    console.error('API connection test failed:', error);
    return { success: false, error: error.message };
  }
};

// Run the test if this file is executed directly
if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
  // Only run in development environment
  testApiConnection().then(result => {
    console.log('API Test Result:', result);
  });
}