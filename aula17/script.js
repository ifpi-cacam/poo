const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyfGn6Zrb6htYS5_Fl2EXsopnQmn3e4VsCbFnCEqRggFRMyoG47-v2_hGGc-k6PA6qT/exec";
const MAX_FILE_SIZE_MB = 45;

const form = document.getElementById("trabalhoForm");
const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");

const alunoSelect = new TomSelect("#alunoSelect", {
    create: false,
    sortField: {
        field: "text",
        direction: "asc"
    },
    searchField: ["text"],
    placeholder: "Digite parte do nome ou da matricula..."
});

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

        submitToAppsScript(payload);
        setStatus("Envio encaminhado. Confira a confirmação exibida pelo servidor.", "");
    } catch (error) {
        console.error(error);
        setStatus(`Falha no envio: ${error.message}`, "error");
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
    // Navegação POST: permite visualizar a resposta real do Apps Script.
    const postForm = document.createElement("form");
    postForm.method = "POST";
    postForm.action = WEB_APP_URL;
    const field = document.createElement("input");
    field.type = "hidden";
    field.name = "payload";
    field.value = JSON.stringify(payload);
    postForm.appendChild(field);
    document.body.appendChild(postForm);
    postForm.submit();
}

function setStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status ${type}`.trim();
}

function clearStatus() {
    setStatus("", "");
}
