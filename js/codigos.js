(function () {
    const B = window.Botica, campo = document.getElementById('codigo'), GS = '\x1d';
    const FIJOS = {'00': 18, '01': 14, '02': 14, '11': 6, '12': 6, '13': 6, '15': 6, '16': 6, '17': 6, '20': 2};
    const VARIABLES = {'10': 20, '21': 20, '22': 20, '30': 8, '37': 8, '240': 30, '241': 30, '250': 30, '251': 30};
    for (let i = 710; i < 718; i++) VARIABLES[i] = 20;
    for (let i = 91; i < 100; i++) VARIABLES[i] = 90;
    const suma = function (cifras) { return cifras.split('').reverse().reduce(function (s, c, i) { return s + Number(c) * (i % 2 ? 1 : 3); }, 0); };
    const control = function (cuerpo) { return (10 - suma(cuerpo) % 10) % 10; };
    const valido = function (c) { return /^(\d{8}|\d{12,14})$/.test(c) && control(c.slice(0, -1)) === Number(c.slice(-1)); };
    const PAISES = [[775, 775, 'Perú'], [0, 19, 'Estados Unidos o Canadá'], [30, 139, 'Estados Unidos'], [300, 379, 'Francia'], [400, 440, 'Alemania'], [500, 509, 'Reino Unido'], [560, 560, 'Portugal'], [690, 699, 'China'], [750, 750, 'México'], [759, 759, 'Venezuela'], [760, 769, 'Suiza'], [770, 771, 'Colombia'], [777, 777, 'Bolivia'], [778, 779, 'Argentina'], [780, 780, 'Chile'], [784, 784, 'Paraguay'], [786, 786, 'Ecuador'], [789, 790, 'Brasil'], [800, 839, 'Italia'], [840, 849, 'España'], [890, 890, 'India']];
    const fechaGS1 = function (v) { const a = 2000 + Number(v.slice(0, 2)), m = Number(v.slice(2, 4)), d = Number(v.slice(4)); return B.fecha(d ? d + '/' + m + '/' + a : m + '/' + a); };

    function leer(texto) {
        let t = texto.trim().replace(/^\][A-Za-z][0-9A-Za-z]/, '').replace(/\{GS\}|<GS>|\^|\|/g, GS);
        while (t.startsWith(GS)) t = t.slice(1);
        const datos = {};
        if (t.startsWith('(')) { t.replace(/\((\d{2,4})\)([^(\x1d]*)/g, function (_, ai, v) { datos[ai] = v; }); return {gtin: datos['01'] || '', datos: datos, gs1: true, completo: true}; }
        if (!/^01\d{14}/.test(t) || !valido(t.slice(2, 16))) return {gtin: t, datos: {}, gs1: false, completo: true};
        for (let i = 0; i < t.length;) {
            if (t[i] === GS) { i++; continue; }
            const ai = [2, 3].map(function (n) { return t.substr(i, n); }).find(function (x) { return x in FIJOS || x in VARIABLES; });
            if (!ai) return {gtin: datos['01'], datos: datos, gs1: true, completo: false};
            i += ai.length;
            const valor = ai in FIJOS ? t.substr(i, FIJOS[ai]) : t.slice(i).split(GS)[0];
            if (ai in FIJOS ? valor.length < FIJOS[ai] : !valor || valor.length > VARIABLES[ai]) return {gtin: datos['01'], datos: datos, gs1: true, completo: false};
            if (!(ai in datos)) datos[ai] = valor;
            i += valor.length;
        }
        return {gtin: datos['01'], datos: datos, gs1: true, completo: true, dudoso: !t.includes(GS) && /.(21.|1[17]\d{6})/.test(datos['10'] || '')};
    }
    function mostrar() {
        const zona = document.getElementById('lectura'), lista = zona.querySelector('dl'), titulo = zona.querySelector('h2'), nota = zona.querySelector('p');
        zona.hidden = !campo.value.trim(); if (zona.hidden) return;
        const r = leer(campo.value), corto = r.gtin.replace(/^0+(?=\d{13}$)/, ''), filas = [];
        zona.className = 'lectura'; nota.textContent = '';
        if (!/^\d+$/.test(r.gtin) || ![8, 12, 13, 14].includes(r.gtin.length)) { titulo.textContent = 'No es un código de barras comercial'; nota.textContent = 'Los códigos de las cajas tienen 8, 12, 13 o 14 números. Puede ser un código interno de tu botica.'; zona.classList.add('duda'); }
        else if (!valido(r.gtin)) { titulo.textContent = 'El código tiene un error'; nota.textContent = 'El último número debería ser ' + control(r.gtin.slice(0, -1)) + '. Vuelve a escanearlo o revisa lo que escribiste.'; zona.classList.add('falla'); }
        else {
            titulo.textContent = 'Código correcto';
            filas.push(['Código', corto]);
            if (corto.length === 13) { const p = Number(corto.slice(0, 3)), pais = PAISES.find(function (x) { return p >= x[0] && p <= x[1]; }); filas.push(['Empresa registrada en', pais ? pais[2] : 'Otro país']); }
            if (r.datos['10']) filas.push(['Lote', r.datos['10']]);
            const vence = r.datos['17'] && fechaGS1(r.datos['17']);
            if (vence) { const d = B.dias(vence); filas.push(['Vence', B.texto(vence)]); if (d < 0) { titulo.textContent = 'Producto vencido: no lo vendas'; zona.classList.add('falla'); } else if (d < 90) { titulo.textContent = 'Vence en ' + d + ' días'; zona.classList.add('duda'); } }
            if (r.datos['21']) filas.push(['Serie', r.datos['21']]);
            nota.textContent = !r.completo || r.dudoso ? 'Compara el lote con el impreso en la caja: el lector no envió todos los separadores.' : r.gs1 ? '' : 'Este código solo identifica el producto. El lote y el vencimiento están impresos en la caja.';
        }
        lista.replaceChildren(...filas.flatMap(function (x) { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = x[0]; b.textContent = x[1]; return [a, b]; }));
    }
    campo.addEventListener('input', mostrar);
    // Al terminar de escanear, la siguiente lectura reemplaza a la anterior.
    campo.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); mostrar(); campo.select(); } });
    document.querySelectorAll('[data-muestra]').forEach(function (b) { b.addEventListener('click', function () { campo.value = b.dataset.muestra; mostrar(); }); });

    // Cámara: solo en los navegadores que saben leer códigos (Chrome en Android)
    const boton = document.getElementById('camara'), video = document.getElementById('video');
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices) return;
    boton.hidden = false;
    let corriente = null;
    const cerrar = function () { if (corriente) corriente.getTracks().forEach(function (p) { p.stop(); }); corriente = null; video.hidden = true; boton.textContent = 'Escanear con la cámara'; };
    boton.addEventListener('click', async function () {
        if (corriente) { cerrar(); return; }
        try {
            const formatos = (await window.BarcodeDetector.getSupportedFormats()).filter(function (x) { return ['ean_13', 'ean_8', 'upc_a', 'data_matrix', 'code_128', 'qr_code'].includes(x); });
            const lector = new window.BarcodeDetector({formats: formatos});
            corriente = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}});
            video.srcObject = corriente; video.hidden = false; await video.play(); boton.textContent = 'Cerrar la cámara';
            const buscar = async function () {
                if (!corriente) return;
                try {
                    const hallado = (await lector.detect(video))[0];
                    if (hallado) { campo.value = hallado.rawValue; cerrar(); mostrar(); if (navigator.vibrate) navigator.vibrate(60); return; }
                } catch (error) { /* El video aún no tiene imagen. */ }
                setTimeout(buscar, 200);
            };
            buscar();
        } catch (error) { cerrar(); document.getElementById('aviso-camara').textContent = 'No se pudo abrir la cámara. Revisa el permiso del navegador para esta página.'; }
    });
})();
