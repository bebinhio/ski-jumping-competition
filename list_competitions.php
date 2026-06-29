<?php
$files = glob('data/competitions/*.json');
$fileNames = array_map('basename', $files);
echo json_encode($fileNames);
?>
