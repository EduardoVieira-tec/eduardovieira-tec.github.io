
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

// ==========================================
// 1. CONFIGURAÇÃO DA CENA 3D
// ==========================================

const container = document.getElementById("nucleo-3d");

if (container) {

    // Criando a cena
    const cena = new THREE.Scene();

    // Criando a câmera
    const camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.z = 7;

    // Criando o renderizador
    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);

    container.appendChild(renderer.domElement);

    // Grupo que vai reunir os elementos 3D
    const nucleo = new THREE.Group();
    cena.add(nucleo);

    // ==========================================
    // 2. ESFERA CENTRAL
    // ==========================================

    const geometriaEsfera = new THREE.SphereGeometry(1, 64, 64);

    const materialEsfera = new THREE.MeshStandardMaterial({
        color: 0x071b35,
        emissive: 0x0878ff,
        emissiveIntensity: 1.5,
        metalness: 0.8,
        roughness: 0.2
    });

    const esfera = new THREE.Mesh(
        geometriaEsfera,
        materialEsfera
    );

    nucleo.add(esfera);

    // Estrutura geométrica envolvendo a esfera
    const geometriaWireframe = new THREE.IcosahedronGeometry(1.18, 2);

    const materialWireframe = new THREE.MeshBasicMaterial({
        color: 0x38dfff,
        wireframe: true,
        transparent: true,
        opacity: 0.28
    });

    const estrutura = new THREE.Mesh(
        geometriaWireframe,
        materialWireframe
    );

    nucleo.add(estrutura);

    // ==========================================
    // 3. ANÉIS ORBITAIS
    // ==========================================

    const aneis = [];

    const configuracoesAneis = [
        { raio: 1.65, inclinacaoX: 0.5, inclinacaoY: 0.2, cor: 0x16cfff },
        { raio: 1.85, inclinacaoX: 1.2, inclinacaoY: 0.8, cor: 0x795bff },
        { raio: 2.05, inclinacaoX: 0.2, inclinacaoY: 1.4, cor: 0x168cff }
    ];

    configuracoesAneis.forEach((config) => {

        const geometria = new THREE.TorusGeometry(
            config.raio,
            0.012,
            12,
            160
        );

        const material = new THREE.MeshBasicMaterial({
            color: config.cor,
            transparent: true,
            opacity: 0.8
        });

        const anel = new THREE.Mesh(geometria, material);

        anel.rotation.x = config.inclinacaoX;
        anel.rotation.y = config.inclinacaoY;

        nucleo.add(anel);
        aneis.push(anel);

    });

    // ==========================================
    // 4. PARTÍCULAS
    // ==========================================

    const quantidadeParticulas = 350;
    const posicoes = [];

    for (let i = 0; i < quantidadeParticulas; i++) {

        const x = (Math.random() - 0.5) * 7;
        const y = (Math.random() - 0.5) * 7;
        const z = (Math.random() - 0.5) * 5;

        posicoes.push(x, y, z);

    }

    const geometriaParticulas = new THREE.BufferGeometry();

    geometriaParticulas.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(posicoes, 3)
    );

    const materialParticulas = new THREE.PointsMaterial({
        color: 0x64dfff,
        size: 0.025,
        transparent: true,
        opacity: 0.8
    });

    const particulas = new THREE.Points(
        geometriaParticulas,
        materialParticulas
    );

    cena.add(particulas);

    // ==========================================
    // 5. ILUMINAÇÃO
    // ==========================================

    const luzAzul = new THREE.PointLight(0x168cff, 12);
    luzAzul.position.set(3, 2, 4);
    cena.add(luzAzul);

    const luzVioleta = new THREE.PointLight(0x795bff, 8);
    luzVioleta.position.set(-3, -2, 2);
    cena.add(luzVioleta);

    // ==========================================
    // 6. INTERAÇÃO COM O MOUSE
    // ==========================================

    let mouseX = 0;
    let mouseY = 0;

    let mouseSobreNucleo = false;
let intensidadeInteracao = 0;

container.addEventListener("pointerenter", () => {
    mouseSobreNucleo = true;
});

container.addEventListener("pointerleave", () => {
    mouseSobreNucleo = false;
});


    container.addEventListener("pointermove", (evento) => {

        const retangulo = container.getBoundingClientRect();

        mouseX = (
            (evento.clientX - retangulo.left) / retangulo.width - 0.5
        ) * 0.5;

        mouseY = (
            (evento.clientY - retangulo.top) / retangulo.height - 0.5
        ) * 0.5;

    });

    // ==========================================
    // 7. ANIMAÇÃO
    // ==========================================

    const movimentoReduzido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let quadroAnterior = 0;

    function animar(tempo) {

        requestAnimationFrame(animar);

        // Limita a animação a aproximadamente 30 FPS
        if (tempo - quadroAnterior < 33) return;

     quadroAnterior = tempo;
if (!movimentoReduzido) {

    // Intensidade aumenta ou diminui suavemente
    const alvo = mouseSobreNucleo ? 1 : 0;

    intensidadeInteracao +=
        (alvo - intensidadeInteracao) * 0.04;

    // Rotação do núcleo
    nucleo.rotation.y += 0.002 + intensidadeInteracao * 0.006;

    estrutura.rotation.y -= 0.0015;

    // Anéis orbitais
    aneis.forEach((anel, indice) => {

        const direcao = indice % 2 === 0 ? 1 : -1;

        anel.rotation.z +=
            (0.001 + intensidadeInteracao * 0.008) * direcao;

    });

    // Esfera aumenta quando o mouse está sobre o núcleo
    const escala = 1 + intensidadeInteracao * 0.12;

    esfera.scale.setScalar(escala);

    // Iluminação fica mais intensa
    materialEsfera.emissiveIntensity =
        1.5 + intensidadeInteracao * 2;

    luzAzul.intensity = 12 + intensidadeInteracao * 10;

    // Partículas aceleram
    particulas.rotation.y +=
        0.0003 + intensidadeInteracao * 0.002;

}

        // Movimento suave conforme a posição do mouse
        nucleo.rotation.y += (mouseX - nucleo.rotation.y) * 0.002;
        nucleo.rotation.x += (mouseY - nucleo.rotation.x) * 0.002;

        renderer.render(cena, camera);

    }

    animar(0);

    // ==========================================
    // 8. RESPONSIVIDADE
    // ==========================================

    window.addEventListener("resize", () => {

        const largura = container.clientWidth;
        const altura = container.clientHeight;

        if (!largura || !altura) return;

        camera.aspect = largura / altura;
        camera.updateProjectionMatrix();

        renderer.setSize(largura, altura);

    });

}


// ==========================================
// 9. FUNCIONALIDADE DOS CERTIFICADOS
// ==========================================

const botao = document.getElementById("btn-ver-mais");

const certificadosExtras = document.querySelectorAll(
    ".certificado-extra"
);

if (botao) {

    botao.addEventListener("click", function() {

        certificadosExtras.forEach(function(certificado) {

            if (certificado.style.display === "block") {
                certificado.style.display = "none";
            } else {
                certificado.style.display = "block";
            }

        });

    });

}


// ==========================================
// 10. MODAL DOS CERTIFICADOS
// ==========================================

const certificadoModal = document.getElementById("certificado-modal");

const certificadoAmpliado = document.getElementById(
    "certificado-ampliado"
);

const fecharCertificado = document.getElementById(
    "fechar-certificado"
);

if (certificadoModal && certificadoAmpliado && fecharCertificado) {

    document.querySelectorAll(".certificado-card img").forEach((imagem) => {

        imagem.addEventListener("click", () => {

            certificadoAmpliado.src = imagem.src;
            certificadoAmpliado.alt = imagem.alt;

            certificadoModal.classList.add("aberto");
            certificadoModal.setAttribute("aria-hidden", "false");

        });

    });

    fecharCertificado.addEventListener("click", fecharModal);

    certificadoModal.addEventListener("click", (evento) => {

        if (evento.target === certificadoModal) {
            fecharModal();
        }

    });

    document.addEventListener("keydown", (evento) => {

        if (evento.key === "Escape") {
            fecharModal();
        }

    });

}

function fecharModal() {

    if (!certificadoModal || !certificadoAmpliado) return;

    certificadoModal.classList.remove("aberto");
    certificadoModal.setAttribute("aria-hidden", "true");

    certificadoAmpliado.src = "";

}

// ==========================================
// ANIMAÇÃO DAS SEÇÕES DURANTE A ROLAGEM
// ==========================================

const secoes = document.querySelectorAll(
    "#sobre, #habilidades, #certificados, #projetos, #contato"
);

// Verifica se o usuário prefere movimento reduzido
const reduzirMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

// Verifica se o navegador suporta IntersectionObserver
if ("IntersectionObserver" in window && !reduzirMovimento) {

    const observador = new IntersectionObserver((entradas, observer) => {

        entradas.forEach((entrada) => {

            if (entrada.isIntersecting) {

                entrada.target.classList.add("visivel");

                // Para de observar depois que a seção aparece
                observer.unobserve(entrada.target);

            }

        });

    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    });

    secoes.forEach((secao) => {

        secao.classList.add("revelar");

        observador.observe(secao);

    });

}