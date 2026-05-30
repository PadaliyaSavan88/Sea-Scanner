/**
 * SeaRates Logistics Explorer — authentication helper.
 *
 * The bearer token is issued directly by SeaRates and passed straight to
 * the GraphQL endpoint — no token-exchange step is needed.
 *
 * Required env var (.env.local):
 *   SEARATES_BEARER_TOKEN  — JWT bearer token from SeaRates
 */

/**
 * Returns the bearer token from the environment.
 * Throws if the env var is not set.
 */
export function getToken() {
  const token = process.env.SEARATES_BEARER_TOKEN;

  if (!token || token === 'paste_your_bearer_token_here') {
    throw new Error(
      'SEARATES_BEARER_TOKEN is not set. Add it to .env.local and restart the dev server.'
    );
  }

  return token;
}
