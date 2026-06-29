<?php
if (isset($_GET['competition_name']) && !empty($_GET['competition_name'])) {
    $competitionName = preg_replace('/[^a-zA-Z0-9-_]/', '_', $_GET['competition_name']);
    $filename = 'data/competitions/' . $competitionName . '.json'; // Ensure correct path

    if (file_exists($filename)) {
        $content = file_get_contents($filename);
        echo json_encode([
            "status" => "success",
            "data" => json_decode($content, true)
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Competition file not found."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request. Competition name is required."]);
}
?>