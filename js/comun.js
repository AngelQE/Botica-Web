// Botones que dependen de contacto.js
(function () {
    const c = window.CONTACTO || {};
    const texto = encodeURIComponent('Hola, quiero una demostración de Botica en Línea para mi botica.');
    const mostrar = function (nombre, direccion) {
        if (!direccion) return;
        document.querySelectorAll('[data-' + nombre + ']').forEach(function (enlace) { enlace.href = direccion; enlace.hidden = false; });
        document.querySelectorAll('[data-' + nombre + '-bloque]').forEach(function (bloque) { bloque.hidden = false; });
    };
    mostrar('contacto', c.whatsapp ? 'https://wa.me/' + c.whatsapp.replace(/\D/g, '') + '?text=' + texto
        : c.correo ? 'mailto:' + c.correo + '?subject=' + encodeURIComponent('Demostración de Botica en Línea') : '');
    mostrar('comunidad', /^https:\/\//.test(c.comunidad || '') ? c.comunidad : '');
})();

// Utilidades de las herramientas. Los importes se calculan en céntimos para no arrastrar decimales.
window.Botica = {
    soles: function (centimos) { return (centimos < 0 ? '−' : '') + 'S/ ' + (Math.abs(centimos) / 100).toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2}); },
    centimos: function (texto) {
        const n = Number(String(texto).trim().replace(',', '.'));
        return String(texto).trim() !== '' && Number.isFinite(n) ? Math.round(n * 100) : null;
    },
    // Lo escrito se queda en este navegador: nada se envía.
    leer: function (clave, inicial) { try { return JSON.parse(localStorage.getItem(clave)) || inicial; } catch (error) { return inicial; } },
    guardar: function (clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { /* Sin espacio o en modo privado: la herramienta sigue funcionando. */ } },
    hoy: function () { const h = new Date(); return new Date(h.getFullYear(), h.getMonth(), h.getDate()); },
    // 31/12/2027, 2027-12-31 o 12/2027: las cajas suelen traer solo mes y año, y vencen el último día.
    fecha: function (texto) {
        const t = String(texto || '').trim();
        let p = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t), a, m, d;
        if (p) { a = +p[1]; m = +p[2]; d = +p[3]; }
        else if ((p = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/.exec(t))) { d = +p[1]; m = +p[2]; a = +p[3]; }
        else if ((p = /^(\d{1,2})[/.-](\d{2}|\d{4})$/.exec(t))) { m = +p[1]; a = +p[2]; d = 0; }
        else return null;
        if (a < 100) a += 2000;
        if (m < 1 || m > 12) return null;
        const f = d ? new Date(a, m - 1, d) : new Date(a, m, 0);
        return f.getMonth() === m - 1 && f.getFullYear() === a ? f : null;
    },
    texto: function (f) { return String(f.getDate()).padStart(2, '0') + '/' + String(f.getMonth() + 1).padStart(2, '0') + '/' + f.getFullYear(); },
    dias: function (f) { return Math.round((f - this.hoy()) / 86400000); },
    descargar: function (nombre, contenido) {
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(new Blob(['\ufeff' + contenido], {type: 'text/csv;charset=utf-8'}));
        enlace.download = nombre;
        enlace.click();
        setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
    }
};
