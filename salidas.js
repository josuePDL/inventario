// 1. Inicialización (Asegúrate de que este nombre 'supa' sea el mismo en todo el código)
const supa = supabase.createClient('https://fftuzqrxmdjefduibxoy.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmdHV6cXJ4bWRqZWZkdWlieG95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3Nzc3MzcsImV4cCI6MjA5MTM1MzczN30.v_9SW_aCmYVCHhkjLEvCGCNXLCfXHf4L8jOrCWYJFzA');

// Verificación en consola
console.log("Conexión inicializada con supa:", supa);

let inventario = [];
let carrito = [];

// 📥 CARGAR INVENTARIO
async function cargarInventario() {
  // CAMBIADO: supabase -> supa
  let { data, error } = await supa
    .from("inventario")
    .select("*");

  if (error) {
    console.error("Error al cargar inventario:", error.message);
    return;
  }

  inventario = data || [];
  console.log("Inventario cargado:", inventario);
}

// ➕ AGREGAR AL CARRITO (Esta función es local, no necesita conexión directa aquí)
function registrarSalida() {
  let fccid = document.getElementById("fccidSalida").value;
  let cantidad = parseInt(document.getElementById("cantidadSalida").value) || 0;

  let producto = inventario.find(p => p.fccid === fccid);

  if (!producto) {
    alert("Producto no existe");
    return;
  }

  if (producto.cantidad < cantidad) {
    alert("Stock insuficiente");
    return;
  }

  let item = carrito.find(p => p.fccid === fccid);

  if (item) {
    item.cantidad += cantidad;
  } else {
    carrito.push({
      marca: producto.marca,
      modelo: producto.modelo,
      fccid: producto.fccid,
      precio: producto.precio,
      cantidad: cantidad
    });
  }

  actualizarTabla();
}

// 📊 TABLA
function actualizarTabla() {
  let tabla = document.getElementById("tablaSalidas");
  if (!tabla) return;
  tabla.innerHTML = "";

  let totalGeneral = 0;

  carrito.forEach(p => {
    let total = p.precio * p.cantidad;
    totalGeneral += total;

    tabla.innerHTML += `
      <tr>
        <td>${p.marca}</td>
        <td>${p.modelo}</td>
        <td>${p.fccid}</td>
        <td>$${p.precio}</td>
        <td>${p.cantidad}</td>
        <td>$${total.toFixed(2)}</td>
      </tr>
    `;
  });

  let totalDoc = document.getElementById("totalGeneral");
  if (totalDoc) totalDoc.innerText = "$" + totalGeneral.toFixed(2);
}

// ✅ FINALIZAR SALIDA
async function finalizarSalida() {
  if (carrito.length === 0) {
    alert("El carrito está vacío");
    return;
  }

  // CAMBIADO: supabase -> supa
  let { data: salida, error: errorSalida } = await supa
    .from("salidas")
    .insert([{}])
    .select()
    .single();

  if (errorSalida) {
    alert("Error al crear salida: " + errorSalida.message);
    return;
  }

  for (let item of carrito) {
    // CAMBIADO: supabase -> supa
    let { data: producto } = await supa
      .from("inventario")
      .select("*")
      .eq("fccid", item.fccid)
      .single();

    if (!producto) continue;

    if (producto.cantidad < item.cantidad) {
      alert(`Stock insuficiente para ${item.modelo}`);
      continue;
    }

    // Actualizar stock - CAMBIADO: supabase -> supa
    await supa
      .from("inventario")
      .update({
        cantidad: producto.cantidad - item.cantidad
      })
      .eq("fccid", item.fccid);

    // Guardar detalle - CAMBIADO: supabase -> supa
    await supa
      .from("detalle_salidas")
      .insert([{
        salida_id: salida.id,
        fccid: item.fccid,
        marca: item.marca,
        modelo: item.modelo,
        precio: item.precio,
        cantidad: item.cantidad,
        total: item.precio * item.cantidad
      }]);
  }

  alert("Venta registrada con éxito");

  carrito = [];
  actualizarTabla();
  await cargarInventario();
}
function exportarPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // 1. Título y Encabezado del documento
    doc.setFontSize(18);
    doc.text("Comprobante de Salida de Inventario", 14, 20);
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Fecha: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 30);

    // 2. Definir las columnas para la tabla
    const columnas = ["Marca", "Modelo", "FCCID", "Precio Unit.", "Cant.", "Subtotal"];
    
    // 3. Formatear los datos del carrito para la tabla
    const filas = carrito.map(item => [
        item.marca,
        item.modelo,
        item.fccid,
        `$${item.precio.toFixed(2)}`,
        item.cantidad,
        `$${(item.precio * item.cantidad).toFixed(2)}`
    ]);

    // 4. Crear la tabla
    doc.autoTable({
        startY: 35,
        head: [columnas],
        body: filas,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185], textColor: 255 }, // Color azul para encabezados
        styles: { fontSize: 10 },
    });

    // 5. Calcular y añadir el Total General al final de la tabla
    const finalY = doc.lastAutoTable.finalY + 10; // Posición después de la tabla
    const totalGeneral = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text(`TOTAL A PAGAR: $${totalGeneral.toFixed(2)}`, 140, finalY);

    // 6. Descargar el archivo
    doc.save(`Venta_${Date.now()}.pdf`);
}
// 🔥 INICIAR
document.addEventListener("DOMContentLoaded", cargarInventario);