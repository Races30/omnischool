// Servizio P2P Sync tramite relay WebSocket sul backend locale
// Il dispositivo Host avvia il server, il Client si connette via QR code

const RELAY_PORT = 8000;

export type P2PRole = 'host' | 'client';

export interface P2PMessage {
    type: 'SYNC_DATA' | 'PING' | 'PONG';
    payload?: any;

}

let socket: WebSocket | null = null;

/**
 * Restituisci l'URL WebSocket del relay backend
 * Il backend FastAPI espone un endpoint /ws/relay.
 */
export function getRelayUrl(hostIp: string): string {
    return `ws://${hostIp}:${RELAY_PORT}/ws/relay`;
}

/**
 * Cibbette al relay WebSocket come Host o Client
 * @param hostIp - L'IP del dispositivo Host (letto dal QR Code lato client
 * @param role - 'host' o 'client'
 * @param onMessage - Callback chiamata quando arriva un messaggio dal peer
 * @param onConnected - Callback chiamata quando la connessione è stabilita
 * @param onError - Callback chiamata in caso di errore
 */

export function connectToPeer(
    hostIp: string,
    role: P2PRole,
    onMessage: (msg: P2PMessage) => void,
    onConnected: (ip: string) => void,
    onError: (err: string) => void
): void {
    const url = getRelayUrl(hostIp);

    try {
        socket = new WebSocket(url);

        socket.onopen = () => {
            console.log(`Connesso al peer: ${hostIp}`);
            onConnected(hostIp);
            // Invia subito un pung per identificarsi
            socket?.send(JSON.stringify({ type: 'PING', role }));
        };

        socket.onmessage = (event) => {
            try {
                const msg: P2PMessage = JSON.parse(event.data);
                onMessage(msg);
            } catch {
                console.warn('[p2pSync] Messaggio non valido:', event.data);
            }
        };

        socket.onerror = (error) => {
            console.error('[p2pSync] Errore WebSocket:', error);
            onError('Impossibile connettersi al peer. Verifica IP e porta.');
        };

        socket.onclose = () => {
            console.log('[p2pSync] Connessione chiusa.');
        };
    } catch (error: any) {
        onError(`Errore di connessione: ${error.message}`);
    }
}

/**
 * Invia un messaggio al peer connesso.
 */
export function sendMessage(msg: P2PMessage): void {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(msg));
    } else {
        console.warn('[p2pSync] Nessuna connessione attiva.');
    }
}

/**
 * Chiude la connessione WebSocket
 */
export function disconnectPeer(): void {
    if (socket) {
        socket.close();
        socket = null;
    }
}