const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyfGn6Zrb6htYS5_Fl2EXsopnQmn3e4VsCbFnCEqRggFRMyoG47-v2_hGGc-k6PA6qT/exec";
const MAX_FILE_SIZE_MB = 45;

const form = document.getElementById("trabalhoForm");
const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");

const selectAluno = document.getElementById("alunoSelect");
const buscaAluno = document.getElementById("buscaAluno");
const opcoesAlunos = Array.from(selectAluno.options).map(o => o.cloneNode(true));
const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function ativarBuscaLocal() {
    buscaAluno.hidden = false;
    buscaAluno.addEventListener("input", () => {
        const termos = normalizar(buscaAluno.value).trim().split(/\s+/);
        const anterior = selectAluno.value;
        selectAluno.replaceChildren(...opcoesAlunos.filter(o => !o.value || termos.every(t => normalizar(o.textContent).includes(t))).map(o => o.cloneNode(true)));
        if (Array.from(selectAluno.options).some(o => o.value === anterior)) selectAluno.value = anterior;
        else if (selectAluno.options.length === 2) selectAluno.selectedIndex = 1;
        else selectAluno.selectedIndex = 0;
    });
    return { clear() { buscaAluno.value = ""; buscaAluno.dispatchEvent(new Event("input")); selectAluno.value = ""; } };
}
let alunoSelect;
try {
    if (typeof TomSelect !== "function") throw new Error("Biblioteca indisponível");
    alunoSelect = new TomSelect(selectAluno, {
        create: false,
        sortField: { field: "text", direction: "asc" },
        searchField: ["text"],
        placeholder: "Digite parte do nome ou da matrícula...",
        maxOptions: null
    });
} catch (error) {
    console.warn("Usando pesquisa local de alunos:", error);
    alunoSelect = ativarBuscaLocal();
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    if (!WEB_APP_URL || WEB_APP_URL.includes("COLE_AQUI") || !WEB_APP_URL.endsWith("/exec")) {
        setStatus("Configure a URL do Google Apps Script no arquivo script.js antes de publicar.", "error");
        return;
    }

    const alunoSelecionado = document.getElementById("alunoSelect").value;
    const fileInput = document.getElementById("arquivoZip");
    const arquivo = fileInput.files[0];

    if (!alunoSelecionado || !arquivo) {
        setStatus("Selecione seu nome na lista e escolha o arquivo ZIP.", "error");
        return;
    }

    const [matricula, nome] = alunoSelecionado.split("|");

    if (!arquivo.name.toLowerCase().endsWith(".zip")) {
        setStatus("O arquivo deve estar no formato .zip.", "error");
        fileInput.value = "";
        return;
    }

    if (arquivo.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setStatus(`O arquivo deve ter no maximo ${MAX_FILE_SIZE_MB} MB.`, "error");
        return;
    }

    const confirmed = confirm("Confirma o envio da atividade? Verifique se o ZIP contém todo o projeto.");
    if (!confirmed) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando...";
    setStatus("Convertendo arquivo e enviando para o Drive...", "");

    try {
        const payload = {
            atividade: "POO-HERANCA-2026-12-04",
            matricula,
            nome,
            horario: new Date().toLocaleString("pt-BR"),
            arquivoNome: arquivo.name,
            arquivoMimeType: arquivo.type || "application/zip",
            arquivoBase64: await fileToBase64(arquivo)
        };

        const result = await submitToAppsScript(payload);
        if (!result.success) throw new Error(result.message || "Envio recusado.");
        showResult(true, "Atividade recebida com sucesso!", `${nome} — ${arquivo.name}`);
        form.reset();
        alunoSelect.clear();
        clearStatus();
    } catch (error) {
        console.error(error);
        setStatus(`Falha no envio: ${error.message}`, "error");
        showResult(false, "Não foi possível confirmar o envio", error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Enviar atividade";
    }
});

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            const result = String(reader.result);
            resolve(result.split(",")[1]);
        };

        reader.onerror = () => reject(new Error("Nao foi possivel ler o arquivo selecionado."));
        reader.readAsDataURL(file);
    });
}

function submitToAppsScript(payload) {
    return new Promise((resolve, reject) => {
        const token = crypto.randomUUID();
        const frame = document.createElement("iframe");
        frame.name = `upload_${token}`;
        frame.hidden = true;
        frame.title = "Processamento do envio";
        const postForm = document.createElement("form");
        postForm.method = "POST";
        postForm.action = WEB_APP_URL;
        postForm.target = frame.name;
        postForm.hidden = true;
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = "payload";
        field.value = JSON.stringify({...payload, token});
        postForm.appendChild(field);
        const cleanup = () => {
            clearTimeout(timer);
            window.removeEventListener("message", receive);
            frame.remove();
            postForm.remove();
        };
        const receive = (event) => {
            if (!/^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+\.)*googleusercontent\.com)$/.test(event.origin)) return;
            const data = event.data;
            if (!data || data.source !== "poo-upload" || typeof data.success !== "boolean") return;
            // A resposta pode vir de um iframe interno do sandbox do Google.
            let sender = event.source;
            let belongsToUpload = false;
            try {
                for (let depth = 0; sender && depth < 12; depth++) {
                    if (sender === frame.contentWindow) { belongsToUpload = true; break; }
                    if (sender === window || sender.parent === sender) break;
                    sender = sender.parent;
                }
            } catch (_) { return; }
            if (!belongsToUpload) return;
            if (data.token !== token) {
                // Compatibilidade com a implantação anterior: só aceitar sucesso
                // explícito, sem token, e para a pasta do aluno desta requisição.
                const expectedFolder = `${payload.matricula}_${payload.nome}`.trim()
                    .replace(/[\\/:*?"<>|#%{}~&]/g, "-").replace(/\s+/g, " ").substring(0, 180);
                if (data.token || data.success !== true || data.folderName !== expectedFolder) return;
            }
            cleanup();
            resolve(data);
        };
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error("O servidor não confirmou o recebimento. Consulte o professor antes de reenviar, pois o arquivo pode ter sido gravado."));
        }, 240000);
        window.addEventListener("message", receive);
        document.body.append(frame, postForm);
        postForm.submit();
    });
}

function showResult(success, title, message) {
    const dialog = document.getElementById("resultDialog");
    dialog.dataset.result = success ? "success" : "error";
    document.getElementById("resultTitle").textContent = title;
    document.getElementById("resultDetail").textContent = message;
    document.getElementById("resultIcon").textContent = success ? "✓" : "!";
    dialog.showModal();
}

function setStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status ${type}`.trim();
}

function clearStatus() {
    setStatus("", "");
}
