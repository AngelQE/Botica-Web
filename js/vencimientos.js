(function () {
    const B = window.Botica, CLAVE = 'botica-vencimientos';
    const formulario = document.getElementById('agregar'), cuerpo = document.getElementById('filas'), aviso = document.getElementById('aviso');
    let filas = B.leer(CLAVE, []).filter(function (f) { return f && f.producto && B.fecha(f.vence); });
    const NIVELES = [['vencido', 'Vencidos', -Infinity, -1], ['pronto', 'Menos de 30 días', 0, 29], ['medio', 'De 30 a 90 días', 30, 90], ['lejos', 'Más de 90 días', 91, Infinity]];
    const nivel = function (dias) { return NIVELES.find(function (n) { return dias >= n[2] && dias <= n[3]; })[0]; };
    const cuando = function (d) { return d < 0 ? (d === -1 ? 'venció ayer' : 'venció hace ' + -d + ' días') : d === 0 ? 'vence hoy' : d === 1 ? 'vence mañana' : 'vence en ' + d + ' días'; };
    const celda = function (fila, texto, titulo) { const td = document.createElement('td'); td.textContent = texto; if (titulo) td.dataset.titulo = titulo; fila.append(td); return td; };

    function pintar() {
        filas.sort(function (a, b) { return B.fecha(a.vence) - B.fecha(b.vence); });
        B.guardar(CLAVE, filas);
        cuerpo.replaceChildren();
        const suma = {}; NIVELES.forEach(function (n) { suma[n[0]] = {productos: 0, valor: 0}; });
        filas.forEach(function (f, i) {
            const fecha = B.fecha(f.vence), dias = B.dias(fecha), clase = nivel(dias), tr = document.createElement('tr');
            const costo = B.centimos(f.costo) || 0;
            suma[clase].productos++; suma[clase].valor += costo * f.cantidad;
            celda(tr, f.producto).className = 'nombre';
            celda(tr, f.lote || '—', 'Lote');
            const v = celda(tr, '', 'Vence'), marca = document.createElement('span');
            marca.className = 'marca-dia ' + clase; marca.textContent = B.texto(fecha); v.append(marca);
            const detalle = document.createElement('small'); detalle.textContent = cuando(dias); v.append(detalle);
            celda(tr, f.cantidad, 'Cantidad'); celda(tr, costo ? B.soles(costo * f.cantidad) : '—', 'Valor');
            const quitar = document.createElement('button'); quitar.type = 'button'; quitar.className = 'enlace no-imprime'; quitar.textContent = 'Quitar'; quitar.setAttribute('aria-label', 'Quitar ' + f.producto + ' ' + (f.lote || ''));
            quitar.addEventListener('click', function () { filas.splice(i, 1); pintar(); });
            celda(tr, '').append(quitar); cuerpo.append(tr);
        });
        NIVELES.forEach(function (n) {
            const caja = document.querySelector('[data-nivel=' + n[0] + ']');
            caja.querySelector('strong').textContent = suma[n[0]].productos;
            caja.querySelector('small').textContent = suma[n[0]].valor ? B.soles(suma[n[0]].valor) : '';
        });
        document.getElementById('lista').hidden = !filas.length;
        document.getElementById('vacio').hidden = Boolean(filas.length);
    }
    const sumar = function (f) {
        const producto = String(f.producto || '').trim().slice(0, 120), cantidad = Math.max(1, Math.min(999999, parseInt(f.cantidad, 10) || 1)), fecha = B.fecha(f.vence);
        if (!producto || !fecha) return false;
        filas.push({producto: producto, lote: String(f.lote || '').trim().slice(0, 40), vence: B.texto(fecha), cantidad: cantidad, costo: B.centimos(f.costo) > 0 ? String(B.centimos(f.costo) / 100) : ''});
        return true;
    };
    formulario.addEventListener('submit', function (evento) {
        evento.preventDefault();
        const datos = Object.fromEntries(new FormData(formulario));
        const campo = formulario.elements.vence;
        campo.setCustomValidity(B.fecha(datos.vence) ? '' : 'Escribe la fecha como 31/12/2027, o 12/2027 si la caja solo trae mes y año.');
        if (!formulario.reportValidity()) return;
        sumar(datos); formulario.reset(); formulario.elements.producto.focus(); aviso.textContent = ''; pintar();
    });
    formulario.elements.vence.addEventListener('input', function () { this.setCustomValidity(''); });
    document.getElementById('pegar').addEventListener('click', function () {
        const caja = document.getElementById('texto'), malas = [];
        let bien = 0;
        caja.value.split(/\r?\n/).filter(function (l) { return l.trim(); }).forEach(function (linea, i) {
            const c = linea.split(/\t|;/);
            if (sumar({producto: c[0], lote: c[1], vence: c[2], cantidad: c[3], costo: String(c[4] || '').replace(/s\/\s*/i, '')})) bien++;
            else if (!(i === 0 && !/\d/.test(c[2] || ''))) malas.push(linea);  // la primera línea puede ser el título
        });
        caja.value = malas.join('\n');
        aviso.textContent = bien + (bien === 1 ? ' producto agregado.' : ' productos agregados.') + (malas.length ? ' ' + malas.length + ' línea(s) quedaron en el cuadro: revisa que la fecha esté en la tercera columna.' : '');
        pintar();
    });
    document.getElementById('bajar').addEventListener('click', function () {
        // Un texto que empieza con = + - @ se ejecutaría como fórmula en Excel.
        const c = function (x) { x = String(x); return '"' + (/^[=+\-@]/.test(x) ? "'" : '') + x.replace(/"/g, '""') + '"'; };
        B.descargar('vencimientos.csv', [['Producto', 'Lote', 'Vence', 'Días', 'Cantidad', 'Costo unitario']].concat(filas.map(function (f) { return [f.producto, f.lote, f.vence, B.dias(B.fecha(f.vence)), f.cantidad, f.costo]; })).map(function (l) { return l.map(function (x, i) { return i === 3 ? '"' + x + '"' : c(x); }).join(','); }).join('\r\n'));
    });
    document.getElementById('imprimir').addEventListener('click', function () { window.print(); });
    document.getElementById('vaciar').addEventListener('click', function () { if (window.confirm('¿Borrar toda la lista de este equipo?')) { filas = []; pintar(); } });
    document.getElementById('ejemplo').addEventListener('click', function () {
        const en = function (d) { const f = B.hoy(); f.setDate(f.getDate() + d); return B.texto(f); };
        [['Paracetamol 500 mg', 'P2041', -6, 24, '0.12'], ['Amoxicilina 500 mg', 'X771', 18, 60, '0.35'], ['Ibuprofeno 400 mg', 'A1184', 71, 100, '0.20'], ['Loratadina 10 mg', 'L330', 320, 50, '0.15']].forEach(function (e) { sumar({producto: e[0], lote: e[1], vence: en(e[2]), cantidad: e[3], costo: e[4]}); });
        pintar();
    });
    pintar();
})();
