<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Ski Jumping 4 Hills</title>
    <link rel="stylesheet" href="assets/css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap" rel="stylesheet">
</head>

<body class="tournament-app">
    <header class="main-header">
        <h1>4 Hills Tournament</h1>
        <div id="current-competition-status" class="status-badge">No Competition</div>
    </header>

    <div class="app-container">
        <aside class="sidebar">
            <section id="competition-controls" class="card">
                <h3>Management</h3>
                <div class="control-group">
                    <select id="saved-competitions">
                        <option value="">-- Competitions --</option>
                    </select>
                </div>
                <div class="button-grid">
                    <button id="load-competition" class="btn btn-secondary">Load</button>
                    <button id="save-competition" class="btn btn-primary">New</button>
                    <button id="delete-competition" class="btn btn-danger">Delete</button>
                </div>
                <div class="setup-buttons">
                    <button id="show-hills-modal" class="btn btn-outline">Select Hills</button>
                    <button id="show-jumpers-modal" class="btn btn-outline">Select Jumpers</button>
                </div>
            </section>

            <section id="current-hill" class="card">
                <div id="current-hill-info">
                    <p class="placeholder">Select a hill to start.</p>
                </div>
            </section>

            <div class="sidebar-block" id="wc-standings-widget">
                <h3>World Cup Standings</h3>
                <div id="sidebar-standings-list">
                    <p class="placeholder">No data yet.</p>
                </div>
                <button class="btn btn-secondary btn-small" id="show-full-standings"
                    style="margin-top: 1rem; width: 100%;">Show Full Standings</button>
            </div>
        </aside>

        <main id="content" class="main-content">
            <div id="round-view">
                <!-- Round content will be injected here -->
                <div class="welcome-screen">
                    <h2>Welcome to Ski Jumping Tournament</h2>
                    <p>Load a saved game or start a new one to begin!</p>
                </div>
            </div>
        </main>
    </div>

    <!-- Modals -->
    <div id="hill-modal" class="modal">
        <div class="modal-content card">
            <span class="close">&times;</span>
            <h2>Select Hills</h2>
            <button id="select-all-hills" class="btn btn-secondary">Select All</button>
            <ul id="hill-list" class="scroll-list"></ul>
            <button id="add-selected-hills" class="btn btn-primary">Add Hills</button>
        </div>
    </div>

    <div id="jumper-modal" class="modal">
        <div class="modal-content card">
            <span class="close">&times;</span>
            <h2>Select Jumpers</h2>
            <button id="select-all-jumpers" class="btn btn-secondary">Select All</button>
            <ul id="jumper-list" class="scroll-list"></ul>
            <button id="add-selected-jumpers" class="btn btn-primary">Add Jumpers</button>
        </div>
    </div>

    <!-- Touch Numpad Overlay (hidden by default) -->
    <div id="touch-numpad" class="numpad-overlay" style="display: none;">
        <div class="numpad-content card">
            <div class="numpad-display">0.0</div>
            <div class="numpad-grid">
                <button class="num-btn">7</button>
                <button class="num-btn">8</button>
                <button class="num-btn">9</button>
                <button class="num-btn">4</button>
                <button class="num-btn">5</button>
                <button class="num-btn">6</button>
                <button class="num-btn">1</button>
                <button class="num-btn">2</button>
                <button class="num-btn">3</button>
                <button class="num-btn">0</button>
                <button class="num-btn">.</button>
                <button class="num-btn action-del">Del</button>
            </div>
            <div class="numpad-actions">
                <button class="btn btn-secondary action-cancel">Cancel</button>
                <button class="btn btn-primary action-ok">OK</button>
            </div>
        </div>
    </div>

    <script src="assets/js/main.js"></script>
    <!-- Full Standings Modal -->
    <div id="full-standings-modal" class="modal">
        <div class="modal-content large-modal">
            <span class="close">&times;</span>
            <h2>General Classification</h2>
            <div class="modal-scroll-area">
                <table id="full-standings-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Name</th>
                            <th>Nation</th>
                            <th>Points</th>
                        </tr>
                    </thead>
                    <tbody id="full-standings-list"></tbody>
                </table>
            </div>
        </div>
    </div>
</body>

</html>