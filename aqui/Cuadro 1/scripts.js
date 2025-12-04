let filaEnEdicion = null;

// escape HTML
function escapeHtml(text) {
    if (!text) return "";
    return text.replaceAll("&", "&amp;")
               .replaceAll("<", "&lt;")
               .replaceAll(">", "&gt;")
               .replaceAll('"', "&quot;");
}

function limpiarCampos() {
    document.getElementById("codigo").value = "";
    document.getElementById("usuario").value = "";
    document.getElementById("area").value = "";
    document.getElementById("fecha").value = "";
    document.getElementById("sintomas").value = "";
}

// AGREGAR / GUARDAR CAMBIOS
document.getElementById("btnAgregar").addEventListener("click", function () {
    let codigo = document.getElementById("codigo").value.trim();
    let usuario = document.getElementById("usuario").value.trim();
    let area = document.getElementById("area").value.trim();
    let fecha = document.getElementById("fecha").value.trim();
    let sintomas = document.getElementById("sintomas").value.trim();

    // si estamos editando -> actualizar y salir
    if (filaEnEdicion) {
        filaEnEdicion.children[0].textContent = codigo;
        filaEnEdicion.children[1].textContent = usuario;
        filaEnEdicion.children[2].textContent = area;
        filaEnEdicion.children[3].textContent = fecha;
        filaEnEdicion.children[4].textContent = sintomas;
        filaEnEdicion.classList.remove("seleccionada");
        filaEnEdicion = null;
        document.getElementById("btnAgregar").textContent = "Agregar";
        limpiarCampos();
        return;
    }

    // si no editamos -> enviar a guardar.php y crear fila
    let datos = new FormData();
    datos.append("codigo", codigo);
    datos.append("usuario", usuario);
    datos.append("area", area);
    datos.append("fecha", fecha);
    datos.append("sintomas", sintomas);

    fetch("guardar.php", { method: "POST", body: datos })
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

        // boton eliminar (X)
        let botonEliminar = document.createElement("button");
        botonEliminar.classList.add("btn-flotante-eliminar");
        botonEliminar.innerHTML = "✖";
        botonEliminar.title = "Eliminar fila";
        botonEliminar.onclick = function(e) {
            e.stopPropagation();
            fila.remove();
            if (fila === filaEnEdicion) {
                filaEnEdicion = null;
                document.getElementById("btnAgregar").textContent = "Agregar";
                limpiarCampos();
            }
        };
        fila.appendChild(botonEliminar);

        // boton modificar por fila
        let botonModificar = document.createElement("button");
        botonModificar.classList.add("btn-modificar-izq");
        botonModificar.innerHTML = "Modificar";
        botonModificar.title = "Modificar fila";
        botonModificar.onclick = function(e) {
            e.stopPropagation();
            filaEnEdicion = fila;
            document.querySelectorAll(".fila-contenedor").forEach(f=>f.classList.remove("seleccionada"));
            fila.classList.add("seleccionada");
            document.getElementById("codigo").value = fila.children[0].textContent;
            document.getElementById("usuario").value = fila.children[1].textContent;
            document.getElementById("area").value = fila.children[2].textContent;
            document.getElementById("fecha").value = fila.children[3].textContent;
            document.getElementById("sintomas").value = fila.children[4].textContent;
            document.getElementById("btnAgregar").textContent = "Guardar cambios";
        };
        fila.appendChild(botonModificar);

        // click en fila -> seleccionar/deseleccionar
        fila.addEventListener("click", function(e) {
            document.querySelectorAll(".fila-contenedor").forEach(f=>{ if (f !== fila) f.classList.remove("seleccionada"); });
            fila.classList.toggle("seleccionada");
            if (!fila.classList.contains("seleccionada") && fila === filaEnEdicion) {
                filaEnEdicion = null;
                document.getElementById("btnAgregar").textContent = "Agregar";
                limpiarCampos();
            }
        });

        document.getElementById("tablaDatos").appendChild(fila);
        limpiarCampos();
    })
    .catch(err => {
        console.error("Error al guardar:", err);
        alert("Error al guardar los datos (revisa consola).");
    });
});

// Clic fuera de tabla -> quitar seleccion
document.addEventListener("click", function (e) {
    let tabla = document.getElementById("tabla");
    if (!tabla.contains(e.target)) {
        document.querySelectorAll(".fila-contenedor").forEach(f => f.classList.remove("seleccionada"));
    }
});

// Convertir a PDF (funcion robusta)
document.addEventListener("DOMContentLoaded", function() {
    const btnPDF = document.getElementById("btnPDF");
    if (!btnPDF) return;

    btnPDF.addEventListener("click", async function () {
        const contenedor = document.getElementById("tabla-contenedor");
        if (!contenedor) {
            alert("No se encontró el contenedor de la tabla (ID: tabla-contenedor).");
            return;
        }

        btnPDF.disabled = true;
        btnPDF.textContent = "Generando PDF...";

        try {
            const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL("image/png");
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const imgWidth = pageWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            if (imgHeight <= pageHeight) {
                pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
            } else {
                // dividir en páginas
                let remainingHeight = canvas.height;
                let position = 0;
                const pageCanvas = document.createElement("canvas");
                const pageCtx = pageCanvas.getContext("2d");
                pageCanvas.width = canvas.width;

                const pxPerPage = Math.floor(canvas.width * (pageHeight / pageWidth)); // altura en px por página

                while (remainingHeight > 0) {
                    const sliceHeight = Math.min(pxPerPage, remainingHeight);
                    pageCanvas.height = sliceHeight;
                    pageCtx.clearRect(0, 0, pageCanvas.width, pageCanvas.height);
                    pageCtx.drawImage(canvas, 0, position, canvas.width, sliceHeight, 0, 0, pageCanvas.width, pageCanvas.height);
                    const pageData = pageCanvas.toDataURL("image/png");
                    if (position === 0) {
                        pdf.addImage(pageData, "PNG", 0, 0, imgWidth, (sliceHeight * imgWidth) / pageCanvas.width);
                    } else {
                        pdf.addPage();
                        pdf.addImage(pageData, "PNG", 0, 0, imgWidth, (sliceHeight * imgWidth) / pageCanvas.width);
                    }
                    remainingHeight -= sliceHeight;
                    position += sliceHeight;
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
