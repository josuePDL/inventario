// 1. Inicialización correcta
const supa = supabase.createClient('https://fftuzqrxmdjefduibxoy.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmdHV6cXJ4bWRqZWZkdWlieG95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3Nzc3MzcsImV4cCI6MjA5MTM1MzczN30.v_9SW_aCmYVCHhkjLEvCGCNXLCfXHf4L8jOrCWYJFzA');

let inventario = [];

// 📥 AGREGAR ENTRADA
async function agregarEntrada() {
  let marca = document.getElementById("marca").value;
  let modelo = document.getElementById("modelo").value;
  let fccid = document.getElementById("fccid").value;
  let precio = parseFloat(document.getElementById("precio").value) || 0;
  let cantidad = parseInt(document.getElementById("cantidad").value) || 0;

  // CAMBIO AQUÍ: Usamos 'supa' en lugar de 'supabase'
  let { data: producto } = await supa
    .from("inventario")
    .select("*")
    .eq("fccid", fccid)
    .single();

  if (producto) {
    // CAMBIO AQUÍ: Usamos 'supa'
    // Ojo: Asegúrate de que la tabla sea "inventario" en minúscula (en una línea pusiste "Inventario" con I mayúscula)
    await supa
      .from("inventario")
      .update({ cantidad: producto.cantidad + cantidad })
      .eq("fccid", fccid);
  } else {
    // CAMBIO AQUÍ: Usamos 'supa'
    await supa
      .from("inventario")
      .insert([{ marca, modelo, fccid, precio, cantidad }]);
  }

  await cargarInventario();
}

// 📊 CARGAR INVENTARIO
async function cargarInventario() {
  // CAMBIO AQUÍ: Usamos 'supa'
  let { data, error } = await supa
    .from("inventario")
    .select("*");

  if (error) {
      console.error("Error al cargar:", error.message);
      return;
  }

  inventario = data || [];
  actualizarTabla();
}

// 📊 ACTUALIZAR TABLA
function actualizarTabla() {
  let tabla = document.getElementById("tabla");
  if (!tabla) return;
  tabla.innerHTML = "";

  inventario.forEach(p => {
    tabla.innerHTML += `
      <tr>
        <td>${p.marca}</td>
        <td>${p.modelo}</td>
        <td>${p.fccid}</td>
        <td>$${parseFloat(p.precio).toFixed(2)}</td>
        <td>${p.cantidad}</td>
      </tr>
    `;
  });
}

// 🔥 CARGAR AL INICIAR
document.addEventListener("DOMContentLoaded", cargarInventario);