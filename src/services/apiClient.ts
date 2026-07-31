// Client API per comunicare con il backend Python (FastAPI)
// Gestisce tutte le chiamate di rete con timeout lato client

const BASE_URL = 'http://127.0.0.1:8000';
const DEFAULT_TIMEOUT_MS = 10000 // 10 secondi di timeout

/** 
 *  Fetch con timeout lato client.
 * Se il server non risponde entro il tempo limite, la richiesta viene annullata.
 */

async function fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });
        return response;
    } catch (error: any) {
        if (error.name === 'AbortError') {
            throw new Error('TIMEOUT: Il server non ha risposto in tempo.');
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

/**
 *  Chiama l'endpoint /api/sync/classeviva con le credenziali dell'utente.
 *  Restituisce sempre un oggetto con { error, code, data }.
 */
export async function syncClasseviva(
    username: string,
    password: string
): Promise<{ error: boolean; code: string; data: any[] }> {
    try {
        const response = await fetchWithTimeout(
            `${BASE_URL}/api/sync/classeviva`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            }
        );

        if (!response.ok) {
            return { error: true, code: 'HTTP_ERROR', data: [] };
        }

        const json = await response.json();
        return json;
    } catch (error: any) {
        console.error('[apiClient] Errore:', error.message);
        return {
            error: true,
            code: error.message.startsWith('TIMEOUT') ? 'TIMEOUT' : 'NETWORK_ERROR',
            data: [],
        };
    }
}