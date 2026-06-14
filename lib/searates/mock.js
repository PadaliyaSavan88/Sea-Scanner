/**
 * Mock SeaRates response generator.
 *
 * Delegates to mockGenerator.js which produces deterministic,
 * lane-aware, seeded results so each port-pair/container combination
 * looks different but stays consistent within a session.
 *
 * Used when SEARATES_MOCK=true in .env.local
 */

export { generateMockRates as getMockRates } from './mockGenerator.js';
