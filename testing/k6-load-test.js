import http from 'k6/http';
import { check, sleep } from 'k6';

// Performance and Stress Test Configuration for AquaTrack REST APIs (Weeks 7-8 Milestone 4)
export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up to 20 users
    { duration: '1m', target: 50 },   // Stress test with 50 concurrent users
    { duration: '30s', target: 100 }, // Peak load spike to 100 concurrent users
    { duration: '30s', target: 0 },   // Scale down
  ],
  thresholds: {
    http_req_duration: ['p(95)<300'], // 95% of requests must complete below 300ms
    http_req_failed: ['rate<0.01'],   // Error rate must be under 1%
  },
};

const BASE_URL = 'http://localhost:8081';

export default function () {
  // 1. Test public dashboard overview metric endpoint
  let dashboardRes = http.get(`${BASE_URL}/api/dashboard`);
  check(dashboardRes, {
    'Dashboard status is 200': (r) => r.status === 200,
    'Dashboard response has totalApartments': (r) => r.json('totalApartments') !== undefined,
  });

  // 2. Test OpenAPI specification latency
  let openApiRes = http.get(`${BASE_URL}/v3/api-docs`);
  check(openApiRes, {
    'OpenAPI JSON status is 200': (r) => r.status === 200,
  });

  // 3. Authenticate and retrieve JWT token
  const payload = JSON.stringify({
    email: 'admin@aquatrack.com',
    password: 'Admin123!',
  });
  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  let loginRes = http.post(`${BASE_URL}/api/auth/login`, payload, params);
  check(loginRes, {
    'Admin login successful': (r) => r.status === 200,
    'JWT token returned': (r) => r.json('token') !== undefined,
  });

  const token = loginRes.json('token');
  if (token) {
    const authParams = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    };

    // 4. Test authenticated apartment retrieval
    let aptRes = http.get(`${BASE_URL}/api/apartments`, authParams);
    check(aptRes, {
      'Apartments fetch status is 200': (r) => r.status === 200,
    });
  }

  sleep(1);
}

