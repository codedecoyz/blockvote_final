// Simple test route
export async function GET() {
  return Response.json({ message: 'API is working!', timestamp: new Date().toISOString() });
}

export async function POST(request) {
  const body = await request.json();
  return Response.json({ 
    message: 'POST received', 
    received: body,
    timestamp: new Date().toISOString() 
  });
}