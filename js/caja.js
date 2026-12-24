(function () {
    const B = window.Botica, CLAVE = 'botica-caja', f = document.getElementById('cuadre');
    const conteo = document.getElementById('conteo');
    [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10].forEach(function (valor) {
        const fila = document.createElement('label'), nombre = document.createElement('span'), campo = document.createElement('input'), total = document.createElement('output');
        nombre.textContent = (valor >= 1000 ? 'Billete ' : 'Moneda ') + (valor >= 100 ? valor / 100 : (valor / 100).toFixed(2));
        campo.type = 'number'; campo.min = 0; campo.step = 1; campo.inputMode = 'numeric'; campo.placeholder = '0'; campo.name = 'd' + valor; campo.dataset.valor = valor;
        fila.append(nombre, campo, total); conteo.append(fila);
    });
    const guardado = B.leer(CLAVE, {});
    Array.from(f.elements).forEach(function (c) { if (c.name && guardado[c.name]) c.value = guardado[c.name]; });
    const estado = function (id, dif) {
        const nodo = document.getElementById(id);
        nodo.textContent = dif === null ? '—' : dif === 0 ? 'Cuadra exacto' : (dif < 0 ? 'Falta ' : 'Sobra ') + B.soles(Math.abs(dif));
        nodo.className = dif === null ? '' : dif === 0 ? 'bien' : dif < 0 ? 'mal' : 'ojo';
    };
    function calcular() {
        let contado = 0, algo = false;
        conteo.querySelectorAll('input').forEach(function (c) {
            const n = Math.max(0, parseInt(c.value, 10) || 0), t = n * Number(c.dataset.valor);
            if (c.value !== '') algo = true;
            contado += t; c.nextElementSibling.textContent = t ? B.soles(t) : '';
        });
        const v = function (n) { return B.centimos(f.elements[n].value) || 0; };
        const efectivo = v('inicio') + v('ventas') - v('gastos'), digital = v('inicioDigital') + v('ventasDigital') - v('gastosDigital'), saldo = B.centimos(f.elements.saldo.value);
        document.getElementById('contado').textContent = B.soles(contado);
        document.getElementById('esperado').textContent = B.soles(efectivo); document.getElementById('esperado-digital').textContent = B.soles(digital);
        estado('diferencia', algo ? contado - efectivo : null); estado('diferencia-digital', saldo === null ? null : saldo - digital);
        B.guardar(CLAVE, Object.fromEntries(new FormData(f)));
    }
    f.addEventListener('input', calcular); f.addEventListener('submit', function (e) { e.preventDefault(); });
    document.getElementById('imprimir').addEventListener('click', function () { window.print(); });
    document.getElementById('nuevo').addEventListener('click', function () { if (window.confirm('¿Borrar los montos y empezar otro cuadre?')) { f.reset(); Array.from(f.elements).forEach(function (c) { if (c.name) c.value = ''; }); calcular(); } });
    document.getElementById('hoy').textContent = B.texto(B.hoy());
    calcular();
})();
