export async function summitGraphql(query, variables) {
  const endpoint = process.env.APS_SUMMIT_GRAPHQL_URL;
  const apiKey = process.env.APS_SUMMIT_API_KEY;
  if (!endpoint || !apiKey) {
    throw new Error('Registration is unavailable right now.');
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({ query, variables }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.errors?.length) {
    throw new Error(
      payload.errors?.[0]?.message || 'Registration is unavailable right now.',
    );
  }
  if (!payload.data) {
    throw new Error('Registration is unavailable right now.');
  }
  return payload.data;
}
