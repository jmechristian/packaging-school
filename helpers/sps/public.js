export const SPS_SITE_URL = (
  process.env.NEXT_PUBLIC_SPS_SITE_URL || 'https://sps-ashy-one.vercel.app'
).replace(/\/$/, '');

export const SPS_EVENT_ID = 'fb11dcfe-2e7d-4aaf-bf94-ff912b2254a8';

export const TICKET_PRICE = 799;

export const SPS_TERMS_URL = `${SPS_SITE_URL}/terms`;

export const registrantUrl = (id) => `${SPS_SITE_URL}/registrants/${id}`;
