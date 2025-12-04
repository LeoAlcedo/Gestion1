<?php
header("Content-Type: application/json");

$codigo = $_POST["codigo"] ?? "";
$usuario = $_POST["usuario"] ?? "";
$area = $_POST["area"] ?? "";
$fecha = $_POST["fecha"] ?? "";
$sintomas = $_POST["sintomas"] ?? "";

// Responder como JSON
echo json_encode([
    "codigo" => $codigo,
    "usuario" => $usuario,
    "area" => $area,
    "fecha" => $fecha,
    "sintomas" => $sintomas
]);
?>
