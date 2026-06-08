// 1. INTERCETTAZIONE E PATCH DI EVENT (Deve stare prima di qualsiasi import!)
let _Event = (global as any).Event;
const patchEvent = (evt: any) => {
    if (!evt) return;
    const fixEventProperty = (obj: any, prop: string) => {
        try {
            const desc = Object.getOwnPropertyDescriptor(obj, prop);
            if (desc && (!desc.writable || !desc.configurable)) {
                Object.defineProperty(obj, prop, {
                    ...desc,
                    writable: true,
                    configurable: true,
                });
            }
        } catch (e) {
            // Silenzioso
        }
    };
    const properties = ['NONE', 'CAPTURING_PHASE', 'AT_TARGET', 'BUBBLING_PHASE'];
    properties.forEach(prop => {
        fixEventProperty(evt, prop);
        if (evt.prototype) {
            fixEventProperty(evt.prototype, prop);
        }
    });
};

if (_Event) {
    patchEvent(_Event);
}

Object.defineProperty(global, 'Event', {
    configurable: true,
    enumerable: true,
    get() {
        return _Event;
    },
    set(value) {
        _Event = value;
        patchEvent(_Event);
    }
});

// 2. IMPORT ED AVVIO DELL'APPLICAZIONE
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
