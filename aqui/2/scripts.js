document.getElementById("btnAgregar").addEventListener("click", function () {

    let codigo = document.getElementById("codigo").value;
    let usuario = document.getElementById("usuario").value;
    let area = document.getElementById("area").value;
    let fecha = document.getElementById("fecha").value;
    let sintomas = document.getElementById("sintomas").value;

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

        let fila = `
            <tr>
                <td>${data.codigo}</td>
                <td>${data.usuario}</td>
                <td>${data.area}</td>
                <td>${data.fecha}</td>
                <td>${data.sintomas}</td>
            </tr>
        `;

        document.getElementById("tablaDatos").innerHTML += fila;

        // Limpiar campos
        document.getElementById("codigo").value = "";
        document.getElementById("usuario").value = "";
        document.getElementById("area").value = "";
        document.getElementById("fecha").value = "";
        document.getElementById("sintomas").value = "";
    });
});
