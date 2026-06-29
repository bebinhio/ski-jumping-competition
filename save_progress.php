<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['competition_name']) || empty($data['competition_name'])) {
        echo json_encode(["status" => "error", "message" => "Competition name is required."]);
        exit;
    }

    $competitionName = preg_replace('/[^a-zA-Z0-9-_]/', '_', $data['competition_name']);
    $filename = 'data/competitions/' . $competitionName . '.json';

    if (file_put_contents($filename, json_encode($data['data'], JSON_PRETTY_PRINT))) {
        echo json_encode(["status" => "success", "message" => "Competition saved successfully."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to save competition."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request."]);
}
?>
