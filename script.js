let agendamentos = [];

const modal = document.getElementById('modal-overlay');
const form = document.getElementById('form-agendamento');
const filtroData = document.getElementById('filtro-data');
const inputDataModal = document.getElementById('data');

window.onload = () => {
    const hoje = new Date().toISOString().split('T')[0];
    filtroData.value = hoje;
    inputDataModal.value = hoje;
    renderizar();
};

document.getElementById('abrir-modal').onclick = () => {
    modal.classList.remove('modal-hidden');
    document.getElementById('tutor').focus();
};

document.getElementById('fechar-modal').onclick = () => {
    modal.classList.add('modal-hidden');
    form.reset();
};

form.onsubmit = (e) => {
    e.preventDefault();

    const novo = {
        id: Date.now(),
        tutor: document.getElementById('tutor').value,
        pet: document.getElementById('pet').value,
        telefone: document.getElementById('telefone').value,
        servico: document.getElementById('servico').value,
        data: document.getElementById('data').value,
        hora: document.getElementById('hora').value
    };

    const horaInteira = parseInt(novo.hora.split(':')[0]);
    const minutos = parseInt(novo.hora.split(':')[1]);
    const totalMinutos = (horaInteira * 60) + minutos;

    const isManha = (totalMinutos >= 540 && totalMinutos <= 720);
    const isTarde = (totalMinutos >= 780 && totalMinutos <= 1080);
    const isNoite = (totalMinutos >= 1140 && totalMinutos <= 1260);

    if (!isManha && !isTarde && !isNoite) {
        alert("Horário fora das janelas de atendimento! Escolha entre 09h-12h, 13h-18h ou 19h-21h.");
        return;
    }

    const conflito = agendamentos.find(ag => ag.data === novo.data && ag.hora === novo.hora);
    if (conflito) {
        alert("Este horário já está ocupado nesta data. Escolha outro.");
        return;
    }

    agendamentos.push(novo);
    filtroData.value = novo.data;
    
    modal.classList.add('modal-hidden');
    form.reset();
    renderizar();
};

function renderizar() {
    const listas = {
        manha: document.getElementById('lista-manha'),
        tarde: document.getElementById('lista-tarde'),
        noite: document.getElementById('lista-noite')
    };

    Object.values(listas).forEach(l => l.innerHTML = "");

    const dataFiltro = filtroData.value;

    const filtrados = agendamentos
        .filter(ag => ag.data === dataFiltro)
        .sort((a, b) => a.hora.localeCompare(b.hora));

    filtrados.forEach(ag => {
        const horaInteira = parseInt(ag.hora.split(':')[0]);
        let periodo = '';

        if (horaInteira >= 9 && horaInteira <= 12) periodo = 'manha';
        else if (horaInteira >= 13 && horaInteira <= 18) periodo = 'tarde';
        else if (horaInteira >= 19 && horaInteira <= 21) periodo = 'noite';

        if (periodo && listas[periodo]) {
            const card = document.createElement('div');
            card.className = 'card-agendamento';
            card.innerHTML = `
                <div class="card-time">${ag.hora}</div>
                <div class="card-details">
                    <b>${ag.pet}</b>
                    <span>Tutor: ${ag.tutor} | ${ag.servico}</span>
                </div>
                <button class="btn-remove" onclick="remover(${ag.id})">Remover</button>
            `;
            listas[periodo].appendChild(card);
        }
    });
}

function remover(id) {
    if(confirm("Deseja realmente excluir este agendamento?")) {
        agendamentos = agendamentos.filter(ag => ag.id !== id);
        renderizar();
    }
}

filtroData.onchange = renderizar;