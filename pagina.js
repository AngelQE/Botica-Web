// Botones de contacto: aparecen cuando contacto.js tiene un dato
const contacto = window.CONTACTO || {};
const mensaje = encodeURIComponent('Hola, quiero una demostración de Botica en Línea para mi botica.');
const destino = contacto.whatsapp ? 'https://wa.me/' + contacto.whatsapp.replace(/\D/g, '') + '?text=' + mensaje
    : contacto.correo ? 'mailto:' + contacto.correo + '?subject=' + encodeURIComponent('Demostración de Botica en Línea') : '';
if (destino) {
    document.querySelectorAll('[data-contacto]').forEach(function (enlace) { enlace.href = destino; enlace.hidden = false; });
    document.querySelector('[data-contacto-bloque]').hidden = false;
}

// La demostración reparte igual que el sistema: primero el lote que vence antes
const lotes = Array.from(document.querySelectorAll('.lote')).map(function (nodo) {
    const caja = nodo.querySelector('.tabletas');
    for (let i = 0; i < Number(nodo.dataset.stock); i++) caja.append(document.createElement('i'));
    return {nodo: nodo, nombre: nodo.querySelector('strong').textContent.replace('Lote ', ''), stock: Number(nodo.dataset.stock), tabletas: Array.from(caja.children)};
});
const total = lotes.reduce(function (suma, lote) { return suma + lote.stock; }, 0);
const salida = document.getElementById('unidades');
const botones = document.querySelectorAll('[data-paso]');
let cantidad = 8;
function repartir() {
    let faltan = cantidad;
    const partes = [];
    lotes.forEach(function (lote) {
        const salen = Math.min(faltan, lote.stock);
        faltan -= salen;
        lote.tabletas.forEach(function (tableta, i) { tableta.classList.toggle('sale', i < salen); });
        lote.nodo.classList.toggle('en-uso', salen > 0);
        if (salen) partes.push(salen + ' del lote ' + lote.nombre);
    });
    salida.textContent = cantidad;
    const ultimo = partes.pop();
    document.getElementById('entrega').textContent = 'Entrega ' + (partes.length ? partes.join(', ') + ' y ' + ultimo : ultimo) + '.';
    botones[0].disabled = cantidad <= 1;
    botones[1].disabled = cantidad >= total;
}
botones.forEach(function (boton) {
    boton.addEventListener('click', function () { cantidad = Math.max(1, Math.min(total, cantidad + Number(boton.dataset.paso))); repartir(); });
});
repartir();
