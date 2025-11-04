// Test route builder directly
import { fileURLToPath } from 'url';
import { join } from 'path';
import { Hono } from 'hono';

// Mock __dirname for ES modules
const __dirname = join(fileURLToPath(new URL('.', import.meta.url)), 'src/app/api');

console.log('🔍 Testing route discovery...');
console.log('API Directory:', __dirname);

// Test the route discovery
import { readdir, stat } from 'node:fs/promises';

async function testFindRoutes() {
  try {
    const files = await readdir(__dirname, { recursive: true });
    console.log('\n📁 Files found in API directory:');
    for (const file of files) {
      const fullPath = join(__dirname, file);
      try {
        const statResult = await stat(fullPath);
        if (statResult.isFile() && file.endsWith('route.js')) {
          console.log(`  ✅ Route file: ${file}`);
          
          // Try to import the route
          const route = await import(`file://${fullPath}`);
          const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
          const availableMethods = methods.filter(method => route[method]);
          console.log(`     Methods: ${availableMethods.join(', ')}`);
        }
      } catch (err) {
        console.log(`  ❌ Error checking ${file}:`, err.message);
      }
    }
  } catch (error) {
    console.error('❌ Error reading API directory:', error);
  }
}

// Test Hono app creation
console.log('\n🔧 Testing Hono app...');
const testApp = new Hono();

testApp.get('/test', (c) => {
  return c.json({ message: 'Direct Hono test works!' });
});

console.log('✅ Hono app created with test route');

await testFindRoutes();