import { getDatabaseMode, isDatabaseConfigured } from '../server/authService.js';
import { getOpenRouterModel, isOpenRouterConfigured } from '../server/openRouterService.js';

export default function handler(_req, res) {
  return res.status(200).json({
    status: 'ok',
    app: 'MozhiFlow',
    provider: 'openrouter',
    configured: isOpenRouterConfigured(),
    supabaseConfigured: isDatabaseConfigured(),
    databaseMode: getDatabaseMode(),
    model: getOpenRouterModel()
  });
}
