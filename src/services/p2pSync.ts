import { database } from '../database';
import Subject from '../database/models/Subject';
import Task from '../database/models/Task';

export const p2pSync = {
    // 1. Estrae tutti i dati da WatermelonDB in un formato JSON pulito
    exportData: async () => {
        const subjects = await database.get<Subject>('subjects').query().fetch();
        const tasks = await database.get<Task>('tasks').query().fetch();

        return {
            subjects: subjects.map(s => ({
                id: s.id,
                name: s.name,
                color: s.color
            })),
            tasks: tasks.map(t => ({
                id: t.id,
                title: t.title,
                startTime: t.startTime.getTime(),
                endTime: t.endTime.getTime(),
                isCompleted: t.isCompleted,
                subjectId: t.subject.id
            }))
        };
    },

    // 2. Importa e unisce i dati in WatermelonDB
    importData: async (data: any) => {
        await database.write(async () => {
            const subjectCollection = database.get<Subject>('subjects');
            const taskCollection = database.get<Task>('tasks');

            // Inseriamo le materie se non esistono
            for (const s of data.subjects || []) {
                try {
                    await subjectCollection.find(s.id);
                } catch (e) {
                    await subjectCollection.create(newS => {
                        newS._raw.id = s.id; // Forziamo l'ID originale per mantenere la coerenza
                        newS.name = s.name;
                        newS.color = s.color;
                    });
                }
            }

            // Inseriamo i task se non esistono
            for (const t of data.tasks || []) {
                try {
                    await taskCollection.find(t.id);
                } catch (e) {
                    await taskCollection.create(newT => {
                        newT._raw.id = t.id;
                        newT.title = t.title;
                        newT.startTime = new Date(t.startTime);
                        newT.endTime = new Date(t.endTime);
                        newT.isCompleted = t.isCompleted;
                        newT.subject.id = t.subjectId;
                    });
                }
            }
        });
    },

    // 3. Funzione Host: invia il dump del database al backend (Relay)
    hostSync: async (hostIp: string) => {
        const data = await p2pSync.exportData();
        const response = await fetch(`http://${hostIp}:8000/api/relay/push`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.ok;
    },

    // 4. Funzione Client: scarica il dump dal backend usando l'IP scannerizzato
    clientSync: async (hostIp: string) => {
        const response = await fetch(`http://${hostIp}:8000/api/relay/pull`);
        if (response.ok) {
            const data = await response.json();
            await p2pSync.importData(data);
            return true;
        }
        return false;
    }
};
