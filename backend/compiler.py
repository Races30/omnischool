import subprocess
import tempfile
import os
import logging

logger = logging.getLogger(__name__)

TIMEOUT_SECONDS = 5.0

def execute_code(code: str, language: str) -> dict:
    """
    Esegue il codice ricevuto in una sandbox locale tramite subprocess.
    Kill Switch: se lo script supera 5 secondi, viene killato e restituisce un errore di timeout.
    Restituisce sempre un dict { "error": bool, "code": str, "output": str }.
    """
    try:
        # Determina il comando da usare in base al linguaggio
        if language == "python":
            suffix = ".py"
            command_prefix = ["python"]
        elif language == "cpp":
            suffix = ".cpp"
            # Per C++ servirebbe compilare prima — per ora restituiamo un messaggio esplicativo
            return {
                "error": True,
                "code": "UNSUPPORTED_LANGUAGE",
                "output": "Il supporto a C++ richiede un compilatore (g++) installato sul server. Funzionalità in arrivo."
            }
        else:
            return {
                "error": True,
                "code": "UNSUPPORTED_LANGUAGE",
                "output": f"Linguaggio '{language}' non supportato."
            }

        # Scrive il codice in un file temporaneo
        with tempfile.NamedTemporaryFile(
            mode='w',
            suffix=suffix,
            delete=False,
            encoding='utf-8'
        ) as tmp_file:
            tmp_file.write(code)
            tmp_path = tmp_file.name

        try:
            # Esegue lo script con un timeout rigido di 5 secondi
            result = subprocess.run(
                command_prefix + [tmp_path],
                capture_output=True,
                text=True,
                timeout=TIMEOUT_SECONDS
            )

            output = result.stdout if result.stdout else result.stderr
            return {
                "error": result.returncode != 0,
                "code": "RUNTIME_ERROR" if result.returncode != 0 else "SUCCESS",
                "output": output.strip() if output else "(nessun output)"
            }

        except subprocess.TimeoutExpired:
            # Kill Switch: il processo viene killato dopo 5 secondi
            logger.warning("[KILL SWITCH] Processo killato per timeout.")
            return {
                "error": True,
                "code": "TIMEOUT",
                "output": "Esecuzione interrotta: Timeout di 5 secondi superato."
            }
        finally:
            # Pulizia del file temporaneo
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    except Exception as e:
        logger.error(f"[compiler] Errore imprevisto: {str(e)}")
        return {
            "error": True,
            "code": "EXECUTION_ERROR",
            "output": f"Errore interno del server: {str(e)}"
        }
