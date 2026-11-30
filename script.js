const botao = document.getElementById("btn-ver-mais");
const certificadosExtras = document.querySelectorAll(".certificado-extra");

botao.addEventListener("click", function() {

    certificadosExtras.forEach(function(certificado) {

        if (certificado.style.display === "block") {
            certificado.style.display = "none";
        } else {
            certificado.style.display = "block";
        }

    });

});

const certificadoModal = document.getElementById("certificado-modal");
const certificadoAmpliado = document.getElementById("certificado-ampliado");
const fecharCertificado = document.getElementById("fechar-certificado");

// Abre o certificado clicado
document.querySelectorAll(".certificado-card img").forEach((imagem) => {
    imagem.addEventListener("click", () => {
        certificadoAmpliado.src = imagem.src;
        certificadoAmpliado.alt = imagem.alt;

        certificadoModal.classList.add("aberto");
        certificadoModal.setAttribute("aria-hidden", "false");
    });
});

// Fecha ao clicar no X
fecharCertificado.addEventListener("click", fecharModal);

// Fecha ao clicar no fundo escuro
certificadoModal.addEventListener("click", (evento) => {
    if (evento.target === certificadoModal) {
        fecharModal();
    }
});

// Fecha ao pressionar Esc
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
        fecharModal();
    }
});

function fecharModal() {
    certificadoModal.classList.remove("aberto");
    certificadoModal.setAttribute("aria-hidden", "true");
    certificadoAmpliado.src = "";
}