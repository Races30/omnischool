import subprocess
import os
import tempfile

def execute_code(code: str, language: str) -> dict:
    """
    Esegue il codice in una sandbox locale usando un file temporaneo.
    Implementa un kill switch (timeout) di 5 secondi.
    Restituisce un dizionario con output, errore e stato.
    """
    # Timeout rigoroso di 5 secondi
    TIMEOUT_SECONDS = 5.0
    
    with tempfile.TemporaryDirectory() as temp_dir:
        if language == "python":
            file_path = os.path.join(temp_dir, "script.py")
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(code)
            
            command = ["python", file_path]
        elif language == "cpp":
            source_path = os.path.join(temp_dir, "main.cpp")
            exec_path = os.path.join(temp_dir, "program.exe" if os.name == "nt" else "program")
            
            with open(source_path, "w", encoding="utf-8") as f:
                f.write(code)
            
            # Compilazione C++
            compile_cmd = ["g++", source_path, "-o", exec_path]
            try:
                compile_process = subprocess.run(compile_cmd, capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
                if compile_process.returncode != 0:
                    return {
                        "output": "",
                        "error": f"Errore di compilazione:\n{compile_process.stderr}",
                        "status": "error"
                    }
            except subprocess.TimeoutExpired:
                 return {
                    "output": "",
                    "error": "Compilazione interrotta: Timeout di 5 secondi superato",
                    "status": "timeout"
                }
            except Exception as e:
                return {
                    "output": "",
                    "error": f"Impossibile compilare: {str(e)}\nAssicurati di avere g++ installato e aggiunto alle variabili d'ambiente (PATH).",
                    "status": "error"
                }
            
            command = [exec_path]
        else:
            return {
                "output": "",
                "error": "Linguaggio non supportato",
                "status": "error"
            }
            
        # Esecuzione con Kill Switch
        try:
            process = subprocess.run(command, capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
            if process.returncode != 0:
                return {
                    "output": process.stdout,
                    "error": process.stderr,
                    "status": "error"
                }
            return {
                "output": process.stdout,
                "error": "",
                "status": "success"
            }
        except subprocess.TimeoutExpired:
            return {
                "output": "",
                "error": "Esecuzione interrotta: Timeout di 5 secondi superato",
                "status": "timeout"
            }
        except Exception as e:
            return {
                "output": "",
                "error": f"Errore di esecuzione: {str(e)}",
                "status": "error"
            }

