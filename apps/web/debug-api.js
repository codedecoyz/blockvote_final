// Debug script to test API routes directly
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

console.log('🔍 Debugging API Routes...\n');

// Test if server is running
try {
  const { stdout } = await execAsync('netstat -an | findstr :4000');
  if (stdout.includes(':4000')) {
    console.log('✅ Server is running on port 4000');
  } else {
    console.log('❌ Server is not running on port 4000');
    process.exit(1);
  }
} catch (error) {
  console.log('❌ Cannot check server status:', error.message);
}

// Test API endpoints
const testEndpoints = [
  'http://localhost:4000/api/test',
  'http://localhost:4000/api/supabase-test'
];

for (const url of testEndpoints) {
  try {
    console.log(`\n🔗 Testing: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    const contentType = response.headers.get('content-type');
    console.log(`   Status: ${response.status}`);
    console.log(`   Content-Type: ${contentType}`);
    
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      console.log(`   ✅ Valid JSON response:`, data);
    } else {
      const text = await response.text();
      const preview = text.substring(0, 100).replace(/\s+/g, ' ');
      console.log(`   ❌ Non-JSON response: ${preview}...`);
      
      if (text.includes('<!DOCTYPE html>')) {
        console.log('   📄 Response is HTML (React app being served instead of API)');
      }
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
}

console.log('\n📊 Summary:');
console.log('The API endpoints are returning HTML instead of JSON.');
console.log('This indicates that React Router is catching API routes.');
console.log('The Hono server route registration is not working properly.');