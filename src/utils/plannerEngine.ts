import { database } from "../database";
import Task from "../database/models/Task";
import { Q } from "@nozbe/watermelondb";

export const analyzeTodayWorkload = async (): Promise<string[]> => {
    // Calcola l'inizio e la fine della giornata odierna
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    // Recupera tutti i task di oggi non aconra completati
    const todayTasks = await database.collections
        .get<Task>('tasks')
        .query(
            Q.where('start_time', Q.between(start.getTime(), end.getTime())),
            Q.where('is_completed', false)
        )
        .fetch();

    let totalMinutes = 0;

    // Calcoliamo la durata in minuti di ogni task
    todayTasks.forEach(task => {
        const duration = (task.endTime.getTime() - task.startTime.getTime()) / (1000 * 60);
        totalMinutes += duration;
    });

    const totalHours = totalMinutes / 60;
    const MAX_HOURS = 4 // Limite massimo configurato (es. 4 ore)

    const suggestions: string[] = [];

    if (totalHours > MAX_HOURS) {
        suggestions.push(`Attenzione: Hai pianificato ${totalHours.toFixed(1)} ore di studio, superando il limite consigliato di ${MAX_HOURS} ore.`);

        //Tora il task che richiede di più
        let longestTask: Task | null = null;
        let maxDuration = 0;

        for (const task of todayTasks) {
            const duration = (task.endTime.getTime() - task.startTime.getTime()) / (1000 * 60);
            if (duration > maxDuration) {
                maxDuration = duration;
                longestTask = task;
            }
        }

        if (longestTask) {
            suggestions.push(`💡 Suggerimento IA: Sposta il task "${longestTask.title}" a domani per allegerire il carico.`);
        }
    } else if (todayTasks.length === 0) {
        suggestions.push("La tua giornata è libera. Non hai task pianificati.");
    } else {
        suggestions.push(`Carico di lavoro ottimale: ${totalHours.toFixed(1)} ore. Buono studio!`);
    }

    return suggestions;
};