(function () {
    const B = window.Botica, f = document.getElementById('calculo'), campo = f.elements;
    const poner = function (id, texto) { document.getElementById(id).textContent = texto; };
    function calcular() {
        const costo = B.centimos(campo.costo.value), unidades = Math.max(1, parseInt(campo.unidades.value, 10) || 1), porciento = Number(campo.porciento.value.replace(',', '.'));
        const sobreVenta = campo.tipo.value === 'venta', valido = costo > 0 && Number.isFinite(porciento) && porciento >= 0 && (!sobreVenta || porciento < 100);
        document.getElementById('resultado').hidden = !valido;
        poner('problema', campo.costo.value && !(costo > 0) ? 'Escribe el costo en soles, por ejemplo 12.50.' : sobreVenta && porciento >= 100 ? 'La ganancia sobre el precio de venta debe ser menor que 100 %.' : '');
        if (!valido) return;
        const real = costo * (campo.igv.checked ? 1.18 : 1), exacto = sobreVenta ? real / (1 - porciento / 100) : real * (1 + porciento / 100);
        const paso = Number(campo.redondeo.value);
        // Se redondea hacia arriba para no perder la ganancia pedida.
        const subir = function (x) { return Math.ceil(Math.round(x * 1000) / 1000 / paso) * paso; };
        const caja = subir(exacto), unidad = subir(exacto / unidades), cu = real / unidades;
        poner('precio-unidad', B.soles(unidad)); poner('precio-caja', B.soles(caja));
        poner('costo-unidad', B.soles(Math.round(cu))); poner('gana-unidad', B.soles(Math.round(unidad - cu))); poner('gana-caja', B.soles(Math.round(unidad * unidades - real)));
        poner('sobre-costo', ((unidad / cu - 1) * 100).toFixed(1) + ' %'); poner('sobre-venta', ((1 - cu / unidad) * 100).toFixed(1) + ' %');
        document.querySelectorAll('[data-por-unidad]').forEach(function (n) { n.hidden = unidades === 1; });
        const descuento = Math.max(0, (1 - cu / unidad) * 100);
        poner('limite', 'Puedes descontar hasta ' + (Math.floor(descuento * 10) / 10).toFixed(1) + ' % sin vender a pérdida.');
    }
    f.addEventListener('input', calcular); f.addEventListener('submit', function (e) { e.preventDefault(); }); calcular();
})();
