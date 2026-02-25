/***********************
    VARIABLES
************************/
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let peliculas = JSON.parse(localStorage.getItem("peliculas")) || [];
let usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo")) || null;
let peliculaEditando = null;

/***********************
    ELEMENTOS DOM
************************/
const grid = document.getElementById("gridPeliculas");
const slider = document.getElementById("carouselMovies");
const btnGuardar = document.getElementById("btnGuardarPelicula");
const form = document.getElementById("formPelicula");
const inputBuscar = document.getElementById("inputBuscar");
const selectGenero = document.getElementById("selectGenero");
const sinResultados = document.getElementById("sinResultados");

const loginSection = document.getElementById("loginSection");
const mainContent = document.getElementById("mainContent");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");

/***********************
    INICIALIZAR
************************/
document.addEventListener("DOMContentLoaded", () => {
    verificarSesion();
    precargarPeliculas();
    renderPeliculas();
    cargarGeneros();
    actualizarBanner();
    iniciarCarruselAutomatico();
});

/***********************
    REGISTRO
************************/
function hacerRegistro() {

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const nombre = document.getElementById("regNombre").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value.trim();

    if (!nombre || !email || !password) {
        alert("Complete todos los campos");
        return;
    }

    if (usuarios.find(u => u.email === email)) {
        alert("El usuario ya existe");
        return;
    }

    usuarios.push({ nombre, email, password });
    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    alert("Registro exitoso ✅");

    document.getElementById("regNombre").value = "";
    document.getElementById("regEmail").value = "";
    document.getElementById("regPassword").value = "";
}

/***********************
    LOGIN (CORREGIDO)
************************/
function hacerLogin() {

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    const usuario = usuarios.find(u =>
        u.email === email && u.password === password
    );

    if (!usuario) {
        alert("Credenciales incorrectas ❌");
        return;
    }

    localStorage.setItem("usuarioActivo", JSON.stringify(usuario));

    alert("Bienvenido 🎬");
    verificarSesion();
}

/***********************
    VERIFICAR SESIÓN
************************/
function verificarSesion() {

    usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo"));

    if (usuarioActivo) {

        loginSection.style.display = "none";
        mainContent.style.display = "block";
        btnLogin.style.display = "none";
        btnLogout.style.display = "inline-block";

        // ✅ Fondo cuando está logueado
        document.body.style.backgroundImage = 
            "url('https://img.freepik.com/vector-gratis/fondo-escenario-cine-palomitas-maiz-sillas-claqueta_1017-38722.jpg?semt=ais_user_personalization&w=740&q=80')";
        document.body.style.backgroundSize = "cover";
        document.body.style.backgroundPosition = "center";

    } else {

        loginSection.style.display = "flex";
        mainContent.style.display = "none";
        btnLogin.style.display = "inline-block";
        btnLogout.style.display = "none";

        // ✅ Quitar fondo cuando no está logueado
        document.body.style.backgroundImage = "none";
        document.body.style.backgroundColor = "#141414";
    }
}

/***********************
    LOGOUT
************************/
btnLogout?.addEventListener("click", () => {
    localStorage.removeItem("usuarioActivo");
    verificarSesion();
});

btnLogin?.addEventListener("click", () => {
    loginSection.scrollIntoView({ behavior: "smooth" });
});

/***********************
    AGREGAR / EDITAR
************************/
btnGuardar?.addEventListener("click", () => {

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const nuevaPelicula = {
        id: peliculaEditando ? peliculaEditando.id : Date.now(),
        titulo: inputTitulo.value,
        genero: inputGenero.value,
        director: inputDirector.value,
        ano: inputAno.value,
        calificacion: inputCalificacion.value,
        descripcion: inputDescripcion.value,
        imagen: inputImagen.value
    };

    if (peliculaEditando) {
        peliculas = peliculas.map(p =>
            p.id === peliculaEditando.id ? nuevaPelicula : p
        );
        peliculaEditando = null;
    } else {
        peliculas.push(nuevaPelicula);
    }

    localStorage.setItem("peliculas", JSON.stringify(peliculas));
    form.reset();
    renderPeliculas();
    cargarGeneros();
});

/***********************
    RENDER GRID
************************/
function renderPeliculas(lista = peliculas) {

    grid.innerHTML = "";
    slider.innerHTML = "";

    if (lista.length === 0) {
        sinResultados.style.display = "block";
        return;
    } else {
        sinResultados.style.display = "none";
    }

    lista.forEach(p => {

        grid.innerHTML += `
        <div class="col-lg-3 col-md-4 col-sm-6 d-flex">
            <div class="movie-card">
                <img src="${p.imagen}" class="movie-image">
                <div class="movie-content">
                    <div class="movie-title">${p.titulo}</div>
                    <span class="movie-genre">${p.genero}</span>
                    <div class="movie-meta">${p.director} - ${p.ano}</div>
                    <div class="movie-rating">⭐ ${p.calificacion}</div>
                    <div class="movie-description">${p.descripcion}</div>

                    <div class="movie-actions mt-2">

                        <button class="btn btn-info btn-sm"
                            onclick="verDetalle(${p.id})">
                            <i class="bi bi-eye"></i>
                        </button>

                        <button class="btn btn-warning btn-sm"
                            onclick="editarPelicula(${p.id})">
                            <i class="bi bi-pencil"></i>
                        </button>

                        <button class="btn btn-danger btn-sm"
                            onclick="eliminarPelicula(${p.id})">
                            <i class="bi bi-trash"></i>
                        </button>

                    </div>
                </div>
            </div>
        </div>
        `;

        slider.innerHTML += `
        <div class="slider-movie-card">
            <img src="${p.imagen}">
            <div class="slider-movie-info">
                <h6>${p.titulo}</h6>
            </div>
        </div>
        `;
    });
}
function eliminarPelicula(id) {

    if (!confirm("¿Eliminar esta película?")) return;

    peliculas = peliculas.filter(p => p.id !== id);
    localStorage.setItem("peliculas", JSON.stringify(peliculas));
    renderPeliculas();
}

function editarPelicula(id) {

    const pelicula = peliculas.find(p => p.id === id);
    peliculaEditando = pelicula;

    inputTitulo.value = pelicula.titulo;
    inputGenero.value = pelicula.genero;
    inputDirector.value = pelicula.director;
    inputAno.value = pelicula.ano;
    inputCalificacion.value = pelicula.calificacion;
    inputDescripcion.value = pelicula.descripcion;
    inputImagen.value = pelicula.imagen;

    new bootstrap.Modal(document.getElementById("modalPelicula")).show();
}

function verDetalle(id) {

    const pelicula = peliculas.find(p => p.id === id);

    detalleImagen.src = pelicula.imagen;
    detalleTitulo.innerText = pelicula.titulo;
    detalleDescripcion.innerText = pelicula.descripcion;
    detalleDirector.innerText = pelicula.director;
    detalleAno.innerText = pelicula.ano;
    detalleCalificacion.innerText = pelicula.calificacion;

    new bootstrap.Modal(document.getElementById("modalDetalle")).show();
}

/***********************
    PRECARGA
************************/
function precargarPeliculas() {

    if (peliculas.length > 0) return;

    peliculas = [
        {
            id: Date.now(),
            titulo: "Inception",
            genero: "Ciencia Ficción",
            director: "Christopher Nolan",
            ano: 2010,
            calificacion: 9,
            descripcion: "Un ladrón que roba secretos a través de los sueños.",
            imagen: "https://image.tmdb.org/t/p/w500/qmDpIHrmpJINaRKAfWQfftjCdyi.jpg"
        }
    ];

    localStorage.setItem("peliculas", JSON.stringify(peliculas));
}

/***********************
 🎬 BANNER DINÁMICO
************************/
function actualizarBanner() {

    if (peliculas.length === 0) return;

    const random = peliculas[Math.floor(Math.random() * peliculas.length)];

    const banner = document.getElementById("netflixBanner");
    if (!banner) return;

    document.getElementById("bannerTitulo").innerText = random.titulo;
    document.getElementById("bannerDescripcion").innerText = random.descripcion;
    banner.style.backgroundImage = `url(${random.imagen})`;
}

setInterval(actualizarBanner, 8000);

/***********************
 🎥 CARRUSEL AUTOMÁTICO
************************/
function iniciarCarruselAutomatico() {

    setInterval(() => {

        slider.scrollBy({
            left: 250,
            behavior: "smooth"
        });

        if (
            slider.scrollLeft + slider.clientWidth
            >= slider.scrollWidth - 10
        ) {
            slider.scrollTo({
                left: 0,
                behavior: "smooth"
            });
        }

    }, 3000);
}