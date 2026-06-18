const supabaseUrl = 'https://rlggxmcskqupbrmxsvoo.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsZ2d4bWNza3F1cGJybXhzdm9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3MDUxMDgsImV4cCI6MjA5NzI4MTEwOH0.t4TVsJ-XH4kuOJW0gwbM818H46hq4rNBPvKbsBWumZc';

async function run() {
  console.log('Testing Supabase signup via REST API...');
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'testuser_' + Date.now() + '@gmail.com',
        password: 'password123',
      }),
    });

    const status = response.status;
    const data = await response.json();
    console.log('Status:', status);
    console.log('Response data:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Caught exception:', err);
  }
}

run();
