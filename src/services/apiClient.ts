import { Platform } from 'react-native';

// Gestione corretta dell'indirizzo del server locale a seconda dell'emulatore
const BASE_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export const apiClient = {
    async syncClasseviva(username = 'test', password = 'test') {
        const controller = new AbortController();
        // Impostiamo un timeout di 10 secondi per la richiesta
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        try {
            const response = await fetch(`${BASE_URL}/api/sync/classeviva`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data; //Ritorna l'oggetto { error, code, data}
        } catch (error: any) {
            clearTimeout(timeoutId);
            console.error('[API Client Error]', error);

            // In caso di errore (timeout o rete), restituiamo un JSON sicuro
            return {
                error: true,
                code: error.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
                data: []
            };
        }
    }
};
