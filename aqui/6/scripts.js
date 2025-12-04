let filaEnEdicion = null;

// -----------------------------
// Helper: escape HTML para celdas
// -----------------------------
function escapeHtml(text) {
    if (!text) return "";
    return text.replaceAll("&", "&amp;")
               .replaceAll("<", "&lt;")
               .replaceAll(">", "&gt;")
               .replaceAll('"', "&quot;");
}

// -----------------------------
// Limpiar campos del formulario
// -----------------------------
function limpiarCampos() {
    document.getElementById("codigo").value = "";
    document.getElementById("usuario").value = "";
    document.getElementById("area").value = "";
    document.getElementById("fecha").value = "";
    document.getElementById("sintomas").value = "";
}

// -----------------------------
// 1) AGREGAR o GUARDAR CAMBIOS
// -----------------------------
document.getElementById("btnAgregar").addEventListener("click", function () {

    let codigo = document.getElementById("codigo").value.trim();
    let usuario = document.getElementById("usuario").value.trim();
    let area = document.getElementById("area").value.trim();
    let fecha = document.getElementById("fecha").value.trim();
    let sintomas = document.getElementById("sintomas").value.trim();

    // Si estamos editando una fila: actualizar sus celdas
    if (filaEnEdicion) {
        filaEnEdicion.children[0].textContent = codigo;
        filaEnEdicion.children[1].textContent = usuario;
        filaEnEdicion.children[2].textContent = area;
        filaEnEdicion.children[3].textContent = fecha;
        filaEnEdicion.children[4].textContent = sintomas;

        // limpiar estado edición
        filaEnEdicion.classList.remove("seleccionada");
        filaEnEdicion = null;
        document.getElementById("btnAgregar").textContent = "Agregar";
        limpiarCampos();
        return;
    }

    // Si no se edita, enviamos al PHP y agregamos fila nueva
    let datos = new FormData();
    datos.append("codigo", codigo);
    datos.append("usuario", usuario);
    datos.append("area", area);
    datos.append("fecha", fecha);
    datos.append("sintomas", sintomas);

    fetch("guardar.php", {
        method: "POST",
        body: datos
    })
    .then(res => res.json())
    .then(data => {

        let fila = document.createElement("tr");
        fila.classList.add("fila-contenedor");

        fila.innerHTML = `
            <td>${escapeHtml(data.codigo)}</td>
            <td>${escapeHtml(data.usuario)}</td>
            <td>${escapeHtml(data.area)}</td>
            <td>${escapeHtml(data.fecha)}</td>
            <td>${escapeHtml(data.sintomas)}</td>
        `;

        // BOTÓN ELIMINAR (aparece por hover)
        let botonEliminar = document.createElement("button");
        botonEliminar.classList.add("btn-flotante-eliminar");
        botonEliminar.innerHTML = "✖";
        botonEliminar.title = "Eliminar fila";
        botonEliminar.onclick = function(e) {
            e.stopPropagation(); // evitar activar click en la fila
            fila.remove();
            if (fila === filaEnEdicion) {
                // cancelar edición si era la misma fila
                filaEnEdicion = null;
                document.getElementById("btnAgregar").textContent = "Agregar";
                limpiarCampos();
            }
        };
        fila.appendChild(botonEliminar);

        // BOTÓN MODIFICAR (aparece a la derecha cuando la fila está seleccionada)
        let botonModificar = document.createElement("button");
        botonModificar.classList.add("btn-modificar-izq");
        botonModificar.innerHTML = "Modificar";
        botonModificar.title = "Modificar fila";
        botonModificar.onclick = function(e) {
            e.stopPropagation(); // evitar que el click en el boton haga toggle adicional
            // activar edición: llenar campos
            filaEnEdicion = fila;
            // marcar como seleccionada
            document.querySelectorAll(".fila-contenedor").forEach(f => f.classList.remove("seleccionada"));
            fila.classList.add("seleccionada");

            document.getElementById("codigo").value = fila.children[0].textContent;
            document.getElementById("usuario").value = fila.children[1].textContent;
            document.getElementById("area").value = fila.children[2].textContent;
            document.getElementById("fecha").value = fila.children[3].textContent;
            document.getElementById("sintomas").value = fila.children[4].textContent;

            document.getElementById("btnAgregar").textContent = "Guardar cambios";
        };
        fila.appendChild(botonModificar);

        // click en fila: marcar fila seleccionada y mostrar boton modificar solo en esa fila
        fila.addEventListener("click", function (e) {
            // quitar selección de otras filas
            document.querySelectorAll(".fila-contenedor").forEach(f => {
                if (f !== fila) f.classList.remove("seleccionada");
            });
            // alternar seleccion en la fila actual
            fila.classList.toggle("seleccionada");

            // si deselecciona, cancelar edición si era la misma fila
            if (!fila.classList.contains("seleccionada") && fila === filaEnEdicion) {
                filaEnEdicion = null;
                document.getElementById("btnAgregar").textContent = "Agregar";
                limpiarCampos();
            }
        });

        document.getElementById("tablaDatos").appendChild(fila);

        limpiarCampos();
    });
});

// -----------------------------
// Clic fuera de tabla: quitar selección
// -----------------------------
document.addEventListener("click", function (e) {
    let tabla = document.getElementById("tabla");
    if (!tabla.contains(e.target)) {
        document.querySelectorAll(".fila-contenedor").forEach(f => f.classList.remove("seleccionada"));
    }
});

// -----------------------------
// OPCIÓN A: Convertir a PDF (jsPDF + html2canvas)
// -----------------------------
document.addEventListener("DOMContentLoaded", function() {
    const btnPDF = document.getElementById("btnPDF");
    if (!btnPDF) return;

    btnPDF.addEventListener("click", async function () {
        const { jsPDF } = window.jspdf;
        let contenedor = document.getElementById("tabla-contenedor");

        // indicar visual feedback (opcional)
        btnPDF.disabled = true;
        btnPDF.textContent = "Generando PDF...";

        try {
            const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true });
            let imgData = canvas.toDataURL("image/png");
            let pdf = new jsPDF('p', 'mm', 'a4');

            let anchoPagina = pdf.internal.pageSize.getWidth();
            let altoProporcional = canvas.height * anchoPagina / canvas.width;

            // Si la tabla es más alta que la página, dividir en páginas
            if (altoProporcional <= pdf.internal.pageSize.getHeight()) {
                pdf.addImage(imgData, "PNG", 0, 0, anchoPagina, altoProporcional);
            } else {
                // división por páginas: calcular escala y cortar por partes
                let paginaAlturaPx = canvas.width * (pdf.internal.pageSize.getHeight() / anchoPagina);
                let remainingHeight = canvas.height;
                let positionY = 0;
                const pageCanvas = document.createElement("canvas");
                const pageCtx = pageCanvas.getContext("2d");
                pageCanvas.width = canvas.width;

                while (remainingHeight > 0) {
                    pageCanvas.height = Math.min(paginaAlturaPx, remainingHeight);
                    pageCtx.clearRect(0,0,pageCanvas.width,pageCanvas.height);
                    // dibujar la porción
                    pageCtx.drawImage(canvas, 0, positionY, canvas.width, pageCanvas.height, 0, 0, pageCanvas.width, pageCanvas.height);
                    let pageImg = pageCanvas.toDataURL("image/png");
                    if (positionY === 0) {
                        pdf.addImage(pageImg, "PNG", 0, 0, anchoPagina, pageCanvas.height * anchoPagina / pageCanvas.width);
                    } else {
                        pdf.addPage();
                        pdf.addImage(pageImg, "PNG", 0, 0, anchoPagina, pageCanvas.height * anchoPagina / pageCanvas.width);
                    }
                    remainingHeight -= pageCanvas.height;
                    positionY += pageCanvas.height;
                }
            }

            pdf.save("cuadro1_tabla.pdf");
        } catch (err) {
            console.error(err);
            alert("Error al generar el PDF. Revisa la consola.");
        } finally {
            btnPDF.disabled = false;
            btnPDF.textContent = "Convertir a PDF";
        }
    });
});
