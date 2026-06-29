<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $name = $data['competition_name'] ?? '';

    if (empty($name)) {
        echo json_encode(["status" => "error", "message" => "Competition name is required."]);
        exit;
    }

    $competitionName = preg_replace('/[^a-zA-Z0-9-_]/', '_', $name);
    $filePath = "data/competitions/{$competitionName}.json";

    if (file_exists($filePath)) {
        if (unlink($filePath)) {
            echo json_encode(["status" => "success", "message" => "Competition deleted successfully."]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to delete competition."]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Competition not found."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request."]);
}
?>