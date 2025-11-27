import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { spawn } from 'child_process';

async function executePythonScript(
    pythonScriptPath: string,
    pythonFilePath: string
): Promise<string> {
    return await new Promise((resolve, reject) => {
        const pythonCommand = getPythonCommand();
        const start = Date.now();
        console.log('[PythonRunner] Spawning:', pythonCommand, pythonScriptPath, pythonFilePath);
        const process = spawn(pythonCommand, [
            pythonScriptPath,
            pythonFilePath,
        ]);
        let result = '';
        let errorOutput = '';

        process.stdout.on('data', (data) => {
            result += data.toString();
        });

        process.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        process.on('close', (code) => {
            const ms = Date.now() - start;
            console.log('[PythonRunner] Exit code:', code, 'time(ms):', ms);
            if (code === 0) {
                resolve(result);
            } else {
                reject(
                    new Error(
                        `Python script failed with code ${code}: ${errorOutput}`
                    )
                );
            }
        });
    });
}

function getPythonCommand(): string {
    return process.platform === 'win32' ? 'python' : 'python3';
}

function createTempPythonFile(pythonCode: string): string {
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `tk_ast_${Date.now()}.py`);
    fs.writeFileSync(tempFilePath, pythonCode, 'utf8');
    return tempFilePath;
}

function cleanupTempFile(tempFile: string): void {
    try {
        fs.unlinkSync(tempFile);
    } catch {}
}

export async function runPythonAst(pythonCode: string): Promise<any | null> {
    const tempFilePath = createTempPythonFile(pythonCode);
    try {
        const pythonScriptPath = path.join(__dirname, 'tkinter_ast_parser.py');
        const output = await executePythonScript(
            pythonScriptPath,
            tempFilePath
        );
        console.log('[PythonRunner] Received AST JSON length:', output.length);
        const parsed = JSON.parse(output);
        return parsed;
    } catch (err) {
        console.error('[PythonRunner] Error running Python AST:', err);
        return null;
    } finally {
        cleanupTempFile(tempFilePath);
        console.log('[PythonRunner] Temp file cleaned:', tempFilePath);
    }
}
