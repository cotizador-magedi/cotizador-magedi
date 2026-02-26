let frecuentes = [
    { n: "CON-F250", d: "Concreto f'c 250 kg/cm2 R.N.", p: 2450 },
    { n: "CON-F200", d: "Concreto f'c 200 kg/cm2 R.N.", p: 2280 },
    { n: "MOR-100", d: "Mortero estabilizado 100 kg/cm2", p: 1950 },
    { n: "BOMB-DIR", d: "Servicio bombeo directo", p: 1500 }
];

let items = [];

document.addEventListener('DOMContentLoaded', () => {
    const dbGuardada = JSON.parse(localStorage.getItem('magedi_p_final'));
    if (dbGuardada) frecuentes = dbGuardada;
    actualizarSelector();
    renderHistorial();
    document.getElementById('fecha-cot').valueAsDate = new Date();
});

function actualizarSelector() {
    const sel = document.getElementById('sel-db');
    sel.innerHTML = '<option value="">-- Seleccionar de lista frecuente --</option>';
    frecuentes.forEach((p, i) => {
        let opt = document.createElement('option');
        opt.value = i; opt.textContent = `${p.n} - ${p.d}`;
        sel.appendChild(opt);
    });
}

function agregarDeLista() {
    const idx = document.getElementById('sel-db').value;
    const cant = parseFloat(document.getElementById('cant-db').value);
    if(idx === "" || isNaN(cant)) return alert("Seleccione producto y cantidad");
    const p = frecuentes[idx];
    items.push({ nom: p.n, m3: cant, desc: p.d, pu: p.p, tot: cant * p.p });
    renderTabla();
}

function agregarManual() {
    const nom = document.getElementById('m-nom').value.toUpperCase();
    const desc = document.getElementById('m-desc').value;
    const cant = parseFloat(document.getElementById('m-cant').value);
    const pu = parseFloat(document.getElementById('m-pu').value);
    if(!nom || !desc || isNaN(cant) || isNaN(pu)) return alert("Llene todos los campos");
    
    items.push({ nom, m3: cant, desc, pu, tot: cant * pu });
    
    if (!frecuentes.some(p => p.n === nom)) {
        frecuentes.push({ n: nom, d: desc, p: pu });
        localStorage.setItem('magedi_p_final', JSON.stringify(frecuentes));
        actualizarSelector();
    }
    renderTabla();
    document.querySelectorAll('.manual input').forEach(i => i.value = "");
}

function renderTabla() {
    const t = document.getElementById('cuerpo-tabla');
    t.innerHTML = ""; let st = 0;
    items.forEach((it, i) => {
        st += it.tot;
        t.innerHTML += `<tr>
            <td>${it.nom}</td><td>${it.m3}</td><td>${it.desc}</td>
            <td>$${it.pu.toLocaleString()}</td><td>$${it.tot.toLocaleString()}</td>
            <td class="no-print"><button onclick="items.splice(${i},1);renderTabla()" style="color:red; background:none; cursor:pointer;">×</button></td>
        </tr>`;
    });
    const iva = st * 0.16;
    document.getElementById('st').innerText = `$${st.toLocaleString()}`;
    document.getElementById('iv').innerText = `$${iva.toLocaleString()}`;
    document.getElementById('tt').innerText = `$${(st + iva).toLocaleString()}`;
}

function guardarCotizacion() {
    const cliente = document.getElementById('c-nom').value;
    if (!cliente || items.length === 0) return alert("Ingrese cliente y productos.");
    const cot = {
        id: Date.now(),
        fecha: document.getElementById('fecha-cot').value,
        cliente,
        razon: document.getElementById('c-razon').value,
        obra: document.getElementById('c-obra').value,
        firma: document.getElementById('nombre-firma').value,
        total: document.getElementById('tt').innerText,
        items: [...items]
    };
    let historial = JSON.parse(localStorage.getItem('magedi_h_final')) || [];
    historial.push(cot);
    localStorage.setItem('magedi_h_final', JSON.stringify(historial));
    renderHistorial();
    alert("Cotización guardada exitosamente.");
}

function renderHistorial() {
    const t = document.getElementById('cuerpo-historial');
    const filtro = document.getElementById('buscar-cliente').value.toLowerCase();
    let historial = JSON.parse(localStorage.getItem('magedi_h_final')) || [];
    t.innerHTML = "";
    historial.filter(c => c.cliente.toLowerCase().includes(filtro)).reverse().forEach(c => {
        t.innerHTML += `<tr>
            <td>${c.fecha}</td><td>${c.cliente}</td><td>${c.obra}</td><td>${c.total}</td>
            <td><button onclick="cargarCotizacion(${c.id})" style="background:#3498db; padding:5px 10px; font-size:0.7rem;">Cargar</button></td>
        </tr>`;
    });
}

function cargarCotizacion(id) {
    let historial = JSON.parse(localStorage.getItem('magedi_h_final')) || [];
    const c = historial.find(x => x.id === id);
    if (c) {
        document.getElementById('c-nom').value = c.cliente;
        document.getElementById('c-razon').value = c.razon || "";
        document.getElementById('c-obra').value = c.obra || "";
        document.getElementById('nombre-firma').value = c.firma || "";
        items = c.items;
        renderTabla();
        window.scrollTo(0,0);
    }
}

function enviarWhatsApp() {
    const cliente = document.getElementById('c-nom').value || "Cliente";
    const total = document.getElementById('tt').innerText;
    let msj = `*CONSTRUCTORA MAGEDI S.A. DE C.V.*%0A_CONCRETO PREMEZCLADO_%0A%0A*COTIZACIÓN*%0A*Cliente:* ${cliente}%0A*Total:* ${total}%0A%0A*BANBAJIO*%0ACuenta: 0189551790201%0ACLABE: 030849900011091287`;
    window.open(`https://wa.me/?text=${msj}`, '_blank');
}

function borrarTodo() {
    if(confirm("¿Borrar toda la base de datos?")) { localStorage.clear(); location.reload(); }
}