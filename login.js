// Configuración
const SUPABASE_URL = 'https://fftuzqrxmdjefduibxoy.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmdHV6cXJ4bWRqZWZkdWlieG95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3Nzc3MzcsImV4cCI6MjA5MTM1MzczN30.v_9SW_aCmYVCHhkjLEvCGCNXLCfXHf4L8jOrCWYJFzA';

// Creamos el cliente usando la librería que cargó el HTML
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Referencias a los elementos del DOM
const form = document.getElementById('loginForm');
const btn = document.getElementById('btnSubmit');
const mensajeDiv = document.getElementById('mensaje');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // UI: Desactivar botón y limpiar mensajes
    btn.disabled = true;
    btn.innerText = "Verificando...";
    mensajeDiv.classList.add('d-none');

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Proceso de autenticación
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        // Mostrar error en rojo
        mensajeDiv.innerText = "Error: " + error.message;
        mensajeDiv.className = "mt-3 small text-center text-danger";
        mensajeDiv.classList.remove('d-none');
        btn.disabled = false;
        btn.innerText = "Entrar";
    } else {
        // Éxito
        mensajeDiv.innerText = "¡Acceso concedido!";
        mensajeDiv.className = "mt-3 small text-center text-success";
        mensajeDiv.classList.remove('d-none');
        
        console.log("Usuario:", data.user);
        
        // Redirigir después de 1 segundo
        setTimeout(() => {
            window.location.href = 'dashboard.html'; 
        }, 1000);
    }
});